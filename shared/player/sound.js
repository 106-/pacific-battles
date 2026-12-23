/* 音。録音は使わず、爆発・発動機・波をその場で合成する */
import { clamp } from '../math.js';
import { flights, planePose } from '../show/aircraft.js';
import { blasts } from '../show/attacks.js';
import { camera } from './renderer.js';
import { state } from './state.js';

const VOLUME = 0.7;
let context;
let master;
let engine; // 発動機の音量とこもり具合
let noise;

const createFilter = (frequency) => {
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = frequency;
  return filter;
};
const createGain = (value) => {
  const gain = context.createGain();
  gain.gain.value = value;
  return gain;
};
const startOscillator = (type, frequency) => {
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.start();
  return oscillator;
};

/** ブラウザの制限で、利用者の操作の中で呼ぶ必要がある */
export function startAudio() {
  if (!context) {
    try {
      createAudio();
    } catch {
      context = null; // 音が使えなくても映像は続ける
    }
  }
  context?.resume();
}

function createAudio() {
  context = new (window.AudioContext || window.webkitAudioContext)();
  master = createGain(VOLUME);
  master.connect(context.createDynamicsCompressor()).connect(context.destination);

  const length = context.sampleRate * 4;
  noise = context.createBuffer(1, length, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;

  // 発動機：少しずつずれた音程を重ねる
  engine = { filter: createFilter(420), gain: createGain(0) };
  for (const frequency of [74, 75.4, 111.3, 148.9])
    startOscillator('sawtooth', frequency).connect(createGain(0.16)).connect(engine.filter);
  engine.filter.connect(engine.gain).connect(master);

  // 波
  const waves = context.createBufferSource();
  waves.buffer = noise;
  waves.loop = true;
  waves.connect(createFilter(300)).connect(createGain(0.045)).connect(master);
  waves.start();

  // 低く続く和音
  const chord = createGain(0.028);
  for (const frequency of [55, 82.4, 110, 130.8]) startOscillator('triangle', frequency).connect(chord);
  chord.connect(master);
}

export const suspendAudio = () => context?.suspend();
export const resumeAudio = () => context?.resume();
export const updateVolume = () =>
  context && master.gain.setTargetAtTime(state.sound ? VOLUME : 0, context.currentTime, 0.05);
export const silenceEngine = () => engine?.gain.gain.setTargetAtTime(0, context.currentTime, 0.1);

/** 爆発音。遠いほど小さく、遅れて届く */
function playBlast(strength, distance) {
  if (!context || !state.sound || context.state !== 'running') return;
  const start = context.currentTime + Math.min(0.9, distance / 2600);
  const volume = clamp((strength * 0.5) / (1 + distance / 900), 0.015, 1.1);
  const length = 0.7 + strength * 0.55;

  const rumble = context.createBufferSource();
  rumble.buffer = noise;
  const filter = createFilter(0);
  filter.frequency.setValueAtTime(900 + strength * 350, start);
  filter.frequency.exponentialRampToValueAtTime(55, start + length);
  const rumbleGain = context.createGain();
  rumbleGain.gain.setValueAtTime(0, start);
  rumbleGain.gain.linearRampToValueAtTime(volume, start + 0.012);
  rumbleGain.gain.exponentialRampToValueAtTime(0.0008, start + length * 1.5);
  rumble.connect(filter).connect(rumbleGain).connect(master);
  rumble.start(start, Math.random() * 2);
  rumble.stop(start + length * 1.6);

  const thump = context.createOscillator();
  thump.frequency.setValueAtTime(78, start);
  thump.frequency.exponentialRampToValueAtTime(26, start + 0.5);
  const thumpGain = context.createGain();
  thumpGain.gain.setValueAtTime(volume * 0.9, start);
  thumpGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.7 + strength * 0.12);
  thump.connect(thumpGain).connect(master);
  thump.start(start);
  thump.stop(start + 1.8);
}

let nextGunfire = 0;
export const resetGunfire = () => (nextGunfire = 0);

/**
 * 前のフレームからいままでに鳴るべき音を鳴らす。
 * gunfire: 砲声を散らす区間 [開始, 終了, 間隔のばらつき（秒）]
 */
export function updateSound(previousTime, time, gunfire) {
  for (const blast of blasts)
    if (blast.time > previousTime && blast.time <= time && blast.stage.visible)
      playBlast(blast.strength, camera.position.distanceTo(blast.position));
  if (!engine || context.state !== 'running') return;

  const airborne = flights.filter((f) => f.stage === state.stageGroup && time > f.t0 && time < f.t1);
  const nearest = Math.min(9e9, ...airborne.map((f) => planePose(f, time).position.distanceTo(camera.position)));
  const engineVolume = state.playing && airborne.length ? clamp(1.25 - nearest / 2600, 0.05, 1) * 0.14 : 0;
  engine.gain.gain.setTargetAtTime(engineVolume, context.currentTime, 0.12);
  engine.filter.frequency.setTargetAtTime(260 + clamp(1 - nearest / 900) * 900, context.currentTime, 0.1);

  const battle = gunfire.find(([from, to]) => time > from && time < to);
  if (state.playing && battle && time > nextGunfire) {
    nextGunfire = time + 0.07 + Math.random() * (battle[2] ?? 0.26);
    playBlast(0.09 + Math.random() * 0.1, 500 + Math.random() * 900);
  }
}

/** 字幕の読み上げ。空文字なら止める */
export function speak(text) {
  try {
    speechSynthesis.cancel();
    if (!state.voice || !text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 1.12;
    speechSynthesis.speak(utterance);
  } catch {
    // 読み上げに対応しないブラウザでは何もしない
  }
}

/** 日本語の声が使えるようになるたびに onChange(使えるか) を呼ぶ */
export function watchJapaneseVoice(onChange) {
  try {
    const check = () => onChange(speechSynthesis.getVoices().some((voice) => voice.lang.startsWith('ja')));
    check();
    speechSynthesis.addEventListener('voiceschanged', check);
  } catch {
    // 読み上げに対応しないブラウザでは、ボタンを隠したままにする
  }
}
