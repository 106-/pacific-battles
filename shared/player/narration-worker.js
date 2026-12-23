/* 字幕を音声にする。映像を止めないよう、画面とは別のスレッドで動かす */
import { load } from '../../vendor/chibi-runtime/js/tts.mjs';
import { toSpokenText } from './readings.js';

const VOICE = 'mio'; // ほかに yamato がある
const loading = load('chibi-tts', { base: new URL('../../vendor/chibi-runtime/models', import.meta.url).href });
loading.then(
  () => postMessage({ type: 'ready' }),
  (error) => postMessage({ type: 'failed', message: String(error) }),
);

/** text を seconds 秒に収まるよう、maxTempo 倍までの早口で読む */
onmessage = async ({ data: { key, text, seconds, maxTempo } }) => {
  const speaker = await loading;
  try {
    const spoken = toSpokenText(text);
    let { audio, sampleRate } = speaker.speak(spoken, { voice: VOICE });
    const tempo = Math.min(maxTempo, audio.length / sampleRate / seconds);
    if (tempo > 1) ({ audio } = speaker.speak(spoken, { voice: VOICE, speed: tempo }));
    postMessage({ type: 'clip', key, audio, sampleRate }, [audio.buffer]);
  } catch (error) {
    postMessage({ type: 'clip', key, message: String(error) });
  }
};
