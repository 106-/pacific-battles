/* ミッドウェー環礁の地形 */
import { pick } from '../../../shared/math.js';
import { createCoasts } from '../../../shared/world/campaign-world.js';
import { scatter, treeGeometry } from '../../../shared/world/scatter.js';
import { trees } from '../trees.js';

/** 画像の1辺の長さ、海岸までの距離の倍率、高さの最大値（メートル） */
const SCALES = { island: { size: 16000, shoreScale: 4, peak: 5.823470115661621 } };
const TREE_COLORS = ['#4a5c37', '#56683e', '#3f5030', '#66744a'];

let coasts;
export const shoreDistance = (x, y) => coasts.shoreDistance(x, y);
export const groundHeight = (x, y) => coasts.groundHeight(x, y);

export function createIsland(tiles) {
  coasts = createCoasts(tiles, SCALES);
  const items = trees.map(([x, y, size], i) => ({
    x,
    y,
    length: 7 * size,
    width: 7 * size,
    height: 5 * size,
    angle: i,
    base: groundHeight(x, y) + 1.6 * size,
  }));
  scatter(coasts.groups.island, treeGeometry(), items, (_, i) => pick(TREE_COLORS, i));
  return coasts;
}
