/* ミッドウェーの世界：2枚の海図、環礁の地形、海と空 */
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { loadImages } from '../../../shared/world/images.js';
import { stages } from '../../../shared/show/stage.js';
import { images } from '../images.js';
import { createIsland } from './coast.js';
import { createMidwaySea } from './sea.js';

export async function createWorld(renderer, onProgress) {
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart', 'midwayChart', 'island'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 2600 }));
  stages.midwayChart.add(createChart(tiles.midwayChart, { peak: 0, beach: 90, segments: 300 }));
  return {
    images: loaded,
    ...createCampaignSetting({
      renderer,
      sea: createMidwaySea(),
      chartTiles: tiles,
      coasts: createIsland(tiles),
      moods: ['day', 'morning', 'dawn', 'hangar', 'lateAfternoon', 'dusk', 'night', 'moonlight'],
    }),
  };
}
