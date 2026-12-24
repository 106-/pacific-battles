/* WebGLの準備と、にじみ（ブルーム）や色調の後処理 */
import { scene } from '../show/stage.js';
import { canvas, reduceMotion, smallScreen } from './state.js';

export const camera = new THREE.PerspectiveCamera(40, 1, 2, 260000);
export const sunLight = new THREE.DirectionalLight('#ffe9c9', 3.5);
export const skyLight = new THREE.HemisphereLight('#c7dcea', '#6a6a58', 0.75);
export const FIRE_COLOR = '#ff8a3a';
/** 爆発や火災の照り返し */
export const fireLight = new THREE.PointLight(FIRE_COLOR, 0, 2600, 1.2);

const MIN_PIXEL_RATIO = 0.62;
let maxPixelRatio = smallScreen ? 1 : 1.35;

export let renderer;
let sceneTarget;
let bloomTargets; // 縮小した画像。大きさごとに [横ぼかし, 縦ぼかし]
let screen;

/* 画面いっぱいの板に描くための頂点シェーダー */
const SCREEN_VERTEX_GLSL = /* glsl */ `
  varying vec2 v;
  void main() {
    v = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }`;

/* t=入力, d=ぼかす向き, th=この明るさより上だけを残す（0なら全部） */
const blurMaterial = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } },
  vertexShader: SCREEN_VERTEX_GLSL,
  fragmentShader: /* glsl */ `
  uniform sampler2D t;
  uniform vec2 d;
  uniform float th;
  varying vec2 v;
  void main() {
    vec3 c = vec3(0);
    float w = 0.;
    for (int i = -5; i <= 5; i++) {
      float k = exp(-float(i * i) * .09);
      vec3 s = min(texture2D(t, v + d * float(i)).rgb, vec3(12.));
      if (th > 0.) {
        float l = max(s.r, max(s.g, s.b));
        s *= smoothstep(th, th * 2.2, l);
      }
      c += s * k;
      w += k;
    }
    gl_FragColor = vec4(c / w, 1.);
  }
`,
});

/* b1〜b3=ブルーム, tm=粒状ノイズの時刻, fade=暗転, fl=閃光, asp=縦横比 */
const finishMaterial = new THREE.ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    t: { value: null },
    b1: { value: null },
    b2: { value: null },
    b3: { value: null },
    tm: { value: 0 },
    fade: { value: 0 },
    fl: { value: 0 },
    asp: { value: 1 },
  },
  vertexShader: SCREEN_VERTEX_GLSL,
  fragmentShader: /* glsl */ `
  uniform sampler2D t, b1, b2, b3;
  uniform float tm, fade, fl, asp;
  varying vec2 v;
  vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.);
  }
  void main() {
    vec3 c = texture2D(t, v).rgb;
    c += texture2D(b1, v).rgb * .22 + texture2D(b2, v).rgb * .20 + texture2D(b3, v).rgb * .20;
    c *= .86 * (1. + fl);
    c = aces(c);
    float l = dot(c, vec3(.3, .59, .11));
    c = mix(vec3(l), c, 1.10);
    c = mix(c * vec3(.95, 1.0, 1.05), c * vec3(1.045, 1., .94), smoothstep(.12, .75, l));
    vec2 q = (v - .5) * vec2(min(asp, 1.6) / 1.6, 1.);
    c *= 1. - dot(q, q) * .62;
    c = pow(c, vec3(1. / 2.2));
    float g = fract(sin(dot(gl_FragCoord.xy + tm, vec2(12.98, 78.23))) * 43758.5);
    c += (g - .5) * .022;
    c = mix(c, vec3(.035, .045, .05), fade);
    gl_FragColor = vec4(c, 1.);
  }
`,
});

/** WebGL 2 を使えなければ例外を投げる */
export function initRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;
  renderer.info.autoReset = false;

  sunLight.castShadow = true;
  sunLight.shadow.mapSize.setScalar(smallScreen ? 1024 : 2048);
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight, sunLight.target, skyLight, fireLight);
  scene.fog = new THREE.FogExp2('#b9cdd2', 0.00005);

  const type = THREE.HalfFloatType;
  sceneTarget = new THREE.WebGLRenderTarget(4, 4, { type, samples: smallScreen ? 2 : 4 });
  const bloomTarget = () => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false });
  bloomTargets = [4, 8, 20].map((shrink) => ({ shrink, horizontal: bloomTarget(), vertical: bloomTarget() }));

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  screen = { quad, scene: new THREE.Scene(), camera: new THREE.Camera() };
  screen.scene.add(quad);
}

export function resize() {
  const width = canvas.clientWidth || innerWidth;
  const height = canvas.clientHeight || innerHeight;
  const pixelRatio = Math.min(devicePixelRatio || 1, maxPixelRatio);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  const w = Math.max(2, (width * pixelRatio) | 0);
  const h = Math.max(2, (height * pixelRatio) | 0);
  sceneTarget.setSize(w, h);
  for (const { shrink, horizontal, vertical } of bloomTargets)
    for (const target of [horizontal, vertical])
      target.setSize(Math.max(2, (w / shrink) | 0), Math.max(2, (h / shrink) | 0));
  finishMaterial.uniforms.asp.value = width / height;
}

const FRAMES_PER_CHECK = 45;
let measuredFrames = 0;
let measuredTime = 0;
/** 描画が重い端末では解像度を下げる */
export function adaptQuality(frameTime) {
  measuredTime += frameTime;
  if (++measuredFrames < FRAMES_PER_CHECK) return;
  if (measuredTime / FRAMES_PER_CHECK > 0.03 && maxPixelRatio > MIN_PIXEL_RATIO) {
    maxPixelRatio = Math.max(MIN_PIXEL_RATIO, maxPixelRatio * 0.84);
    resize();
  }
  measuredFrames = 0;
  measuredTime = 0;
}

function drawScreen(material, target) {
  screen.quad.material = material;
  renderer.setRenderTarget(target);
  renderer.render(screen.scene, screen.camera);
}

function blur(source, target, directionX, directionY, threshold) {
  blurMaterial.uniforms.t.value = source.texture;
  blurMaterial.uniforms.d.value.set(directionX, directionY);
  blurMaterial.uniforms.th.value = threshold;
  drawScreen(blurMaterial, target);
}

/** fade: 0〜1の暗転, flash: 閃光の強さ */
export function draw(fade, flash) {
  renderer.info.reset();
  renderer.setRenderTarget(sceneTarget);
  renderer.clear();
  renderer.render(scene, camera);

  // 明るい部分だけを取り出し、縮小しながら3段階にぼかす
  let source = sceneTarget;
  bloomTargets.forEach(({ horizontal, vertical }, level) => {
    blur(source, horizontal, 1.1 / horizontal.width, 0, level ? 0 : 1.35);
    blur(horizontal, vertical, 0, 1.1 / horizontal.height, 0);
    source = vertical;
  });

  const { t, b1, b2, b3, tm, fade: fadeUniform, fl } = finishMaterial.uniforms;
  t.value = sceneTarget.texture;
  [b1.value, b2.value, b3.value] = bloomTargets.map(({ vertical }) => vertical.texture);
  tm.value = reduceMotion ? 0 : (performance.now() * 0.06) % 100;
  fadeUniform.value = fade;
  fl.value = flash;
  drawScreen(finishMaterial, null);
}
