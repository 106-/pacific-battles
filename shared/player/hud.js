/* 時計、字幕、章の題、出来事の一覧、再生バー */
import { element, MODE, state } from './state.js';
import { speak } from './sound.js';

const CHAPTER_CARD_FROM = 0.25;
const CHAPTER_CARD_TO = 4.6;
const EVENT_DURATION = 5.2;

/** 前回と同じ内容なら画面を触らない */
const shown = {};
function changed(key, value) {
  if (shown[key] === value) return false;
  shown[key] = value;
  return true;
}
function setText(id, text) {
  if (!changed(id, text)) return false;
  element(id).textContent = text;
  return true;
}

const minutesAndSeconds = (time) => `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;

export const captionAt = (story, time) => story.captions.find(([from, to]) => time >= from && time < to)?.[2] || '';

function chapterAt(chapters, time) {
  let current = 0;
  chapters.forEach(([start], i) => {
    if (time >= start) current = i;
  });
  return current;
}

let isSeeking = false;
export const setSeeking = (value) => (isSeeking = value);

export function updateHud(story) {
  const { time } = state;
  const { date, clock } = story.clockText(time);
  if (date) setText('dt', date);
  setText('ck', clock);

  const caption = state.mode === MODE.guide ? '' : captionAt(story, time);
  if (setText('cap', caption) && state.playing) speak(caption);
  element('cap').hidden = !caption;

  updateChapter(story.chapters);
  updateEvents(story.events);

  if (!isSeeking) element('seek').value = time;
  element('seek').style.setProperty('--p', (time / story.duration) * 100 + '%');
  setText('tm', minutesAndSeconds(time) + ' / ' + minutesAndSeconds(story.duration));
}

function updateChapter(chapters) {
  const index = chapterAt(chapters, state.time);
  const [start, title, subtitle] = chapters[index];
  const elapsed = state.time - start;
  const isCardOn =
    state.started && state.mode === MODE.show && elapsed >= CHAPTER_CARD_FROM && elapsed < CHAPTER_CARD_TO;
  if (changed('card', isCardOn)) element('card').classList.toggle('on', isCardOn);
  if (changed('chapter', index)) {
    element('ct').textContent = title;
    element('cs').textContent = subtitle;
    markCurrent('#chs button', index);
  }
}

export function markCurrent(selector, index) {
  document
    .querySelectorAll(selector)
    .forEach((button, i) => button.setAttribute('aria-current', i === index ? 'true' : 'false'));
}

function updateEvents(events) {
  const recent = events
    .filter(([time]) => state.time >= time && state.time < time + EVENT_DURATION)
    .slice(-3)
    .map(([, text]) => text);
  if (!changed('events', recent.join('|'))) return;
  element('ev').replaceChildren(
    ...recent.map((text) => {
      const line = document.createElement('p');
      line.textContent = text;
      return line;
    }),
  );
}
