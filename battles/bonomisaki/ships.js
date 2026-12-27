/* 坊ノ岬沖海戦の艦の大きさと、第二艦隊の並べ方 */
import { createFormations, createSailingShips, frame, sideDefaults } from '../../shared/show/ships.js';

export { frame };

export const american = sideDefaults('us', 48);
export const japanese = sideDefaults('jp', 46);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  yamato: [263, 38.9],
  agano: [174.5, 15.2],
  akizuki: [134, 11.6],
  jpdd: [118, 10.8],
  essex: [260, 28],
  cvl: [190, 21.8],
  tn44: [190, 34.7],
  wv44: [190, 34.7],
  neworleans: [179, 18.8],
  brooklyn: [185, 18.9],
  fletcher: [115, 12],
  submarine: [95, 8.2],
  lcvp: [11, 3.2],
};
const LABEL_HEIGHTS = { yamato: 52, agano: 36, akizuki: 30, jpdd: 27, fletcher: 28, submarine: 18 };
const JAPANESE_MODELS = /^(yamato|agano|akizuki|jpdd)$/;

const sailShip = createSailingShips(SHIP_SIZES);

/** 国と名札の高さを艦型から決める */
export const shipOptions = (model, options) =>
  (JAPANESE_MODELS.test(model) ? japanese : american)({ labelHeight: LABEL_HEIGHTS[model] || 46, ...options });

/** 航跡を引いて走る艦を置く */
export const addSailingShip = (stage, id, model, course, period, options = {}, trailEnd) =>
  sailShip(stage, id, model, course, period, shipOptions(model, options), trailEnd);

export const addFormation = createFormations(addSailingShip);

/** 第二艦隊の10隻。{略号: [形, 名前]} */
export const SECOND_FLEET = {
  YM: ['yamato', '戦艦 大和'],
  YH: ['agano', '軽巡 矢矧'],
  IS: ['jpdd', '駆逐艦 磯風'],
  HM: ['jpdd', '駆逐艦 浜風'],
  YK: ['jpdd', '駆逐艦 雪風'],
  SZ: ['akizuki', '駆逐艦 涼月'],
  FT: ['akizuki', '駆逐艦 冬月'],
  HS: ['jpdd', '駆逐艦 初霜'],
  KS: ['jpdd', '駆逐艦 霞'],
  AS: ['jpdd', '駆逐艦 朝霜'],
};

/** 大和を囲む輪形陣。先頭の矢矧から時計回りに等しい間隔で並ぶ */
const RING = ['YH', 'AS', 'KS', 'FT', 'HS', 'YK', 'SZ', 'HM', 'IS'];

/** 輪形陣の中での [前, 右] の位置 */
export function ringOffset(key, radius) {
  const angle = (RING.indexOf(key) / RING.length) * Math.PI * 2;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}

/**
 * 輪形陣で走る艦隊を置き、{略号: 艦} を返す。id は略号＋suffix
 * course … 大和の航路 / heading … 輪を並べる向き / without … 置かない艦 / options … {略号: 艦の設定}
 */
export function addRing(stage, suffix, { course, heading, period, radius = 640, without = [], options = {} }) {
  const fleet = {};
  for (const [key, [model, name]] of Object.entries(SECOND_FLEET)) {
    if (without.includes(key)) continue;
    const [forward, starboard] = key === 'YM' ? [0, 0] : ringOffset(key, radius);
    const shifted = course.map((point) => frame(point, heading)(forward, starboard));
    fleet[key] = addSailingShip(stage, key + suffix, model, shifted, period, { name, ...options[key] });
  }
  return fleet;
}
