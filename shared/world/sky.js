/* 空と、空から作る環境光（水面や船体への映り込み） */
import { NOISE_GLSL } from './noise.js';
import { uniforms } from './uniforms.js';

/** 空のドーム。fragment は向き vD から色を決めるGLSL */
export function createSky(header, fragment, skyUniforms) {
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1, 40, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vD;
        void main() {
          vD = position;
          vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
          gl_Position = p.xyww;
        }`,
      fragmentShader: header + 'varying vec3 vD;' + NOISE_GLSL + fragment,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

/**
 * 空を写した環境マップを作る関数を返す。呼んだ時点の空の色が焼きこまれる。
 * 太陽の円盤は強すぎて映り込みがちらつくので弱める
 */
export function createEnvironmentBaker(sky, renderer) {
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(
    sky.geometry,
    new THREE.ShaderMaterial({
      uniforms: sky.material.uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vD;
        void main() {
          vD = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: sky.material.fragmentShader.replace('SUN_DISC 14.', 'SUN_DISC 2.'),
      side: THREE.BackSide,
    }),
  );
  dome.scale.setScalar(50);
  scene.add(dome);
  const generator = new THREE.PMREMGenerator(renderer);
  return () => generator.fromScene(scene, 0, 0.1, 100).texture;
}

/** 天候（moods.js）で色が変わる空 */
export const createCampaignSky = () =>
  createSky(
    '#define SUN_DISC 14.\nuniform vec3 sunW,fogC,cM,cZ,cG,cC,cl;uniform float disc;',
    /* glsl */ `
  void main() {
    vec3 d = normalize(vD);
    float h = max(d.y, 0.), s = max(dot(d, sunW), 0.);
    vec3 c = mix(fogC, cM, pow(smoothstep(0., .62, h), .55));
    c = mix(c, cZ, smoothstep(.3, 1., h));
    float cv = 1. - cl.z * cl.z * .9;
    c += cG * (pow(s, 7.) * .24 + pow(s, 60.) * .4 * disc) * cv + cG * pow(s, 1800.) * SUN_DISC * step(cl.z, .8) * disc;
    if (d.y > .012) {
      vec2 q = d.xz / (d.y + .09) * 1.5;
      float n = fbm(q * 1.6 + 3.) * .65 + fbm(q * 4.7) * .35;
      float k = smoothstep(cl.x, cl.y, n) * smoothstep(.012, .12, d.y) * cl.z;
      c = mix(c, cC * (.62 + .5 * n) * (1. + .5 * pow(s, 4.)), k);
    }
    if (d.y < 0.) c = mix(fogC, fogC * vec3(.35, .42, .45), smoothstep(0., -.12, d.y));
    gl_FragColor = vec4(c, 1.);
  }
`,
    {
      sunW: uniforms.sunInWorld,
      fogC: uniforms.fogColor,
      cM: uniforms.skyMiddle,
      cZ: uniforms.skyZenith,
      cG: uniforms.sunGlow,
      cC: uniforms.cloudColor,
      cl: uniforms.cloudShape,
      disc: uniforms.sunDisc,
    },
  );
