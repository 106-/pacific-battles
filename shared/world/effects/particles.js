/* GPUパーティクル。位置も濃さも再生時刻だけで決まるので、巻き戻しても同じ絵になる */
import { clamp, createRandom, mix } from '../../math.js';
import { uniforms } from '../uniforms.js';
import { showDuring } from './timed.js';

/** 粒の動きかた。値はシェーダーの mode と対応する */
export const MOTION = {
  smoke: 0, // 立ちのぼり続ける煙
  burst: 1, // 一瞬で広がる爆煙
  splash: 2, // 噴き上がって落ちる水柱
  flak: 3, // 空中で次々に咲く弾幕
  debris: 4, // 放物線で飛ぶ破片や水しぶき
  cloud: 5, // 動かない雲
  flame: 6, // 揺らめく炎
};

const DEFAULTS = {
  motion: MOTION.smoke,
  t0: 0, // 出始めと出終わりの時刻
  t1: 0,
  life: 6, // 1粒の寿命（秒）
  duration: 0, // 出る時刻のばらつき
  count: 100,
  rise: 60, // のぼる高さ
  spread: 10, // 広がる距離
  sizeFrom: 10,
  sizeTo: 60,
  growth: 0.6, // 小さいほど早く大きくなる
  area: [2, 1, 2], // 出る範囲
  wind: [-9, 0, 6],
  direction: [0, 0, 0], // 破片が飛ぶ向きの偏り
  colA: '#2a2927', // 薄れたあとの色
  colB: '#141210', // 出た直後の色
  opacity: 0.8,
  heat: 0, // 炎の量
  glow: 5, // 炎の明るさ
  pathTime: [0, 1], // 発生点が動くとき、経路の始点と終点に来る時刻
};

const PATH_POINTS = 8;
const MAX_PARTICLES = 420;
export const random = createRandom(5);

const puffTexture = createPuffTexture();
export const spriteGeometry = new THREE.PlaneGeometry(1, 1);
const { randomAttribute, indexAttribute } = createParticleAttributes();

/** 煙のかたまり4種を並べた画像。RG=法線, B=厚み, A=濃さ */
function createPuffTexture() {
  const size = 256;
  const half = size / 2;
  const lattices = [];
  for (let octave = 0; octave < 5; octave++) {
    const cells = 4 << octave;
    const values = new Float32Array(cells * cells);
    for (let i = 0; i < values.length; i++) values[i] = random();
    lattices.push([cells, values]);
  }
  const noise = (x, y) => {
    let sum = 0;
    let amplitude = 0.5;
    for (const [cells, values] of lattices) {
      const u = x * cells;
      const v = y * cells;
      const column = Math.floor(u);
      const row = Math.floor(v);
      const wrap = (n) => ((n % cells) + cells) % cells;
      const at = (c, r) => values[wrap(r) * cells + wrap(c)];
      const ease = (t) => t * t * (3 - 2 * t);
      const fx = ease(u - column);
      const fy = ease(v - row);
      sum +=
        amplitude *
        mix(mix(at(column, row), at(column + 1, row), fx), mix(at(column, row + 1), at(column + 1, row + 1), fx), fy);
      amplitude *= 0.55;
    }
    return sum;
  };
  /** 4分割した中での -1〜1 の位置 */
  const local = (n) => ((n % half) / half) * 2 - 1;

  const thickness = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(local(x), local(y));
      const n = noise((x / size) * 1.0 + ((x / half) | 0) * 0.37, y / size + ((y / half) | 0) * 0.61);
      thickness[y * size + x] =
        clamp((1 - r * r * 1.12) * 1.15 + (n - 0.52) * 1.9 * (1 - r * 0.3) - 0.12 * r) * (r < 0.97 ? 1 : 0);
    }

  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const h = thickness[y * size + x];
      const slopeX = thickness[y * size + Math.min(size - 1, x + 2)] - thickness[y * size + Math.max(0, x - 2)];
      const slopeY = thickness[Math.min(size - 1, y + 2) * size + x] - thickness[Math.max(0, y - 2) * size + x];
      pixels[i] = clamp(0.5 + local(x) * 0.33 - slopeX * 1.2) * 255;
      pixels[i + 1] = clamp(0.5 + local(y) * 0.33 - slopeY * 1.2) * 255;
      pixels[i + 2] = clamp(h * 0.8 + 0.1) * 255;
      pixels[i + 3] = clamp((h - 0.06) * 1.5) * 255;
    }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** 粒ごとの乱数4つと番号。すべてのパーティクルで使い回す */
function createParticleAttributes() {
  const randoms = new Float32Array(MAX_PARTICLES * 4);
  const indices = new Float32Array(MAX_PARTICLES);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    for (let k = 0; k < 4; k++) randoms[i * 4 + k] = random();
    indices[i] = i;
  }
  return {
    randomAttribute: new THREE.InstancedBufferAttribute(randoms, 4),
    indexAttribute: new THREE.InstancedBufferAttribute(indices, 1),
  };
}

/** position は1点か、8点の配列（発生点が pathTime の間にたどる経路） */
export function addParticles(stage, position, options) {
  const o = { ...DEFAULTS, ...options };
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = spriteGeometry.index;
  geometry.setAttribute('position', spriteGeometry.attributes.position);
  geometry.setAttribute('aR', randomAttribute);
  geometry.setAttribute('aI', indexAttribute);
  geometry.instanceCount = Math.min(MAX_PARTICLES, o.count);

  const path = Array.isArray(position) ? position : Array(PATH_POINTS).fill(position);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uT: uniforms.time,
      uW: uniforms.clock,
      sunV: uniforms.sunInView,
      fogC: uniforms.fogColor,
      fogD: uniforms.fogDensity,
      uA: uniforms.smokeAmbient,
      uS: uniforms.smokeSunlight,
      tx: { value: puffTexture },
      mode: { value: o.motion },
      t0: { value: o.t0 },
      t1: { value: o.t1 },
      life: { value: o.life },
      dur: { value: o.duration },
      cnt: { value: geometry.instanceCount },
      rise: { value: o.rise },
      spread: { value: o.spread },
      s0: { value: o.sizeFrom },
      s1: { value: o.sizeTo },
      grow: { value: o.growth },
      area: { value: new THREE.Vector3(...o.area) },
      wind: { value: new THREE.Vector3(...o.wind) },
      dirv: { value: new THREE.Vector3(...o.direction) },
      pth: { value: path },
      ptt: { value: new THREE.Vector2(...o.pathTime) },
      colA: { value: new THREE.Color(o.colA) },
      colB: { value: new THREE.Color(o.colB) },
      op: { value: o.opacity },
      heat: { value: o.heat },
      glow: { value: o.glow },
    },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const lastsForever = o.motion === MOTION.cloud;
  showDuring(mesh, o.t0, lastsForever ? 1e9 : Math.max(o.t1, o.t0 + o.duration) + o.life, path[4]);
  stage.add(mesh);
  return mesh;
}

/* aR=粒の乱数, aI=番号, a=寿命のうち過ぎた割合。vU=画像の座標, vA=濃さ, vH=年齢, vRot=回転と乱数 */
const VERTEX_SHADER = /* glsl */ `
  attribute vec4 aR;
  attribute float aI;
  uniform float uT, t0, t1, life, rise, s0, s1, cnt, spread, dur, grow, uW;
  uniform int mode;
  uniform vec3 area, wind, pth[8];
  uniform vec2 ptt;
  uniform vec3 dirv;
  varying vec2 vU;
  varying float vA, vH;
  varying vec3 vV;
  varying vec4 vRot;
  varying float vD;
  float hs(float n) {
    return fract(sin(n) * 43758.5453);
  }
  void main() {
    float ph = aI / cnt, birth, a, k = 0.;
    vec4 r = aR;
    if (mode == 0 || mode == 6) {
      k = floor((uT - t0) / life - ph);
      birth = t0 + (k + ph) * life;
      r = fract(aR + k * vec4(.618, .382, .731, .137));
    } else if (mode == 3) birth = mix(t0, t1, ph);
    else if (mode == 5) birth = uT;
    else birth = t0 + r.w * dur;
    a = mode == 5 ? .5 : (uT - birth) / life;
    bool dead = a < 0. || a > 1. || birth < t0 - 1e-3 || birth > t1 + dur + 1e-3;
    if (mode == 5) dead = false;
    if (aI >= cnt) dead = true;
    float pk = clamp((birth - ptt.x) / max(ptt.y - ptt.x, .001), 0., 1.) * 7.;
    int i0 = int(floor(min(pk, 6.999)));
    vec3 o = mix(pth[i0], pth[i0 + 1], fract(min(pk, 6.999)));
    vec3 q = (r.xyz - .5) * 2.;
    vec3 p = o;
    float size = mix(s0, s1, pow(a, grow));
    float al = 1.;
    float t = a * life;
    if (mode == 0) {
      p += q * area * sqrt(r.w);
      p.y += rise * pow(a, .72);
      p += wind * pow(a, 1.45) * life;
      float sw = a * spread;
      p.x += sin(t * .9 + r.x * 40.) * sw + q.x * sw * 1.3;
      p.z += cos(t * .8 + r.y * 40.) * sw + q.z * sw * 1.3;
      p.y += q.y * sw * .7;
      p.x += (sin(birth * 1.9) + sin(birth * .83 + 2.)) * sw * .7;
      p.z += cos(birth * 1.37) * sw * .7;
      al = smoothstep(0., .05, a) * pow(1. - a, 1.35);
      size *= .55 + .8 * r.x;
    } else if (mode == 6) {
      p += q * area * sqrt(r.w);
      p.y += rise * a * (.4 + r.x);
      p += wind * a * life * .5;
      al = smoothstep(0., .1, a) * (1. - a);
      size *= .5 + r.y;
    } else if (mode == 1) {
      vec3 d = normalize(q + vec3(0, .35, 0)) * (.35 + .65 * r.w);
      d.y = abs(d.y) * 1.15;
      float e = 1. - exp(-5. * a);
      p += d * spread * e;
      p.y += rise * a;
      p += wind * life * a * a * .8;
      al = pow(1. - a, .9) * smoothstep(0., .015, a);
      size *= .6 + .8 * r.z;
    } else if (mode == 2) {
      float h = pow(r.x, .55);
      vec2 d = q.xz * (1. - h * .72);
      float e = 1. - pow(1. - min(a * 1.9, 1.), 2.);
      float fall = max(a - .42, 0.);
      p.xz += d * spread * (.25 + .75 * e) + wind.xz * a * life * .25;
      p.y += rise * h * e - rise * 2.1 * fall * fall * (.5 + h);
      p.y = max(p.y, s0 * .12);
      al = smoothstep(0., .03, a) * pow(1. - a, .65);
      size *= .6 + .7 * r.z;
    } else if (mode == 3) {
      p += q * area;
      p += wind * a * life;
      al = smoothstep(0., .012, a) * pow(1. - a, 1.1);
      size *= .6 + .8 * r.z;
    } else if (mode == 4) {
      vec3 d = normalize(vec3(q.x, .35 + r.y * 1.2, q.z) + dirv);
      float v = spread * (.35 + .9 * r.w);
      p += d * v * (1. - exp(-1.1 * t)) / 1.1 * life * .5;
      p.y -= 9.8 * .5 * t * t * 1.4;
      al = (1. - a);
      size *= .5 + r.z;
    } else if (mode == 5) {
      p += q * area;
      p.y = o.y + q.y * area.y;
      size = mix(s0, s1, r.w);
      al = .8;
    }
    vH = a;
    vA = al;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    float ang = r.x * 6.283 + (r.y - .5) * a * 2.2;
    if (mode == 5) ang = (r.x - .5) * .5;
    vec2 c = position.xy;
    float cs = cos(ang), sn = sin(ang);
    vec2 cr = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);
    if (mode == 5) cr.y *= .62;
    mv.xy += cr * size;
    vV = mv.xyz;
    vD = length(mv.xyz);
    vA *= smoothstep(size * .25, size * 1.1 + 2., vD);
    float cell = floor(r.y * 3.999);
    vU = (position.xy + .5) * .5 + vec2(mod(cell, 2.), floor(cell / 2.)) * .5;
    vRot = vec4(cs, sn, r.zw);
    gl_Position = dead || vA < .002 ? vec4(3., 3., 3., 1.) : projectionMatrix * mv;
  }
`;

/* 太陽の向きで陰影をつけ、霧でかすませ、熱い粒には炎の色を足す */
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D tx;
  uniform vec3 colA, colB, sunV, fogC, uA, uS;
  uniform float heat, op, fogD, glow;
  uniform int mode;
  varying vec2 vU;
  varying float vA, vH;
  varying vec3 vV;
  varying vec4 vRot;
  varying float vD;
  void main() {
    vec4 t = texture2D(tx, vU);
    vec2 n2 = (t.rg - .5) * 2.;
    n2 = vec2(n2.x * vRot.x - n2.y * vRot.y, n2.x * vRot.y + n2.y * vRot.x);
    vec3 n = normalize(vec3(n2, .55));
    float a = t.a * vA * op;
    if (a < .003) discard;
    float dif = clamp(dot(n, sunV) * .62 + .42, 0., 1.);
    vec3 c = mix(colB, colA, clamp(vH * 1.6, 0., 1.));
    vec3 lit = c * (uA + uS * dif) * (.55 + .6 * t.b);
    float fg = 1. - exp(-fogD * fogD * vD * vD);
    vec3 fc = fogC;
    lit = mix(lit, fc, fg);
    vec3 o = lit * a;
    float ht = heat * (mode == 1 ? .15 + 1.5 * vRot.z * t.b : 1.) * (mode == 3 ? exp(-vH * 70.) : mode == 1 ? exp(-vH * 7.5) : mode == 0 ? exp(-vH * 21.) : mode == 4 ? exp(-vH * 3.5) : (1. - vH));
    if (ht > .004) {
      float core = t.b * t.a * vA;
      vec3 f = mix(vec3(1., .13, .012), vec3(1., .62, .20), clamp(ht * core * 1.25, 0., 1.));
      o += f * core * ht * glow;
      a *= 1. - clamp(ht * .5, 0., .75);
    }
    gl_FragColor = vec4(o, a);
  }
`;
