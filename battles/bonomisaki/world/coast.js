/* 徳山湾と佐世保湾の地形 */
import { createCoasts } from '../../../shared/world/campaign-world.js';

/** 画像の1辺の長さ、海岸までの距離の倍率、高さの最大値（メートル） */
const SCALES = {
  tokuyama: { size: 34000, shoreScale: 8.30078125, peak: 684.86 },
  sasebo: { size: 34000, shoreScale: 8.30078125, peak: 759.273 },
};

let coasts;
/** name を省くと、いま映している地形を見る */
export const shoreDistance = (x, y, name) => coasts.shoreDistance(x, y, name);

export function createCoastlines(tiles) {
  coasts = createCoasts(tiles, SCALES, {
    tokuyama: { segments: 420, castShadow: true },
    sasebo: { segments: 420, castShadow: true },
  });
  return coasts;
}
