/* 南太平洋海戦の艦の大きさと、艦隊の並べ方 */
import { createSailingShips, frame, sideDefaults, straightPath } from '../../shared/show/ships.js';

export { frame };
export { DECK_HEIGHTS, deckRows, landOn, parkPlanes, takeOff } from '../../shared/show/carriers.js';

const american = sideDefaults('us', 46);
const japanese = sideDefaults('jp', 46);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  shokaku: [257, 26],
  shoho: [205, 18.2],
  hiyo: [219, 26.7],
  kongo: [222, 31],
  tone: [202, 19.4],
  mogami: [201, 20.2],
  atago: [204, 20.7],
  nagara: [162, 14.2],
  akizuki: [134, 11.6],
  jpdd: [118, 10.8],
  yorktown: [247, 25.4],
  sodak: [207, 33],
  neworleans: [179, 18.8],
  atlanta: [165, 16.2],
  ddus: [106, 10.9],
  ddus2: [106, 10.9],
};
/** 甲板に飛行機のない形は、もとの艦型の大きさを使う */
const BARE_DECKS = { shokaku0: 'shokaku', york0: 'yorktown' };
const LABEL_HEIGHTS = {
  shokaku: 50,
  yorktown: 60,
  hiyo: 50,
  shoho: 36,
  kongo: 56,
  sodak: 58,
  akizuki: 30,
  jpdd: 27,
  ddus: 27,
  ddus2: 27,
};
const JAPANESE_MODELS = /^(shokaku|shoho|hiyo|kongo|tone|mogami|atago|nagara|akizuki|jpdd)$/;

const sailShip = createSailingShips(SHIP_SIZES);

/** 航跡を引いて走る艦を置く。国と名札の高さは艦型から決める */
export function addSailingShip(stage, id, model, course, period, options = {}, trailEnd) {
  const sizeOf = BARE_DECKS[model] || model;
  const side = JAPANESE_MODELS.test(sizeOf) ? japanese : american;
  const settings = side({ sizeOf, labelHeight: LABEL_HEIGHTS[sizeOf] || 46, ...options });
  return sailShip(stage, id, model, course, period, settings, trailEnd);
}

/* 艦隊。{略号: [形, 前, 右, 名前]}。前と右は中心の艦から見た位置（メートル） */

/** 南雲中将の主力 */
export const MAIN_BODY = {
  SK: ['shokaku0', 0, 0, '空母 翔鶴'],
  ZK: ['shokaku0', -420, 1150, '空母 瑞鶴'],
  ZH: ['shoho', -520, -1050, '軽空母 瑞鳳'],
  KU: ['mogami', 950, 520, '重巡 熊野'],
  TE: ['akizuki', 1050, -420, '駆逐艦 照月'],
  J1: ['jpdd', 200, -1650],
  J2: ['jpdd', 260, 1850],
  J3: ['jpdd', -1150, 360],
  J4: ['jpdd', -1050, -560],
};

/** ホーネットを囲む第17任務部隊 */
export const HORNET_FORCE = {
  HO: ['york0', 0, 0, '空母 ホーネット'],
  NO: ['neworleans', -420, 760, '重巡 ノーザンプトン'],
  PE: ['neworleans', 480, -780, '重巡 ペンサコラ'],
  SG: ['atlanta', 780, 460, '防空巡 サンディエゴ'],
  JU: ['atlanta', -760, -520, '防空巡 ジュノー'],
  U1: ['ddus', 1150, -120],
  U2: ['ddus', 300, 1250],
  U3: ['ddus', -1150, 260],
  U4: ['ddus', -260, -1300],
};

/** エンタープライズを囲む第16任務部隊 */
export const ENTERPRISE_FORCE = {
  EN: ['york0', 0, 0, '空母 エンタープライズ'],
  SD: ['sodak', -620, 420, '戦艦 サウスダコタ'],
  PO: ['neworleans', 520, 780, '重巡 ポートランド'],
  SJ: ['atlanta', 480, -760, '防空巡 サンファン'],
  U1: ['ddus2', 1150, 60],
  U2: ['ddus', 60, 1300],
  U3: ['ddus2', -1150, -420],
  U4: ['ddus', -180, -1280],
};

/**
 * 艦隊をまとめて置き、{略号: 艦} を返す。艦の id は略号＋suffix
 * at, distance … 中心の艦の出発点と、heading の向きへ進む距離。course を渡すと、その航路にする
 * without … 置かない艦 / options … {略号: 艦の設定}
 */
export function addFleet(stage, suffix, members, settings) {
  const { at = [0, 0], heading, distance, course, period, without = [], options = {} } = settings;
  const points = course || straightPath(...at, heading, distance);
  const fleet = {};
  for (const [key, [model, forward, starboard, name = null]] of Object.entries(members)) {
    if (without.includes(key)) continue;
    const shifted = points.map((point) => frame(point, heading)(forward, starboard));
    fleet[key] = addSailingShip(stage, key + suffix, model, shifted, period, { name, ...options[key] });
  }
  return fleet;
}
