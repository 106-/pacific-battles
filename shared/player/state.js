/* 再生画面の状態と、画面の要素 */
export const element = (id) => document.getElementById(id);
export const canvas = element('gl');

export const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const smallScreen =
  Math.min(innerWidth, innerHeight) < 560 || /Mobi|Android|iPhone|iPad/.test(navigator.userAgent);

/** 画面の状態。free=自由視点, guide=艦艇図鑑 */
export const MODE = { show: 'show', free: 'free', guide: 'guide' };

export const state = {
  time: 0,
  playing: false,
  speed: 1,
  mode: MODE.show,
  ready: false,
  started: false, // 「再生する」を押したか。押すまでは題名の後ろで短い場面を流す

  labels: true,
  sound: true,
  voice: false,

  shotStage: '', // 番組カメラが映している舞台の名前
  stageName: '', // 実際に表示している舞台の名前（図鑑では studio）
  stage: null, // その settings
  stageGroup: null, // その three.js のグループ
  lookAt: new THREE.Vector3(),
};

export function setMode(mode) {
  state.mode = mode;
  document.body.dataset.mode = mode;
  element('back').hidden = mode !== MODE.free;
}
