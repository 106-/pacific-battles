/* ミッドウェー海戦の艦の大きさと、編隊・発艦の組み立て */
import { addFlight } from '../../shared/show/aircraft.js';
import { addBlast } from '../../shared/show/attacks.js';
import { createSailingShips, offsetFrom, poseAt, sideDefaults, straightPath } from '../../shared/show/ships.js';
import { addSplash } from '../../shared/world/effects/smoke-and-water.js';

export const american = sideDefaults('us', 52);
export const japanese = sideDefaults('jp', 48);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  akagi: [260, 31.3],
  kaga: [247, 32.5],
  soryu: [227, 21.3],
  hiryu: [227, 22.3],
  yamato: [263, 38.9],
  kongo: [222, 31],
  tone: [202, 19.4],
  mikuma: [200, 20.2],
  myoko: [204, 19.5],
  nagara: [162, 14.2],
  jpdd: [118, 10.8],
  yorktown: [247, 25.4],
  neworleans: [179, 18.8],
  destroyer: [104, 10.9],
  destroyer1: [104, 10.9],
  submarine: [95, 8.2],
  jpcargo: [128, 17.5],
};

/** 飛行甲板の高さ */
const DECK_HEIGHTS = { akagi: 21, kaga: 21.4, soryu: 18, hiryu: 18.4, yorktown: 17.4 };

export const addSailingShip = createSailingShips(SHIP_SIZES);

/** 護衛の艦をまとめて置く。escorts は [形, 東, 北, 針路, 進む距離, 名前, id] の並び */
export function addEscorts(pathTime, stage, escorts) {
  for (const [model, x, y, heading, distance, name = null, id = null] of escorts) {
    const nationality = /^jp|nagara|kongo|tone|myoko/.test(model) ? japanese : american;
    const isDestroyer = /^(jpdd|destroyer)/.test(model);
    const options = nationality({ name, labelHeight: isDestroyer ? 28 : 46 });
    addSailingShip(stage, id, model, straightPath(x, y, heading, distance), pathTime, options);
  }
}

/** 発艦：甲板後部から滑走し、艦首を離れて上昇する。drift は離れていく横方向の距離（右舷が正） */
export function takeOff(carrier, model, type, time, { drift }) {
  const deck = DECK_HEIGHTS[model] + 2.3;
  const [length] = SHIP_SIZES[model];
  const at = (seconds, lengths, starboard, height) =>
    offsetFrom(poseAt(carrier, time + seconds), length * lengths, starboard, height);
  addFlight(
    carrier.stage,
    type,
    [
      at(0, -0.2, 0, deck),
      at(1.4, 0.16, 0, deck),
      at(2.4, 0.5, 0, deck + 0.6),
      at(4, 1.15, drift * 0.3, deck + 20),
      at(6, 2.3, drift, deck + 90),
      at(9, 4.6, drift * 3, deck + 260),
    ],
    time,
    time + 9.6,
    { scale: 1.35, ease: 1.55, bank: 1 },
  );
}

/** 水平爆撃の至近弾。水柱と、光らない爆発音 */
export function addBombSplash(stage, position, time, height) {
  addSplash(stage, position, time, height, 1.15);
  addBlast(stage, position, time, 0.8, true);
}
