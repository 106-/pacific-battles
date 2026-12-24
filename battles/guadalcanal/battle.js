/* 第三次ソロモン海戦の定義。項目の意味は shared/player/player.js を参照 */
import { campaignLabelRules } from '../../shared/player/campaign-labels.js';
import { pingPong } from '../../shared/show/story.js';
import { images } from './images.js';
import { addNotes, places } from './labels.js';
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
    types: ['betty', 'zero', 'f4f', 'sbd', 'sbdN', 'tbf42', 'tbf42N', 'b17'],
    afterDrop: (type) => ({ sbd: 'sbdN', tbf42: 'tbf42N' })[type] || type,
    multiEngine: ['betty', 'b17'],
  },

  labelRules: campaignLabelRules,
  places,
  addExtraLabels: addNotes,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 399.6, to: 410.6, period: 44 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [50.4, 0.4],
    [128.4, 0.3],
    [191.1, 0.8],
    [266.2, 0.9],
    [355.4, 0.4],
    [436.3, 0.6],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [36, 55],
    [117, 143.8],
    [144, 186.9],
    [187, 217],
    [242, 250],
    [274.5, 283],
    [288, 306],
    [331, 365],
    [378, 416],
  ],
};
