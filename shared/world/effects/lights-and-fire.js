/* 光るもの：砲口炎、砲弾、曳光弾、探照灯。どれも加算合成で描く */
import { uniforms } from '../uniforms.js';
import { random, spriteGeometry } from './particles.js';
import { showDuring } from './timed.js';

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
const attribute = (values, size) => new THREE.Float32BufferAttribute(values, size);

function addLines(stage, geometry, material) {
  const lines = new THREE.LineSegments(geometry, material);
  lines.frustumCulled = false;
  lines.renderOrder = 3;
  stage.add(lines);
}

/** 砲口炎をまとめて描く。flashes は [位置, 時刻, 大きさ] の並び */
export function addMuzzleFlashes(stage, flashes) {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = spriteGeometry.index;
  geometry.setAttribute('position', spriteGeometry.attributes.position);
  const positions = new Float32Array(flashes.length * 3);
  const timeAndSize = new Float32Array(flashes.length * 2);
  flashes.forEach(([p, time, size], i) => {
    positions.set([p.x, p.y, p.z], i * 3);
    timeAndSize.set([time, size], i * 2);
  });
  geometry.setAttribute('aP', new THREE.InstancedBufferAttribute(positions, 3));
  geometry.setAttribute('aQ', new THREE.InstancedBufferAttribute(timeAndSize, 2));
  geometry.instanceCount = flashes.length;
  const material = new THREE.ShaderMaterial({
    ...additive,
    uniforms: { uT: uniforms.time, uF: uniforms.foamBrightness },
    vertexShader: /* glsl */ `
  attribute vec3 aP;
  attribute vec2 aQ;
  uniform float uT;
  varying vec2 v;
  varying float a;
  void main() {
    float d = uT - aQ.x;
    a = d < 0. || d > .7 ? 0. : exp(-d * 8.);
    v = position.xy * 2.;
    vec4 q = modelViewMatrix * vec4(aP, 1.);
    q.xy += position.xy * aQ.y * (1. + d * 2.);
    gl_Position = a < .01 ? vec4(3., 3., 3., 1.) : projectionMatrix * q;
  }
`,
    fragmentShader: /* glsl */ `
  uniform vec3 uF;
  varying vec2 v;
  varying float a;
  void main() {
    float r = length(v);
    float c = exp(-r * r * 9.), h = exp(-r * 3.4) * smoothstep(1., .6, r);
    vec3 q = vec3(1., .72, .34) * c * 9. + vec3(1., .40, .12) * h * 1.6;
    gl_FragColor = vec4(q * a * mix(1.25, .75, uF.x), 1.);
  }
`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  stage.add(mesh);
}

/** 飛んでいる砲弾。shells は [始点, 終点, 発射, 弾着, 最高点の高さ] の並び */
export function addShells(stage, shells, color = [4, 1.5, 0.45]) {
  const starts = [];
  const targets = [];
  const flights = [];
  for (const [from, to, firedAt, landsAt, apex] of shells)
    for (const tail of [0, 1]) {
      starts.push(from.x, from.y, from.z);
      targets.push(to.x, to.y, to.z);
      flights.push(firedAt, landsAt, apex, tail);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', attribute(starts, 3));
  geometry.setAttribute('b', attribute(targets, 3));
  geometry.setAttribute('e', attribute(flights, 4));
  const material = new THREE.ShaderMaterial({
    ...additive,
    uniforms: { uT: uniforms.time, c: { value: new THREE.Vector3(...color) } },
    vertexShader: /* glsl */ `
  attribute vec3 b;
  attribute vec4 e;
  uniform float uT;
  varying float a;
  void main() {
    float k = (uT - e.x) / (e.y - e.x);
    a = k > 0. && k < 1. ? 1. : 0.;
    k = clamp(k - e.w * .045, 0., 1.);
    vec3 p = mix(position, b, k);
    p.y += e.z * 4. * k * (1. - k);
    a *= 1. - e.w * .8;
    gl_Position = a < .01 ? vec4(3., 3., 3., 1.) : projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`,
    fragmentShader: 'uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(c*a,a);}',
  });
  addLines(stage, geometry, material);
}

/** 探照灯の光の筒 */
export function addSearchlight(stage, from, to, t0, t1, width = 60) {
  const direction = to.clone().sub(from);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(width, 1.2, length, 20, 1, true).translate(0, length / 2, 0);
  const material = new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    vertexShader: CYLINDER_VERTEX_GLSL,
    fragmentShader: /* glsl */ `
  varying vec2 v;
  varying vec3 n, e;
  void main() {
    float f = pow(abs(dot(n, e)), 1.5);
    gl_FragColor = vec4(vec3(.75, .85, 1.) * f * mix(.55, .04, pow(v.y, .5)), 1.);
  }
`,
  });
  const beam = new THREE.Mesh(geometry, material);
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  beam.frustumCulled = false;
  showDuring(beam, t0, t1, from.clone());
  stage.add(beam);
  return beam;
}

/** 対空砲火の曳光弾。guns は {position, count, t0, t1} の並び */
export function addTracers(stage, guns) {
  const positions = [];
  const directions = [];
  const phases = [];
  const periods = [];
  for (const { position, count, t0, t1 } of guns)
    for (let i = 0; i < count; i++) {
      const azimuth = (random() - 0.5) * 5;
      const elevation = 0.35 + random() * 0.8;
      const direction = [
        Math.cos(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.sin(azimuth) * Math.cos(elevation),
      ];
      const phase = random();
      for (const tail of [0, 1]) {
        positions.push(position.x, position.y, position.z);
        directions.push(...direction);
        phases.push(tail, phase);
        periods.push(t0, t1);
      }
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', attribute(positions, 3));
  geometry.setAttribute('d', attribute(directions, 3));
  geometry.setAttribute('e', attribute(phases, 2));
  geometry.setAttribute('k', attribute(periods, 2));
  const material = new THREE.ShaderMaterial({
    ...additive,
    uniforms: { uT: uniforms.time },
    vertexShader: /* glsl */ `
  attribute vec3 d;
  attribute vec2 e, k;
  uniform float uT;
  varying float a;
  void main() {
    float L = 2.6, c = (uT - k.x) / L - e.y, f = fract(c);
    float burst = step(.45, fract(sin(floor(c) * 12.9 + e.y * 78.) * 437.));
    float t = f * L;
    vec3 p = position + d * (t * 430. + e.x * 26.);
    p.y -= t * t * 9.;
    a = (1. - f) * burst * step(k.x, uT) * step(uT, k.y);
    gl_Position = a < .01 ? vec4(3., 3., 3., 1.) : projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`,
    fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(3.2,1.5,.5)*a,a);}',
  });
  addLines(stage, geometry, material);
}

/* n=面の向き, e=カメラの向き。縁を薄くするために使う */
export const CYLINDER_VERTEX_GLSL = /* glsl */ `
  varying vec2 v;
  varying vec3 n, e;
  void main() {
    v = uv;
    n = normalize(normalMatrix * normal);
    vec4 q = modelViewMatrix * vec4(position, 1.);
    e = normalize(-q.xyz);
    gl_Position = projectionMatrix * q;
  }
`;
