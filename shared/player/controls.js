/* ボタン、再生バー、キーボードの操作 */
import { clamp } from '../math.js';
import { bindAutoHide } from './auto-hide.js';
import { bindFreeCamera, enterFreeCamera } from './free-camera.js';
import { setSeeking } from './hud.js';
import { loadNarration, resetNarration } from './narration.js';
import { closeGuide, initShipGuide } from './ship-guide.js';
import { resetGunfire, resumeAudio, silenceEngine, startAudio, suspendAudio, updateVolume } from './sound.js';
import { element, MODE, setMode, state } from './state.js';

export const showEndCard = (isOn) => (element('end').hidden = !isOn);

export function setPlaying(isPlaying) {
  state.playing = isPlaying;
  element('pp').setAttribute('aria-label', isPlaying ? '一時停止' : '再生');
  element('pp').dataset.on = isPlaying ? 1 : 0;
  if (isPlaying) return;
  silenceEngine();
}

/** 読み上げの音声モデルを読み込む。失敗しても映像は続ける */
export async function prepareNarration() {
  const button = element('vo');
  button.textContent = '読み上げ 準備中';
  try {
    await loadNarration();
    button.textContent = '読み上げ';
  } catch (error) {
    console.error(error);
    button.textContent = '読み上げ不可';
    button.disabled = true;
    button.setAttribute('aria-pressed', false);
    state.voice = false;
    updateVolume();
  }
}

/** player: 循環参照を避けるため、必要な関数 {shotAt, renderFrame} を受け取る */
export function bindControls(battle, { shotAt, renderFrame }) {
  const { story } = battle;

  function seek(time) {
    state.time = clamp(time, 0, story.duration);
    resetGunfire();
    resetNarration();
    showEndCard(false);
    if (state.mode === MODE.guide) closeGuide();
    if (state.mode === MODE.free && shotAt(state.time).stage !== state.shotStage) setMode(MODE.show);
  }

  function start() {
    startAudio();
    updateVolume();
    state.started = true;
    document.body.classList.add('on');
    element('intro').hidden = true;
    state.time = 0;
    setMode(MODE.show);
    setPlaying(true);
    element('pp').focus({ preventScroll: true });
  }

  function togglePlay() {
    if (state.mode === MODE.guide) {
      closeGuide();
      return;
    }
    if (state.time >= story.duration) seek(0);
    setPlaying(!state.playing);
    resumeAudio();
  }

  function bindPlayback() {
    element('go').onclick = start;
    element('pp').onclick = togglePlay;
    element('seek').max = story.duration;
    element('seek').oninput = (event) => {
      setSeeking(true);
      seek(+event.target.value);
    };
    element('seek').onchange = () => setSeeking(false);
    element('sp').onclick = () => {
      state.speed = { 1: 2, 2: 0.5 }[state.speed] || 1;
      element('sp').textContent = state.speed + '倍速';
    };
    element('back').onclick = () => setMode(MODE.show);
    element('again').onclick = () => {
      seek(0);
      setMode(MODE.show);
      setPlaying(true);
    };
    element('look').onclick = () => {
      showEndCard(false);
      state.time = story.duration - 6;
      renderFrame(state.time, 0);
      enterFreeCamera();
    };
  }

  function bindChapters() {
    element('chs').innerHTML = story.chapters
      .map(
        ([time, title], i) =>
          `<button id="ch-${i}" data-t="${time}" style="left:${(time / story.duration) * 100}%" title="${title}" aria-label="${title}へ移動"></button>`,
      )
      .join('');
    element('chl').innerHTML = story.chapters
      .map(
        ([time, title, subtitle], i) =>
          `<button id="cl-${i}" data-t="${time}"><b>${title}</b><span>${subtitle}</span></button>`,
      )
      .join('');
    element('chs').onclick = element('chl').onclick = (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      seek(+button.dataset.t + 0.01);
      element('menu').hidden = true;
      setPlaying(true);
    };
    element('mn').onclick = () => (element('menu').hidden = !element('menu').hidden);
    element('mclose').onclick = () => (element('menu').hidden = true);
  }

  function bindToggles() {
    const bindToggle = (id, key, onChange) => {
      element(id).onclick = () => {
        state[key] = !state[key];
        element(id).setAttribute('aria-pressed', state[key]);
        onChange?.();
      };
    };
    bindToggle('lbtn', 'labels');
    bindToggle('snd', 'sound', () => {
      startAudio();
      updateVolume();
    });
    bindToggle('vo', 'voice', updateVolume);
  }

  function bindKeyboard() {
    const actions = {
      ArrowRight: () => seek(state.time + 5),
      ArrowLeft: () => seek(state.time - 5),
      Escape: () => {
        if (state.mode === MODE.guide) closeGuide();
        else setMode(MODE.show);
        element('menu').hidden = true;
      },
    };
    addEventListener('keydown', (event) => {
      const { tagName } = event.target;
      if (!state.started || (tagName === 'INPUT' && event.key !== ' ')) return;
      if (event.key === ' ' && tagName !== 'BUTTON') {
        event.preventDefault();
        togglePlay();
      } else actions[event.key]?.();
    });
  }

  bindFreeCamera();
  bindPlayback();
  bindChapters();
  bindToggles();
  bindKeyboard();
  bindAutoHide();
  initShipGuide(battle.shipGuide, { ...battle.guideOptions, setPlaying });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspendAudio();
    else if (state.started) resumeAudio();
  });
}
