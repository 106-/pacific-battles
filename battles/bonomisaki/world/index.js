/* 坊ノ岬沖の世界：立体の海図、徳山湾と佐世保湾の地形、海と空 */
import { stages } from '../../../shared/show/stage.js';
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { loadImages } from '../../../shared/world/images.js';
import { images } from '../images.js';
import { createCoastlines } from './coast.js';
import { createHomeSea } from './sea.js';

/** 夜。艦の形が分かる明るさにする */
const BRIGHT_NIGHT = { sunIntensity: 3.4, skyLight: 2, foam: 0.5 };

export async function createWorld(renderer, onProgress) {
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart', 'tokuyama', 'sasebo'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 1618.905 }));
  return {
    images: loaded,
    ...createCampaignSetting({
      renderer,
      sea: createHomeSea(),
      chartTiles: tiles,
      coasts: createCoastlines(tiles),
      moods: ['day', 'morning', 'lateAfternoon', 'overcast', 'haze', 'dawn', 'dusk', 'moonlight', 'deepSea'],
      moodOverrides: { moonlight: BRIGHT_NIGHT },
    }),
  };
}
