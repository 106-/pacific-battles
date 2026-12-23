/* サイパン島の地形と木 */
import { createRandom, pick } from '../../../shared/math.js';
import { createCoasts } from '../../../shared/world/campaign-world.js';
import { scatter, treeGeometry } from '../../../shared/world/scatter.js';

/** 画像の1辺の長さ、海岸までの距離の倍率、高さの最大値（メートル） */
const SCALES = { saipan: { size: 27000, shoreScale: 6.591796875, peak: 453.584 } };
const TREE_COLORS = ['#2f4a27', '#3a552d', '#294322', '#48622f'];
const TREE_COUNT = 5200;

let coasts;
/** name を省くと、いま映している地形を見る */
export const shoreDistance = (x, y, name) => coasts.shoreDistance(x, y, name);
export const groundHeight = (x, y, name) => coasts.groundHeight(x, y, name);

export function createSaipan(tiles) {
  coasts = createCoasts(tiles, SCALES, { saipan: { segments: 420, castShadow: true } });
  scatter(coasts.groups.saipan, treeGeometry(), plantTrees(), (_, i) => pick(TREE_COLORS, i));
  return coasts;
}

/** 上陸海岸の側だけに、いくつかの林と、まばらな木を置く */
function plantTrees() {
  const random = createRandom(1944);
  const groves = Array.from({ length: 90 }, () => [-4500 + random() * 5000, -5600 + random() * 7600]);
  const items = [];
  for (let i = 0; items.length < TREE_COUNT && i < TREE_COUNT * 6; i++) {
    const [groveX, groveY] = groves[Math.floor(random() * groves.length)];
    const spread = random() < 0.75 ? 260 : 1100;
    const x = groveX + (random() + random() - 1) * spread;
    const y = groveY + (random() + random() - 1) * spread;
    if (shoreDistance(x, y, 'saipan') < 45) continue;
    const size = 0.7 + random() * 0.7;
    const base = groundHeight(x, y, 'saipan') + 3.6 * size;
    items.push({ x, y, length: 9 * size, width: 8 * size, height: 7 * size, angle: i, base });
  }
  return items;
}
