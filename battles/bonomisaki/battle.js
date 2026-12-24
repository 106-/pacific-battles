/* 坊ノ岬沖海戦の定義。項目の意味は shared/player/player.js を参照 */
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
    types: ['zero52N', 'f6f', 'f4u', 'sb2c', 'sb2cN', 'tbf', 'tbfN'],
    afterDrop: (type) => ({ sb2c: 'sb2cN', tbf: 'tbfN' })[type] || type,
  },

  labelRules: campaignLabelRules,
  places,
  addExtraLabels: addNotes,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 95.6, to: 101.2, period: 40 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [189.6, 0.3],
    [225.4, 0.4],
    [325.4, 0.9],
    [363.6, 0.4],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [155, 223],
    [223.4, 264],
    [264.5, 281],
    [289, 310],
  ],
};
