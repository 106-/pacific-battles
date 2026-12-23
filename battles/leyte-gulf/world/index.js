/* レイテ沖の世界：立体の海図、3つの沿岸の地形、海と空 */
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { loadImages } from '../../../shared/world/images.js';
import { stages } from '../../../shared/show/stage.js';
import { images } from '../images.js';
import { createLeyteCoasts } from './coast.js';
import { createLeyteSea } from './sea.js';

/** スリガオ海峡の夜戦が見える程度に抑えた月明かり */
const DIM_MOONLIGHT = { sunIntensity: 1.05, skyLight: 0.55, smokeSunlight: [0.12, 0.14, 0.2], foam: 0.34 };

export async function createWorld(renderer, onProgress) {
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart', 'beach', 'surigao', 'sibuyan'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 3300 }));
  return {
    images: loaded,
    ...createCampaignSetting({
      renderer,
      sea: createLeyteSea(),
      chartTiles: tiles,
      coasts: createLeyteCoasts(tiles),
      moods: ['day', 'night', 'dawn', 'dusk', 'moonlight', 'haze'],
      moodOverrides: { moonlight: DIM_MOONLIGHT },
    }),
  };
}
