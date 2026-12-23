/* 沿岸の地形：上陸海岸、スリガオ海峡、シブヤン海 */
import { pick } from '../../../shared/math.js';
import { createCoasts } from '../../../shared/world/campaign-world.js';
import { scatter, treeGeometry } from '../../../shared/world/scatter.js';
import { trees } from '../trees.js';

/** 画像の1辺の長さ、海岸までの距離の倍率、高さの最大値（メートル） */
const SCALES = {
  beach: { size: 36000, shoreScale: 8.7890625, peak: 1239.1849390268326 },
  surigao: { size: 24000, shoreScale: 5.859375, peak: 664.3837164922015 },
  sibuyan: { size: 37500, shoreScale: 9.1552734375, peak: 683.6412875178339 },
};
const TREE_COLORS = ['#2c4425', '#36502c', '#263b20', '#425c31'];

let coasts;
/** name を省くと、いま映している地形を見る */
export const shoreDistance = (x, y, name) => coasts.shoreDistance(x, y, name);
export const groundHeight = (x, y, name) => coasts.groundHeight(x, y, name);

export function createLeyteCoasts(tiles) {
  coasts = createCoasts(tiles, SCALES, {
    beach: { castShadow: true },
    surigao: { segments: 260 },
    sibuyan: { segments: 260 },
  });
  const items = trees.map(([x, y, size], i) => ({
    x,
    y,
    length: 11 * size,
    width: 10 * size,
    height: 8 * size,
    angle: i,
    base: groundHeight(x, y, 'beach') + 4,
  }));
  scatter(coasts.groups.beach, treeGeometry(), items, (_, i) => pick(TREE_COLORS, i));
  return coasts;
}
