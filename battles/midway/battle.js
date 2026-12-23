/* ミッドウェー海戦の定義。項目の意味は shared/player/player.js を参照 */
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

  /** 米軍機の国籍標識（shared/models/aircraft-parts.js） */
  insignia: 'plain',
  aircraft: {
    types: [
      'kateT',
      'kateN',
      'kateB',
      'val',
      'valN',
      'zero',
      'sbd',
      'sbdN',
      'tbd',
      'tbdN',
      'f4f',
      'tbf42',
      'tbf42N',
      'b17',
      'b26',
      'pby',
    ],
    afterDrop: (type) => type.replace(/[TBN]$/, '') + 'N',
    multiEngine: ['b17', 'b26', 'pby'],
  },

  labelRules: campaignLabelRules,
  places,
  createMap,
  shipGuide,
  previewTime: pingPong({ from: 44.8, to: 50.74, period: 44 }),

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [199.2, 0.4],
    [205, 0.45],
    [212.2, 0.4],
    [216.8, 0.4],
    [285.6, 0.55],
    [362.6, 0.3],
  ],
  /** 砲声を鳴らす区間 */
  gunfire: [
    [72, 79],
    [79, 96],
    [120, 142],
    [158, 186],
    [192, 212],
    [235, 248],
    [253, 265],
    [278, 290],
    [338, 347],
  ],
};
