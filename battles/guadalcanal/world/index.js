/* ソロモン諸島の世界：立体の海図、鉄底海峡とガダルカナル島北岸の地形、海と空 */
import { stages } from '../../../shared/show/stage.js';
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { loadImages } from '../../../shared/world/images.js';
import { images } from '../images.js';
import { createCoastlines } from './coast.js';
import { createSolomonSea } from './sea.js';

/** 月のない夜。艦の形がかろうじて見える程度に抑え、探照灯と砲火を際立たせる */
const DARK_NIGHT = { sunIntensity: 1.9, skyLight: 1.35, smokeSunlight: [0.12, 0.14, 0.2], foam: 0.38 };

export async function createWorld(renderer, onProgress) {
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart', 'sound', 'lunga'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 2403.149 }));
  return {
    images: loaded,
    ...createCampaignSetting({
      renderer,
      sea: createSolomonSea(),
      chartTiles: tiles,
      coasts: createCoastlines(tiles),
      moods: ['day', 'morning', 'lateAfternoon', 'dawn', 'dusk', 'night', 'moonlight'],
      moodOverrides: { moonlight: DARK_NIGHT },
    }),
  };
}
