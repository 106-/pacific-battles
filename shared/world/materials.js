/* 艦船と航空機のマテリアル。頂点の aK で面の種類を分ける（1=木甲板, 2=舷側） */
import { NOISE_GLSL } from './noise.js';
import { riggingBrightness } from './moods.js';

export const shipMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.08 });
shipMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'attribute float aK;varying float vK;varying vec3 vO;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;vO=position;');
  shader.fragmentShader =
    'varying float vK;varying vec3 vO;\n' +
    NOISE_GLSL +
    shader.fragmentShader.replace('#include <color_fragment>', SURFACE_DETAIL_GLSL);
};

/* 甲板の板目、外板の継ぎ目、錆。遠くではちらつくので薄める */
const SURFACE_DETAIL_GLSL = /* glsl */ `
  #include <color_fragment>
  {
    float px = length(fwidth(vO));
    float n = fbm(vO.xz * .22 + vO.y * .31);
    diffuseColor.rgb *= .86 + .30 * n;
    if (vK > .5 && vK < 1.5) {
      float f = clamp(1. - px * 2.2, 0., 1.);
      float z = vO.z / .34;
      float g = smoothstep(.06, .14, abs(fract(z) - .5) * 2. * .5);
      float b = h21(vec2(floor(z), floor(vO.x / 6. + h21(vec2(floor(z), 1.)) * 6.)));
      diffuseColor.rgb *= mix(1., (.80 + .24 * b) * mix(.62, 1., g), f);
    }
    if (vK > 1.5) {
      float f = clamp(1. - px * 1.1, 0., 1.);
      float v = smoothstep(.0, .05, abs(fract(vO.x / 7.4 + floor(vO.y / 2.3) * .5) - .5)), h = smoothstep(.0, .05, abs(fract(vO.y / 2.3) - .5));
      diffuseColor.rgb *= mix(1., .86 + .14 * min(v, h), f);
      float st = vn(vec2(vO.x * .75, vO.y * .10));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .105, .065), smoothstep(.70, .95, st) * .34);
      diffuseColor.rgb *= 1. - .22 * smoothstep(3.2, .8, vO.y);
    }
  }
`;

/** 索具や手すりの線 */
export const riggingMaterial = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55 });
const riggingColor = riggingMaterial.color.clone();
/** 線には光が当たらないので、暗い時刻では色を落とす */
export const updateRigging = () => riggingMaterial.color.copy(riggingColor).multiplyScalar(riggingBrightness());
