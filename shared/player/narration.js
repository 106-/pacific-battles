/* 字幕の読み上げ。chibi-tts がブラウザの中で声を作る。
   字幕の表示時間に収まらない文は、早口にせず、映像をゆっくり進めて待つ */
import { getAudioContext } from './sound.js';
import { MODE, state } from './state.js';

const MAX_TEMPO = 1; // 声の速さの上限。1なら早口にしない
const MAX_TEMPO_FAST = 1.6; // 2倍速のとき
const MIN_PACE = 0.3; // 映像をこれより遅くしないと読み切れないなら、その字幕は読まない
const CLIPS_KEPT = 4;

let worker;
let isReady = false;
const clips = new Map(); // 鍵 → 音声。作っている間は undefined、作れなければ null
let current = null; // 読んでいる字幕 {caption, clip, played, node, startedAt}

/** 音声モデルを読み込む。使えなければ reject */
export function loadNarration() {
  return new Promise((resolve, reject) => {
    worker = new Worker(new URL('./narration-worker.js', import.meta.url), { type: 'module' });
    worker.onerror = (event) => reject(Error(event.message || '読み上げを開始できません'));
    worker.onmessage = ({ data }) => {
      if (data.type === 'failed') reject(Error(data.message));
      else if (data.type === 'ready') {
        isReady = true;
        resolve();
      } else receiveClip(data);
    };
  });
}

function receiveClip({ key, audio, sampleRate, message }) {
  if (!clips.has(key)) return;
  if (message) console.warn('読み上げできない字幕:', message);
  let clip = null;
  if (audio) {
    clip = getAudioContext().createBuffer(1, audio.length, sampleRate);
    clip.copyToChannel(audio, 0);
  }
  clips.set(key, clip);
}

/** 字幕の音声。まだなければ作り始める */
function requestClip([from, to, text]) {
  const key = `${state.speed}|${text}`;
  if (!clips.has(key)) {
    clips.set(key, undefined);
    if (clips.size > CLIPS_KEPT) clips.delete(clips.keys().next().value);
    const maxTempo = state.speed > 1 ? MAX_TEMPO_FAST : MAX_TEMPO;
    worker.postMessage({ key, text, seconds: (to - from) / state.speed, maxTempo });
  }
  return clips.get(key);
}

const playedSeconds = () => current.played + (current.node ? getAudioContext().currentTime - current.startedAt : 0);

function pause() {
  if (!current?.node) return;
  current.played = playedSeconds();
  current.node.stop();
  current.node = null;
}

/** 読みかけをやめる。再生位置を動かしたときに呼ぶ */
export function resetNarration() {
  pause();
  current = null;
}

/** いまの字幕を読む。毎フレーム呼ぶ */
export function updateNarration(captions) {
  const { time } = state;
  const isOn = state.voice && isReady && getAudioContext() && state.mode !== MODE.guide;
  const caption = isOn ? captions.find(([from, to]) => time >= from && time < to) : undefined;
  if (current && current.caption !== caption) resetNarration();
  if (!isOn) return;
  if (!state.playing) {
    pause();
    return;
  }

  const clip = caption && requestClip(caption);
  const next = captions.find(([from]) => from > time);
  if (next) requestClip(next);
  if (!clip) return;

  if (!current) {
    const canFinish = (caption[1] - time) / clip.duration >= MIN_PACE;
    current = { caption, clip, played: canFinish ? 0 : clip.duration, node: null };
  }
  if (!current.node && current.played < current.clip.duration) play();
}

function play() {
  const context = getAudioContext();
  const node = context.createBufferSource();
  node.buffer = current.clip;
  node.connect(context.destination);
  node.start(0, current.played);
  current.node = node;
  current.startedAt = context.currentTime;
}

/** 映像を進める速さ。字幕が消えるまでに読み終わるよう、必要なら遅くする */
export function playbackSpeed() {
  if (!current?.node || getAudioContext().state !== 'running') return state.speed;
  const remaining = current.clip.duration - playedSeconds();
  if (remaining <= 0) return state.speed;
  const pace = (current.caption[1] - state.time) / remaining;
  return Math.min(state.speed, Math.max(pace, MIN_PACE / 2));
}
