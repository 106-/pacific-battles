/* 珊瑚海の世界：立体の海図、ツラギの地形、海と空 */
import { splashStyle } from '../../../shared/world/effects/smoke-and-water.js';
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { stages } from '../../../shared/show/stage.js';
import { images } from '../images.js';
import { loadImages } from '../../../shared/world/images.js';
import { createCoralSea } from './sea.js';
import { createTulagi } from './tulagi.js';

export async function createWorld(renderer, onProgress) {
  splashStyle.spray = ['#b4c0c3', '#9babaf'];
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart', 'tulagi', 'florida'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 3300 }));
  const { group, shoreDistance } = createTulagi(tiles);
  stages.tulagi.add(group);
  return {
    images: loaded,
    shoreDistance,
    ...createCampaignSetting({
      renderer,
      sea: createCoralSea(tiles),
      chartTiles: tiles,
      moods: ['day', 'overcast', 'dusk', 'night'],
      moodOverrides: { dusk: { rigging: 1 }, night: { rigging: 1 } },
    }),
  };
}
