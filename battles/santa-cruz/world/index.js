/* 南太平洋の世界：立体の海図と、海と空。戦いの場面はすべて外洋なので、沿岸の地形はない */
import { stages } from '../../../shared/show/stage.js';
import { createCampaignSetting, createChart, prepareTiles } from '../../../shared/world/campaign-world.js';
import { loadImages } from '../../../shared/world/images.js';
import { createCampaignSea } from '../../../shared/world/sea.js';
import { images } from '../images.js';

/** 満月の2日後。月明かりで艦の形が見える */
const BRIGHT_NIGHT = { sunIntensity: 4, skyLight: 2.5, foam: 0.5 };

export async function createWorld(renderer, onProgress) {
  const loaded = await loadImages(images, onProgress);
  const tiles = prepareTiles(loaded, ['chart'], renderer);
  stages.chart.add(createChart(tiles.chart, { peak: 1941.466 }));
  return {
    images: loaded,
    ...createCampaignSetting({
      renderer,
      sea: createCampaignSea({ uniforms: {}, header: '', color: 'wc = deep * (.75 + .5 * n0);' }),
      chartTiles: tiles,
      moods: ['day', 'morning', 'lateAfternoon', 'overcast', 'dawn', 'dusk', 'night', 'moonlight'],
      moodOverrides: { moonlight: BRIGHT_NIGHT },
    }),
  };
}
