/* 艦艇図鑑。スタジオに1隻（1機）だけを置いて眺める */
import { aircraftMeshes } from '../show/aircraft.js';
import { createShipModel } from '../show/ships.js';
import { stages } from '../show/stage.js';
import { shipMaterial } from '../world/materials.js';
import { orbit } from './free-camera.js';
import { markCurrent } from './hud.js';
import { canvas, element, MODE, reduceMotion, setMode, state } from './state.js';

const AIRCRAFT_ALTITUDE = 60;
let entries;
let options;
let current = 0;
let exhibit = null;
let wasPlaying = false;
let isSpinning = false;

/** ひとりでに回る速さ（ラジアン/秒） */
export const guideSpin = () => (isSpinning ? 0.12 : 0);

function createExhibit(entry) {
  const group = new THREE.Group();
  if (entry.aircraft) {
    const plane = new THREE.Mesh(aircraftMeshes[entry.aircraft].geometry, shipMaterial);
    plane.castShadow = plane.receiveShadow = true;
    group.add(plane);
    group.position.y = AIRCRAFT_ALTITUDE;
  } else {
    for (const model of [entry.ship].flat()) group.add(createShipModel(model));
    group.position.y = entry.lift || 0;
  }
  return group;
}

/** 全体が収まる距離にカメラを置く */
function frameExhibit(entry) {
  const box = new THREE.Box3().setFromObject(exhibit);
  const length = box.max.x - box.min.x;
  const isPortrait = innerWidth < innerHeight;
  const distance = entry.aircraft ? 1.9 : 1.45;
  Object.assign(orbit, {
    target: new THREE.Vector3(0, entry.aircraft ? AIRCRAFT_ALTITUDE : length * 0.045, 0),
    distance: length * (isPortrait ? distance * options.portraitScale : distance),
    azimuth: 0.75,
    elevation: entry.aircraft ? 0.32 : 0.2,
    minDistance: length * 0.22,
    maxDistance: length * 5,
  });
}

function open(index) {
  const entry = entries[index];
  if (state.mode !== MODE.guide) {
    wasPlaying = state.playing;
    options.setPlaying(false);
  }
  setMode(MODE.guide);
  if (exhibit) stages.studio.remove(exhibit);
  exhibit = createExhibit(entry);
  stages.studio.add(exhibit);
  frameExhibit(entry);
  isSpinning = !reduceMotion;
  element('in').textContent = entry.name;
  element('is').textContent = entry.spec;
  element('id').textContent = entry.about;
  element('if').textContent = entry.fate;
  element('info').hidden = false;
  element('drawer').hidden = true;
  markCurrent('#list button', index);
  current = index;
  element('end').hidden = true;
}

export function closeGuide() {
  setMode(MODE.show);
  element('info').hidden = true;
  element('drawer').hidden = true;
  if (wasPlaying) options.setPlaying(true);
}

/**
 * entries: {ship か aircraft, name, nation, spec, about, fate}
 * options: {first: 最初に開く番号, portraitScale: 縦長の画面で離れる倍率, setPlaying}
 */
export function initShipGuide(guideEntries, { first = 0, portraitScale = 1.75, setPlaying }) {
  entries = guideEntries;
  options = { portraitScale, setPlaying };
  const move = (step) => open((current + step + entries.length) % entries.length);
  element('list').innerHTML = entries
    .map(({ name, nation }, i) => `<button id="sp-${i}" data-i="${i}"><b>${name}</b><span>${nation}</span></button>`)
    .join('');
  element('list').onclick = (event) => {
    const button = event.target.closest('button');
    if (button) open(+button.dataset.i);
  };
  element('iprev').onclick = () => move(-1);
  element('inext').onclick = () => move(1);
  element('ilist').onclick = () => (element('drawer').hidden = !element('drawer').hidden);
  element('iclose').onclick = closeGuide;
  element('zu').onclick = () => (state.mode === MODE.guide ? closeGuide() : open(first));
  canvas.addEventListener('pointerdown', () => (isSpinning = false));
}
