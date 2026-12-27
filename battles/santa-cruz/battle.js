/* 南太平洋海戦の定義。項目の意味は shared/player/player.js を参照 */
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
    types: ['zero', 'val', 'valN', 'kateT', 'kateN', 'f4f', 'sbd', 'sbdN', 'tbf42', 'tbf42N', 'pby'],
    afterDrop: (type) => ({ kateT: 'kateN', val: 'valN', sbd: 'sbdN', tbf42: 'tbf42N' })[type] || type,
    multiEngine: ['pby'],
  },

  labelRules: campaignLabelRules,
  places,
  addExtraLabels: addNotes,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 37.2, to: 43, period: 40 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [203, 0.3],
    [255.6, 0.3],
    [345.4, 0.4],
    [467, 0.4],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [122, 127],
    [196, 224],
    [250, 258],
    [278, 283],
    [309, 321],
    [331, 351],
    [378, 394],
    [415, 421],
    [429, 434],
  ],
};
