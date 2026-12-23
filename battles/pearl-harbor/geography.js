/* 真珠湾の座標。[東, 北] で単位はメートル */

/**
 * フォード島の長軸に合わせた座標から変換する。along=長軸（北東が正）, across=直交する向き（北西が正）
 * 高さを渡すと [東, 北, 高さ] を返す
 */
export const fromFordIsland = (along, across, ...height) => [
  0.742 * along - 0.67 * across,
  0.67 * along + 0.742 * across,
  ...height,
];
/** フォード島の長軸の向き（ラジアン） */
export const FORD_ISLAND_ANGLE = Math.atan2(0.67, 0.742);

/** 第1乾ドックの入口から奥へ inward、右へ side */
export const inDryDock = (inward, side) => [-15 + 0.36 * inward + 0.933 * side, -1258 - 0.933 * inward + 0.36 * side];
export const DRY_DOCK_HEADING = -68.9;
/** 浮きドックの中心 */
export const FLOATING_DOCK = [-345, -1439];

/** 1010ドックの西端から岸に沿って along、沖へ outward */
export const alongTenTenDock = (along, outward) => [
  150 + 0.938 * along - 0.346 * outward,
  -1130 + 0.346 * along + 0.938 * outward,
];

const PIER_HEADS = [
  [590, -1000],
  [775, -1000],
  [955, -1010],
];
/** 工廠の桟橋（0〜2）の先端から奥へ inward、右へ side */
export const alongPier = (pier, inward, side) => {
  const [x, y] = PIER_HEADS[pier];
  return [x + 0.18 * inward + 0.984 * side, y - 0.984 * inward + 0.18 * side];
};
