/* 海面。カメラに追従する1枚の板で、模様はシェーダーが世界座標から作る */
import { NOISE_GLSL } from './noise.js';
import { uniforms } from './uniforms.js';

/** 波の傾き。p=位置, t=時刻, d=カメラからの距離（遠いほど細かい波を消す） */
const WAVE_GLSL = /* glsl */ `
  vec2 wg(vec2 p, float t, float d) {
    vec2 g = vec2(0);
    float a = .055, f = .021;
    vec2 w = vec2(-.8, -.6);
    for (int i = 0; i < 6; i++) {
      float L = 6.2832 / f;
      float fade = 1. - smoothstep(L * 18., L * 75., d);
      vec2 q = p * f + w * t * sqrt(f) * 2.2 + float(i) * 13.7;
      float e = .08;
      float n = vn(q);
      g += vec2(vn(q + vec2(e, 0)) - n, vn(q + vec2(0, e)) - n) / e * a * fade;
      f *= 2.35;
      a *= .92;
      w = vec2(w.x * .76 - w.y * .65, w.x * .65 + w.y * .76);
    }
    return g;
  }
`;

/**
 * 海面の骨組み。各GLSLは次の値を使える・決める。
 * color: diffuseColor と、float foam・float dst を決める
 * roughness, specular: 式
 * slope: 波の傾き（vec2）の式
 */
export function createSea({ size, extraUniforms, header, color, roughness, specular, slope }) {
  const material = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.16,
    metalness: 0,
    envMapIntensity: 1,
  });
  material.polygonOffset = true;
  material.polygonOffsetFactor = 1;
  material.polygonOffsetUnits = 2;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uW: uniforms.clock, uDrift: uniforms.drift }, extraUniforms);
    shader.vertexShader =
      'varying vec3 vWp;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;',
      );
    shader.fragmentShader =
      'varying vec3 vWp;uniform float uW,uDrift;\n' +
      header +
      NOISE_GLSL +
      WAVE_GLSL +
      shader.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = ${roughness};`)
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>\nreflectedLight.directSpecular *= ${specular};`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `{
            vec2 gw = ${slope};
            normal = normalize((viewMatrix * vec4(normalize(vec3(-gw.x, 1., gw.y)), 0.)).xyz);
          }`,
        );
  };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), material);
  sea.receiveShadow = true;
  sea.renderOrder = -1;
  return sea;
}

/**
 * 外洋・沿岸・海図を切り替えられる海面（uK = SURFACE の値）。
 * 沿岸の色は coast のGLSLで決める。mp=地図座標, n0=大きなむら, deep=深い海の色, uF=明るさ → wc=水の色, foam=泡
 */
export const createCampaignSea = (coast) =>
  createSea({
    size: 500000,
    extraUniforms: {
      uK: uniforms.surface,
      deep: uniforms.deepWater,
      uF: uniforms.foamBrightness,
      amp: uniforms.waveHeight,
      mC: uniforms.chartColor,
      ...coast.uniforms,
    },
    header: 'uniform float uK,amp;uniform vec3 deep,uF;uniform sampler2D mC;\n' + coast.header,
    color: /* glsl */ `
      vec2 mp = vec2(vWp.x, -vWp.z);
      if (uK < .5) mp.x += uDrift;
      float dst = length(vViewPosition);
      float foam = 0.;
      vec3 wc;
      float n0 = fbm(mp * .0035 + uW * .004);
      if (uK > 1.5) {
        // 海図
        vec2 u = vec2((mp.x + 60000.) / 120000., 1. - (60000. - mp.y) / 120000.);
        vec2 q = clamp(u, .002, .998);
        wc = mix(texture2D(mC, q).rgb, vec3(.006, .045, .10), smoothstep(0., .03, length(u - q))) * .8;
      } else if (uK > .5) {
        ${coast.color}
      } else {
        // 外洋：風の筋に沿って白波を立てる
        wc = deep * (.75 + .5 * n0);
        vec2 fq = vec2(mp.x * .8 - mp.y * .6, mp.x * .6 + mp.y * .8);
        float gust = smoothstep(.42, .72, fbm(mp * .004 + uW * .01));
        float cap = smoothstep(.69, .83, (vn(fq * vec2(.055, .16) + uW * vec2(.35, .1)) * .6 + vn(fq * vec2(.21, .55) + uW * .3) * .4) * (.92 + .08 * amp)) * (.25 + .75 * vn(fq * 1.1)) * (.3 + .7 * gust);
        foam = cap * .6 * amp * (1. - smoothstep(900., 4200., dst));
      }
      diffuseColor.rgb = mix(wc, vec3(.62, .68, .68) * uF, clamp(foam, 0., 1.));`,
    roughness: 'uK > 1.5 ? .55 : mix(.24, .46, smoothstep(200., 6000., dst)) + foam * .5',
    specular: '(uK > 1.5 ? .25 : .32)',
    slope: 'uK > 1.5 ? wg(mp * .035, uW * .6, dst * .02) * .55 : wg(mp, uW, dst) * mix(2., 1., min(uK, 1.)) * amp',
  });
