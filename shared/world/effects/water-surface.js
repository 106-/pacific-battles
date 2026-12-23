/* 水面に貼る模様：波紋、油膜、航跡 */
import { mix } from '../../math.js';
import { NOISE_GLSL } from '../noise.js';
import { uniforms } from '../uniforms.js';
import { showDuring } from './timed.js';

/** 海面とのちらつきを避ける設定。layer が大きいほど手前に描く */
const onWater = (layer = 1) => ({
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -layer,
  polygonOffsetUnits: -2 * layer,
});

const PASS_UV_GLSL = /* glsl */ `
  varying vec2 v;
  void main() {
    v = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

const decalGeometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

/** 円形の模様。fragment では vQ（中心から -1〜1）と uT, t0 を使える */
function addDecal(stage, position, radius, t0, t1, fragment) {
  const material = new THREE.ShaderMaterial({
    ...onWater(),
    uniforms: { uF: uniforms.foamBrightness, uT: uniforms.time, uW: uniforms.clock, t0: { value: t0 } },
    vertexShader: /* glsl */ `
      varying vec2 vQ;
      void main() {
        vQ = position.xz;
        gl_Position = projectionMatrix * (modelViewMatrix * vec4(position, 1.));
      }`,
    fragmentShader: 'uniform vec3 uF;uniform float uT,uW,t0;varying vec2 vQ;' + NOISE_GLSL + fragment,
  });
  const mesh = new THREE.Mesh(decalGeometry, material);
  mesh.position.copy(position);
  mesh.position.y = 0.35;
  mesh.scale.setScalar(radius);
  mesh.frustumCulled = false;
  showDuring(mesh, t0, t1, position);
  stage.add(mesh);
  return mesh;
}

/** 広がる波紋 */
export const addRipple = (stage, position, time, radius = 90) =>
  addDecal(
    stage,
    position,
    radius,
    time,
    time + 5,
    /* glsl */ `
  void main() {
    float t = (uT - t0) / 5., r = length(vQ), f = 1. - pow(1. - t, 2.2);
    float n = fbm(vQ * 9.);
    float a = smoothstep(.10, 0., abs(r - f * .95) - .01) * (1. - t) * .55 + smoothstep(f * .55 + .05, 0., r + n * .18) * (1. - t) * .85;
    gl_FragColor = vec4(vec3(.70, .76, .76) * uF, a * (.5 + n));
  }
`,
  );

/** 油膜。growTime 秒かけて広がる */
export const addOilSlick = (stage, position, radius, t0, t1, growTime = 20) =>
  addDecal(
    stage,
    position,
    radius,
    t0,
    t1,
    /* glsl */ `
  void main() {
    float g = clamp((uT - t0) / ${growTime.toFixed(1)}, 0., 1.);
    float n = fbm(vQ * 2.6 + 3.), r = length(vQ * vec2(1., 1.25));
    float a = smoothstep(.12, -.12, r - (.18 + .8 * g) * (.42 + n));
    vec3 c = mix(vec3(.010, .009, .008), vec3(.05, .035, .025), fbm(vQ * 11. + uW * .02));
    gl_FragColor = vec4(c, a * .84 * min(g * 6., 1.));
  }
`,
  );

/** 魚雷の航跡。from から to へ t0〜t1 で伸び、fade 秒ほどで消える */
export function addTorpedoTrack(stage, from, to, t0, t1, width = 7, fade = 9) {
  const direction = to.clone().sub(from);
  const length = direction.length();
  const geometry = new THREE.PlaneGeometry(length, width, Math.ceil(length / 40), 1).rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({
    ...onWater(2),
    uniforms: {
      uF: uniforms.foamBrightness,
      uT: uniforms.time,
      uW: uniforms.clock,
      t0: { value: t0 },
      t1: { value: t1 },
      L: { value: length },
      fd: { value: fade },
    },
    vertexShader: PASS_UV_GLSL,
    fragmentShader:
      'uniform vec3 uF;uniform float uT,uW,t0,t1,L,fd;varying vec2 v;' +
      NOISE_GLSL +
      /* glsl */ `
  void main() {
    float k = (uT - t0) / (t1 - t0);
    if (v.x > k) discard;
    float age = (uT - t0) - v.x * (t1 - t0);
    float n = fbm(vec2(v.x * L * .16, v.y * 3.));
    float w = .20 + age * .035;
    float a = smoothstep(w, w * .3, abs(v.y - .5)) * (.45 + n) * exp(-age / fd) * smoothstep(0., .02, v.x);
    gl_FragColor = vec4(vec3(.80, .86, .85) * uF, a);
  }
`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(from).lerp(to, 0.5);
  mesh.position.y = 0.4;
  mesh.rotation.y = Math.atan2(-direction.z, direction.x);
  showDuring(mesh, t0, t1 + fade * 2.4, mesh.position.clone());
  stage.add(mesh);
  return mesh;
}

/** 艦の後ろに引く航跡。艦の子として置く。stretch は艦の長さの何倍まで伸ばすか */
export function createWake(length, beam, stretch = 4) {
  const geometry = new THREE.PlaneGeometry(length * stretch, length * 1.5)
    .rotateX(-Math.PI / 2)
    .translate((-length * stretch) / 2, 0.3, 0);
  const material = new THREE.ShaderMaterial({
    ...onWater(),
    uniforms: {
      uF: uniforms.foamBrightness,
      uW: uniforms.clock,
      k: { value: 1 }, // 濃さ
      A: { value: new THREE.Vector4(length * stretch, length * 1.5, length, beam) },
    },
    vertexShader: /* glsl */ `
      varying vec2 v;
      uniform vec4 A;
      void main() {
        v = vec2((1. - uv.x) * A.x, (uv.y - .5) * A.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader:
      'uniform vec3 uF;uniform float uW,k;uniform vec4 A;varying vec2 v;' +
      NOISE_GLSL +
      /* glsl */ `
  void main() {
    float x = v.x - A.x * .0, z = abs(v.y), b = A.w * .5;
    float n = fbm(vec2(x * .05 + uW * 1.2, v.y * .16)), n2 = vn(vec2(x * .13 + uW * 3., v.y * .4));
    float bx = x - A.z * .0;
    float edge = b * .55 + bx * .19;
    float arm = smoothstep(5. + bx * .03, 0., abs(z - edge)) * exp(-bx / (A.z * 1.5)) * smoothstep(0., 14., bx);
    float side = smoothstep(b + 5. + bx * .012, b * .75, z) * exp(-bx / (A.z * 3.2)) * smoothstep(A.z * .02, A.z * .5, bx) * .62;
    float st = smoothstep(b * .95 + max(bx - A.z, 0.) * .03, 0., z) * step(A.z * .93, bx) * exp(-(bx - A.z) / (A.z * 1.5));
    float a = (arm * .45 + side * (.35 + n) + st * (.5 + n2 * .7)) * (.35 + n * 1.1) * k;
    a *= smoothstep(A.x, A.x * .6, x);
    gl_FragColor = vec4(vec3(.84, .89, .89) * uF, clamp(a, 0., .95));
  }
`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 1;
  return mesh;
}

/** 曲がった航路に残る航跡。poseAt(時刻) が艦の {position, yaw} を返す */
export function addWakeTrail(stage, poseAt, t0, t1, width, shipLength) {
  const material = new THREE.ShaderMaterial({
    ...onWater(),
    side: THREE.DoubleSide,
    uniforms: { uF: uniforms.foamBrightness, uT: uniforms.time, uW: uniforms.clock },
    vertexShader: /* glsl */ `
      varying vec2 v;
      varying vec3 w;
      void main() {
        v = uv;
        w = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader:
      'uniform vec3 uF;uniform float uT,uW;varying vec2 v;varying vec3 w;' +
      NOISE_GLSL +
      /* glsl */ `
  void main() {
    float age = uT - v.x;
    if (age < 0.) discard;
    float n = fbm(w.xz * .07), n2 = vn(w.xz * .25 + uW * .3);
    float hw = .30 + age * .022;
    float a = smoothstep(hw, hw * .55, abs(v.y) + (n - .5) * .22) * (.25 + n * .8 + n2 * .25) * exp(-age / 13.);
    gl_FragColor = vec4(vec3(.82, .88, .88) * uF, clamp(a, 0., .85));
  }
`,
  });
  const segments = 90;
  const rows = [];
  for (let i = 0; i <= segments; i++) {
    const time = mix(t0, t1, i / segments);
    const { position, yaw } = poseAt(time);
    const sternX = position.x - Math.cos(yaw) * shipLength * 0.42;
    const sternZ = position.z + Math.sin(yaw) * shipLength * 0.42;
    const edge = (side) => [
      sternX + Math.sin(yaw) * width * 1.6 * side,
      0.3,
      sternZ + Math.cos(yaw) * width * 1.6 * side,
    ];
    rows.push({ left: edge(1), right: edge(-1), u: time });
  }
  const mesh = new THREE.Mesh(createRibbon(rows), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  stage.add(mesh);
  return mesh;
}

/** 左右の縁を結んだ帯。uv は (u, ±1) */
export function createRibbon(rows) {
  const positions = [];
  const uvs = [];
  const indices = [];
  rows.forEach(({ left, right, u }, i) => {
    positions.push(...left, ...right);
    uvs.push(u, 1, u, -1);
    if (i < rows.length - 1) {
      const k = i * 2;
      indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}
