/* マリアナ沖海戦の定義。項目の意味は shared/player/player.js を参照 */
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
    types: ['zero52', 'zero52N', 'zeroB', 'judy', 'jillT', 'jillN', 'f6f', 'sb2c', 'sb2cN', 'tbf', 'tbfN', 'b29'],
    afterDrop: (type) => ({ jillT: 'jillN', zeroB: 'zero52N', sb2c: 'sb2cN', tbf: 'tbfN' })[type] || type,
    multiEngine: ['b29'],
  },

  labelRules: campaignLabelRules,
  places,
  addExtraLabels: addNotes,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 66.4, to: 76, period: 44 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [207.2, 0.3],
    [284, 0.8],
    [368.8, 0.6],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [33, 55],
    [193, 212],
    [212, 222],
    [222.6, 234],
    [342, 365],
  ],
};
