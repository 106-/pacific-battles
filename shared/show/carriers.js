/* 空母の甲板に並べた飛行機と、発艦・着艦 */
import { aircraftModels } from '../models/index.js';
import { shipMaterial } from '../world/materials.js';
import { addFlight } from './aircraft.js';
import { offsetFrom, poseAt, positionOn } from './ships.js';
import { onStageFrame } from './stage.js';

/** 飛行甲板の高さ */
export const DECK_HEIGHTS = {
  taiho: 13.6,
  shokaku: 19.4,
  hiyo: 17.6,
  shoho: 15.4,
  essex: 17.4,
  cvl: 15.6,
  yorktown: 17.4,
};

/** 末尾の数字を除いた艦型。shokaku0 → shokaku */
const classOf = (ship) => ship.sizeOf || ship.model.replace(/0$/, '');

const PARKED_SCALE = 1.2;
const parkedGeometries = {};

/**
 * 甲板に飛行機を並べる。spots は艦から見た [前方, 右舷] の並びで、leaving の時刻が来るごとに先頭から1機ずつ減る
 */
export function parkPlanes(ship, type, spots, leaving = []) {
  parkedGeometries[type] ??= aircraftModels[type]();
  const planes = new THREE.InstancedMesh(parkedGeometries[type], shipMaterial, spots.length);
  planes.castShadow = true;
  const deck = DECK_HEIGHTS[classOf(ship)] + 1.72 * PARKED_SCALE;
  const matrix = new THREE.Matrix4();
  const place = (index, isGone) => {
    const [forward, starboard] = spots[index];
    const scale = isGone ? 0 : PARKED_SCALE;
    matrix
      .makeRotationZ(0.1)
      .scale(new THREE.Vector3(scale, scale, scale))
      .setPosition(forward, deck, starboard);
    planes.setMatrixAt(index, matrix);
  };
  spots.forEach((_, i) => place(i, false));
  ship.body.add(planes);
  if (!leaving.length) return;
  onStageFrame(ship.stage, (time) => {
    spots.forEach((_, i) => place(i, time >= (leaving[i] ?? Infinity)));
    planes.instanceMatrix.needsUpdate = true;
  });
}

/** 甲板の後部に2列で並べる位置。from は先頭の機の前後位置 */
export const deckRows = (count, from, spacing = 11, side = 5) =>
  Array.from({ length: count }, (_, i) => [from - Math.floor(i / 2) * spacing - (i % 2) * 5.4, i % 2 ? side : -side]);

/** 発艦：甲板から滑走し、艦首を離れて上昇する。drift は離れていく横方向の距離（右舷が正） */
export function takeOff(ship, type, time, { drift, start = -0.12 }) {
  const deck = DECK_HEIGHTS[classOf(ship)] + 2.3;
  const at = (seconds, lengths, starboard, height) =>
    offsetFrom(poseAt(ship, time + seconds), ship.length * lengths, starboard, height);
  return addFlight(
    ship.stage,
    type,
    [
      at(0, start, 0, deck),
      at(1.4, start + 0.32, 0, deck),
      at(2.4, 0.5, 0, deck + 0.6),
      at(4, 1.15, drift * 0.3, deck + 18),
      at(6, 2.3, drift, deck + 80),
      at(9, 4.6, drift * 3, deck + 240),
    ],
    time,
    time + 9.6,
    { scale: 1.35, ease: 1.55, bank: 1 },
  );
}

/** 着艦：左舷側の後方から回り込み、time に甲板後部へ降りて止まる */
export function landOn(ship, type, time, { from = 1900, side = -700, until = 3 } = {}) {
  const deck = DECK_HEIGHTS[classOf(ship)] + 2.2;
  const at = (seconds, forward, starboard, height) =>
    offsetFrom(poseAt(ship, time + seconds), forward, starboard, height);
  const flight = addFlight(
    ship.stage,
    type,
    [
      at(-9, -from, side, 210),
      at(-6, -from * 0.6, side * 0.55, 130),
      at(-3, -from * 0.27, side * 0.12, 62),
      at(-1, -ship.length * 0.62, 0, deck + 9),
      at(0, -ship.length * 0.36, 0, deck),
      at(1.4, -ship.length * 0.06, 0, deck),
    ],
    time - 9,
    time + 1.4,
    { scale: 1.35, bank: 1.2 },
  );
  if (until > 1.4)
    addFlight(ship.stage, type, restingPath(ship, time, until, deck), time + 1.4, time + until, { scale: 1.35 });
  return flight;
}

/** 甲板に止まった機が、艦と一緒に進む経路 */
const restingPath = (ship, time, until, deck) =>
  [1.4, (1.4 + until) / 2, until].map((seconds, i) =>
    positionOn(ship, time + seconds, -ship.length * 0.06 + i * 0.6, 0, deck),
  );
