/* 珊瑚海海戦の定義。項目の意味は shared/player/player.js を参照 */
import { campaignLabelRules } from '../../shared/player/campaign-labels.js';
import { pingPong } from '../../shared/show/story.js';
import { images } from './images.js';
import { addDistanceLabels, places } from './labels.js';
import { createMap } from './map.js';
import { buildScenes } from './scenes/index.js';
import { shipGuide } from './ship-guide.js';
import { shots } from './shots.js';
import { stages } from './stages.js';
import { story } from './story.js';
import { createWorld } from './world/index.js';

export const battle = {
  story,
  stages,
  shots,
  images,
  createWorld,
  buildScenes,

  aircraft: {
    types: ['kateT', 'kateN', 'val', 'valN', 'zero', 'sbd', 'sbdN', 'tbd', 'tbdN', 'f4f', 'betty'],
    afterDrop: (type) => type.replace('T', '') + 'N',
    multiEngine: ['betty'],
  },

  labelRules: campaignLabelRules,
  places,
  addExtraLabels: addDistanceLabels,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 216.6, to: 220.92, period: 36 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [254, 0.5],
    [260.6, 0.8],
    [268.4, 0.6],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [35, 53],
    [88, 102],
    [109, 131.5],
    [138.5, 148],
    [161.8, 166],
    [190, 209],
    [221, 239],
  ],
};
