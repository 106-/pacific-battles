/* マリアナ沖の世界：立体の海図、サイパン島、海と空 */
import { stages } from '../../../shared/show/stage.js';
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { loadImages } from '../../../shared/world/images.js';
import { images } from '../images.js';
import { createSaipan } from './coast.js';
import { createMarianaSea } from './sea.js';

/** 新月に近い夜。艦と機の形がかろうじて見える程度に抑える */
const DARK_NIGHT = { sunIntensity: 0.9, skyLight: 0.5, smokeSunlight: [0.1, 0.12, 0.18], foam: 0.3 };

export async function createWorld(renderer, onProgress) {
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart', 'saipan'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 3189 }));
  return {
    images: loaded,
    ...createCampaignSetting({
      renderer,
      sea: createMarianaSea(),
      chartTiles: tiles,
      coasts: createSaipan(tiles),
      moods: ['day', 'morning', 'lateAfternoon', 'dawn', 'dusk', 'night', 'moonlight', 'overcast'],
      moodOverrides: { moonlight: DARK_NIGHT },
    }),
  };
}
