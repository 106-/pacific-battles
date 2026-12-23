/* 海図に描く記号：部隊の進路の矢印と、通ってきた航路 */
import { mix } from '../../math.js';
import { uniforms } from '../uniforms.js';
import { showDuring } from './timed.js';
import { createRibbon } from './water-surface.js';

const PASS_UV_GLSL = /* glsl */ `
  varying vec2 v;
  void main() {
    v = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

/** points を通る帯状の矢印。t0〜t1 で伸び、end で消える */
export function addArrow(stage, points, { width, t0, t1, end, color = '#d8261c', overTerrain = false }) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const length = curve.getLength();
  const segments = 90;
  const rows = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const p = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u);
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const reach = mix(0.55, 1, u) * width * 1.6;
    rows.push({
      left: [p.x + side.x * reach, p.y, p.z + side.z * reach],
      right: [p.x - side.x * reach, p.y, p.z - side.z * reach],
      u,
    });
  }
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: !overTerrain,
    side: THREE.DoubleSide,
    uniforms: {
      uT: uniforms.time,
      uW: uniforms.clock,
      a: { value: t0 },
      b: { value: t1 },
      e: { value: end },
      hl: { value: (width * 2.6) / length }, // 矢じりの長さ
      L: { value: length / width },
      c: { value: new THREE.Color(color) },
    },
    vertexShader: PASS_UV_GLSL,
    fragmentShader: /* glsl */ `
  uniform float uT, uW, a, b, e, hl, L;
  uniform vec3 c;
  varying vec2 v;
  void main() {
    float k = clamp((uT - a) / (b - a), 0., 1.);
    k = 1. - pow(1. - k, 1.6);
    float tip = mix(hl, 1., k), x = v.x;
    if (x > tip) discard;
    float y = abs(v.y) * 1.6, h = (tip - x) / hl;
    float w = h < 1. ? h * 1.6 : .62;
    float fw = fwidth(y) * 1.2;
    float in_ = smoothstep(w, w - fw, y);
    if (in_ < .01) discard;
    float ch = smoothstep(.42, .5, abs(fract((x * L - y * .55) * .42 - uW * .55) - .5));
    float ed = smoothstep(w - .17, w - .09, y);
    vec3 q = mix(c, vec3(1., .96, .9), ed * .85 + ch * .22 * (1. - ed));
    float al = in_ * mix(.12, .88, smoothstep(0., .18, x)) * smoothstep(e, e - 1., uT);
    gl_FragColor = vec4(q * 1.05, al);
  }
`,
  });
  const mesh = new THREE.Mesh(createRibbon(rows), material);
  mesh.frustumCulled = false;
  showDuring(mesh, t0, end, points[points.length - 1]);
  stage.add(mesh);
  return mesh;
}

/** 通ってきた航路。points は [作中の時刻（時）, 位置] の並びで、新しい部分ほど濃い */
export function addRoute(stage, points, color, width = 260, height = 420) {
  const rows = points.map(([hour, p], i) => {
    const before = points[Math.max(0, i - 1)][1];
    const after = points[Math.min(points.length - 1, i + 1)][1];
    const direction = after.clone().sub(before).setY(0).normalize();
    const edge = (side) => [p.x - direction.z * width * side, height, p.z + direction.x * width * side];
    return { left: edge(1), right: edge(-1), u: hour };
  });
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    uniforms: { uH: uniforms.hour, c: { value: new THREE.Color(color) } },
    vertexShader: PASS_UV_GLSL,
    fragmentShader: /* glsl */ `
  uniform float uH;
  uniform vec3 c;
  varying vec2 v;
  void main() {
    float a = uH - v.x;
    if (a < 0.) discard;
    float e = 1. - smoothstep(.8, 1., abs(v.y));
    gl_FragColor = vec4(c * 1.25, e * mix(.22, .95, exp(-a / 22.)));
  }
`,
  });
  const mesh = new THREE.Mesh(createRibbon(rows), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  stage.add(mesh);
  return mesh;
}
