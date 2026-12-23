/* 再生中にしばらく触らなければ、操作バーと閉じるボタンを隠す（見た目は player.css の .idle） */
import { element, MODE, state } from './state.js';

const HIDE_AFTER = 3000; // ミリ秒
let lastActivity = 0;

export function bindAutoHide() {
  const wake = () => (lastActivity = performance.now());
  let pointerAt = '';
  addEventListener('pointermove', ({ clientX, clientY }) => {
    // バーが消えたときなど、動かしていなくても届くことがある
    const position = `${clientX},${clientY}`;
    if (position !== pointerAt) wake();
    pointerAt = position;
  });
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'wheel']) addEventListener(type, wake, { passive: true });
}

/** 毎フレーム呼ぶ */
export function updateAutoHide() {
  const isBusy = !state.playing || state.mode === MODE.guide || !element('menu').hidden;
  if (isBusy) lastActivity = performance.now();
  document.body.classList.toggle('idle', performance.now() - lastActivity > HIDE_AFTER);
}
