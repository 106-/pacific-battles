/* マリアナ沖海戦の艦の大きさと、甲板の飛行機・発艦・着艦の組み立て */
import { ModelBuilder } from '../../shared/models/geometry.js';
import { aircraftModels } from '../../shared/models/index.js';
import { addFlight } from '../../shared/show/aircraft.js';
import {
  createSailingShips,
  offsetFrom,
  poseAt,
  positionOn,
  sideDefaults,
  straightPath,
} from '../../shared/show/ships.js';
import { onStageFrame } from '../../shared/show/stage.js';
import { shipMaterial } from '../../shared/world/materials.js';

export const american = sideDefaults('us', 48);
export const japanese = sideDefaults('jp', 46);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  taiho: [260, 27.4],
  shokaku: [257, 26],
  hiyo: [219, 26.7],
  shoho: [205, 18.2],
  yamato: [263, 38.9],
  nagato: [225, 34.6],
  kongo: [222, 31],
  atago: [204, 20.7],
  myoko: [204, 19.5],
  mogami: [201, 20.2],
  nagara: [162, 14.2],
  jpdd: [118, 10.8],
  essex: [260, 28],
  cvl: [190, 21.8],
  sodak: [207, 33],
  neworleans: [179, 18.8],
  brooklyn: [185, 18.9],
  fletcher: [115, 12],
  tn44: [190, 34.7],
  wv44: [190, 34.7],
  submarine: [95, 8.2],
  lst: [100, 15.2],
  cargo: [150, 21],
  jpcargo: [150, 20],
};

/** 飛行甲板の高さ */
export const DECK_HEIGHTS = { taiho: 13.6, shokaku: 19.4, hiyo: 17.6, shoho: 15.4, essex: 17.4, cvl: 15.6 };

export const addSailingShip = createSailingShips(SHIP_SIZES);

/** 末尾の数字を除いた艦型。shokaku0 → shokaku */
const classOf = (ship) => ship.sizeOf || ship.model.replace(/0$/, '');

/** 護衛の艦をまとめて置く。escorts は [形, 東, 北, 名前, id] の並びで、どれも heading の向きに distance 進む */
export function addEscorts(stage, pathTime, heading, distance, escorts) {
  return escorts.map(([model, x, y, name = null, id = null]) => {
    const isJapanese = /^jp|nagara|kongo|yamato|nagato|atago|myoko|mogami|shoho/.test(model);
    const labelHeight = /^(jpdd|fletcher)$/.test(model) ? 28 : 44;
    const options = (isJapanese ? japanese : american)({ name, labelHeight });
    return addSailingShip(stage, id, model, straightPath(x, y, heading, distance), pathTime, options);
  });
}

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

/** 海面に出た潜望鏡 */
export function addPeriscope(stage, position, t0, t1) {
  const shape = new ModelBuilder();
  shape.tube([0, -3, 0], [0, 3.4, 0], 0.22, '#20262a', 7);
  shape.box(0, 3.4, 0, 0.6, 0.6, 0.45, '#20262a');
  const periscope = new THREE.Mesh(shape.build().solid, shipMaterial);
  periscope.position.copy(position);
  stage.add(periscope);
  onStageFrame(stage, (time) => (periscope.visible = time >= t0 && time < t1));
}
