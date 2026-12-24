/* 天候と時刻。空・海・煙・太陽の色をまとめて切り替える */
import { uniforms } from './uniforms.js';

/*
 * sun: 太陽の向き / sunColor, sunIntensity / skyLight: 空からの光の強さ
 * fog: 水平線の色 / skyMiddle, skyZenith: 中空と天頂の色 / sunGlow: 太陽のまわりの色
 * cloudColor, cloudShape: 雲の色と [出始め, 濃くなる値, 量]
 * deepWater: 深い海の色 / smokeAmbient, smokeSunlight: 煙の陰と日なた
 * foam: 泡や航跡の明るさ / waves: 波の高さ / sunDisc: 太陽の見えかた / rigging: 索具の線の明るさ
 */
const MOODS = {
  day: {
    sun: [0.62, 0.62, 0.48],
    sunColor: '#fff1da',
    sunIntensity: 3.6,
    skyLight: 0.85,
    fog: '#bfd6de',
    skyMiddle: '#2f6fae',
    skyZenith: '#174a86',
    sunGlow: '#ffd9a0',
    cloudColor: '#f4f1ea',
    cloudShape: [0.54, 0.78, 0.6],
    deepWater: [0.007, 0.052, 0.115],
    smokeAmbient: [0.23, 0.28, 0.33],
    smokeSunlight: [1.35, 1.18, 0.95],
    foam: 1,
    waves: 1,
  },
  morning: {
    sun: [0.8, 0.34, -0.18],
    sunColor: '#ffe3b8',
    sunIntensity: 3.1,
    skyLight: 0.78,
    fog: '#c3d2d6',
    skyMiddle: '#4d86b8',
    skyZenith: '#235790',
    sunGlow: '#ffcf90',
    cloudColor: '#f0e6da',
    cloudShape: [0.5, 0.76, 0.66],
    deepWater: [0.008, 0.05, 0.105],
    smokeAmbient: [0.21, 0.25, 0.3],
    smokeSunlight: [1.25, 1.02, 0.76],
    foam: 0.95,
    waves: 0.9,
    rigging: 0.8,
  },
  lateAfternoon: {
    sun: [-0.78, 0.3, 0.34],
    sunColor: '#ffd6a0',
    sunIntensity: 3,
    skyLight: 0.7,
    fog: '#c0c3c0',
    skyMiddle: '#5480a8',
    skyZenith: '#264f82',
    sunGlow: '#ffc078',
    cloudColor: '#efdcc8',
    cloudShape: [0.5, 0.76, 0.6],
    deepWater: [0.009, 0.046, 0.092],
    smokeAmbient: [0.2, 0.23, 0.28],
    smokeSunlight: [1.22, 0.92, 0.62],
    foam: 0.9,
    waves: 1,
    rigging: 0.75,
  },
  overcast: {
    sun: [0.35, 0.8, 0.45],
    sunColor: '#dfe6ea',
    sunIntensity: 1.7,
    skyLight: 1.35,
    fog: '#9eabb0',
    skyMiddle: '#7f8d95',
    skyZenith: '#66757f',
    sunGlow: '#c9d0d2',
    cloudColor: '#b9c1c4',
    cloudShape: [0.26, 0.62, 0.9],
    deepWater: [0.016, 0.052, 0.066],
    smokeAmbient: [0.3, 0.34, 0.37],
    smokeSunlight: [0.55, 0.56, 0.56],
    foam: 0.82,
    waves: 1.35,
  },
  haze: {
    sun: [0.8, 0.34, 0.3],
    sunColor: '#ffe2b8',
    sunIntensity: 2.5,
    skyLight: 1,
    fog: '#a9b7b9',
    skyMiddle: '#7790a0',
    skyZenith: '#4f6f8c',
    sunGlow: '#ffe0b0',
    cloudColor: '#c9cbc6',
    cloudShape: [0.34, 0.66, 0.84],
    deepWater: [0.012, 0.05, 0.078],
    smokeAmbient: [0.25, 0.29, 0.32],
    smokeSunlight: [0.9, 0.8, 0.66],
    foam: 0.86,
    waves: 1.15,
    sunDisc: 0.4,
  },
  dawn: {
    sun: [0.88, 0.14, 0.2],
    sunColor: '#ffb27a',
    sunIntensity: 2.3,
    skyLight: 0.55,
    fog: '#c3a49a',
    skyMiddle: '#6d86ab',
    skyZenith: '#2b4a7c',
    sunGlow: '#ffb066',
    cloudColor: '#d8b09c',
    cloudShape: [0.5, 0.75, 0.66],
    deepWater: [0.01, 0.036, 0.066],
    smokeAmbient: [0.15, 0.17, 0.22],
    smokeSunlight: [1, 0.66, 0.42],
    foam: 0.72,
    waves: 1,
    rigging: 0.34,
  },
  dusk: {
    sun: [-0.86, 0.15, 0.3],
    sunColor: '#ff9a55',
    sunIntensity: 2.1,
    skyLight: 0.42,
    fog: '#b98a7c',
    skyMiddle: '#5d5f86',
    skyZenith: '#1c2a50',
    sunGlow: '#ff8a3c',
    cloudColor: '#c98a72',
    cloudShape: [0.48, 0.72, 0.72],
    deepWater: [0.01, 0.022, 0.045],
    smokeAmbient: [0.12, 0.13, 0.19],
    smokeSunlight: [0.95, 0.5, 0.27],
    foam: 0.62,
    waves: 0.9,
    rigging: 0.3,
  },
  night: {
    sun: [-0.9, 0.035, 0.28],
    sunColor: '#ff7a45',
    sunIntensity: 0.75,
    skyLight: 0.27,
    fog: '#5a5063',
    skyMiddle: '#333a5c',
    skyZenith: '#0d1530',
    sunGlow: '#e8602c',
    cloudColor: '#5f5062',
    cloudShape: [0.46, 0.72, 0.75],
    deepWater: [0.005, 0.012, 0.026],
    smokeAmbient: [0.055, 0.06, 0.1],
    smokeSunlight: [0.34, 0.18, 0.13],
    foam: 0.34,
    waves: 0.8,
    sunDisc: 0,
    rigging: 0.12,
  },
  moonlight: {
    sun: [0.35, 0.55, -0.6],
    sunColor: '#9db8e6',
    sunIntensity: 2,
    skyLight: 0.95,
    fog: '#1d2738',
    skyMiddle: '#18233c',
    skyZenith: '#070c18',
    sunGlow: '#4d6390',
    cloudColor: '#26314a',
    cloudShape: [0.46, 0.78, 0.6],
    deepWater: [0.004, 0.01, 0.02],
    smokeAmbient: [0.05, 0.062, 0.09],
    smokeSunlight: [0.18, 0.21, 0.3],
    foam: 0.46,
    waves: 0.6,
    sunDisc: 0,
    rigging: 0.07,
  },
  hangar: {
    sun: [0.2, 0.95, 0.2],
    sunColor: '#ffe2b0',
    sunIntensity: 0,
    skyLight: 2.3,
    fog: '#1a1510',
    skyMiddle: '#a08560',
    skyZenith: '#2a2018',
    sunGlow: '#000000',
    cloudColor: '#2a2018',
    cloudShape: [0.5, 0.8, 0],
    deepWater: [0.01, 0.01, 0.01],
    smokeAmbient: [0.2, 0.18, 0.15],
    smokeSunlight: [0.2, 0.18, 0.15],
    foam: 0.4,
    waves: 0,
    sunDisc: 0,
  },
  deepSea: {
    sun: [0.25, 0.94, 0.22],
    sunColor: '#a5d2dc',
    sunIntensity: 4.2,
    skyLight: 2.6,
    fog: '#0a2a38',
    skyMiddle: '#1d5468',
    skyZenith: '#0b2c3c',
    sunGlow: '#000000',
    cloudColor: '#0b2c3c',
    cloudShape: [0.5, 0.8, 0],
    deepWater: [0.004, 0.02, 0.03],
    smokeAmbient: [0.05, 0.1, 0.12],
    smokeSunlight: [0.08, 0.16, 0.19],
    foam: 0.4,
    waves: 0,
    sunDisc: 0,
    rigging: 0,
  },
};

let moods = {};
let environments = {};
let currentMood = '';

/** 作品で使う天候を選ぶ。overrides は作品ごとの調整 {天候: {項目: 値}} */
export function prepareMoods(names, overrides, bakeEnvironment) {
  for (const name of names) {
    moods[name] = { sunDisc: 1, rigging: 1, ...MOODS[name], ...overrides?.[name] };
    applyToUniforms(moods[name]);
    environments[name] = bakeEnvironment();
  }
}

export const riggingBrightness = () => moods[currentMood]?.rigging ?? 1;

export function applyMood(name, { sunLight, skyLight, scene }) {
  if (name === currentMood) return;
  currentMood = name;
  const mood = moods[name];
  applyToUniforms(mood);
  sunLight.color.set(mood.sunColor);
  sunLight.intensity = mood.sunIntensity;
  skyLight.intensity = mood.skyLight;
  skyLight.color.set(mood.skyMiddle).lerp(new THREE.Color('#dbe8ee'), 0.6);
  scene.fog.color.set(mood.fog);
  scene.environment = environments[name];
}

function applyToUniforms(mood) {
  uniforms.sunInWorld.value.set(...mood.sun).normalize();
  uniforms.fogColor.value.set(mood.fog);
  uniforms.skyMiddle.value.set(mood.skyMiddle);
  uniforms.skyZenith.value.set(mood.skyZenith);
  uniforms.sunGlow.value.set(mood.sunGlow);
  uniforms.cloudColor.value.set(mood.cloudColor);
  uniforms.cloudShape.value.set(...mood.cloudShape);
  uniforms.sunDisc.value = mood.sunDisc;
  uniforms.deepWater.value.set(...mood.deepWater);
  uniforms.waveHeight.value = mood.waves;
  uniforms.smokeAmbient.value.set(...mood.smokeAmbient);
  uniforms.smokeSunlight.value.set(...mood.smokeSunlight);
  uniforms.foamBrightness.value.setScalar(mood.foam);
}
