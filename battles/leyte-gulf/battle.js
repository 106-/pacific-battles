/* レイテ沖海戦の定義。項目の意味は shared/player/player.js を参照 */
import { campaignLabelRules } from '../../shared/player/campaign-labels.js';
import { pingPong } from '../../shared/show/story.js';
import { images } from './images.js';
import { createMap } from './map.js';
import { places } from './places.js';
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
    types: ['f6f', 'sb2c', 'sb2cN', 'tbf', 'tbfN', 'zero', 'zeroB', 'judy'],
    afterDrop: (type) => (type === 'judy' ? type : type.replace(/N$/, '') + 'N'),
  },

  labelRules: campaignLabelRules,
  places,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 106.6, to: 110.6, period: 40 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [99.4, 0.5],
    [104.95, 0.7],
    [184.7, 0.5],
    [188.8, 0.4],
    [303, 0.5],
    [316.9, 0.4],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [89, 95],
    [108, 133],
    [169, 176],
    [250, 268],
    [284, 294],
    [293, 300],
    [313, 330],
    [331, 345],
    [350, 360],
  ],
};
