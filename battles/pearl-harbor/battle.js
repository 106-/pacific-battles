/* 真珠湾攻撃の定義。項目の意味は shared/player/player.js を参照 */
import { images } from './images.js';
import { labelRules, places } from './labels.js';
import { createMap } from './map.js';
import { buildScenes } from './scenes/index.js';
import { shipGuide } from './ship-guide.js';
import { updateShip } from './ships.js';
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
  updateShip,

  /** 米軍機の国籍標識（shared/models/aircraft-parts.js） */
  insignia: 'roundel',
  aircraft: {
    types: ['kateT', 'kateB', 'kateN', 'val', 'zero'],
    max: 110,
    maxBank: 0.8,
    afterDrop: () => 'kateT',
  },

  labelRules,
  places,
  createMap,
  shipGuide,
  guideOptions: { first: 3, portraitScale: 2.5 / 1.45 },
  /** 停泊中の艦隊をゆっくり眺める */
  previewTime: (seconds) => 67 + (seconds % 14) * 0.42,

  fadeIn: false,
  wideNear: 600,
  freeCamera: { floor: 3, wideFloor: 3, wideDistance: 90000, wideStart: 9000, guidePan: 40 },
  shake: { max: 5, amount: 0.0011 },
  blastLight: { max: 14, power: 5e3 },

  /** 画面の閃光 [時刻, 強さ] */
  flashes: [
    [172.4, 1.5],
    [240, 1],
  ],
  /** 砲声を鳴らす区間 [始, 終, 間隔のばらつき（秒）] */
  gunfire: [
    [132, 200, 0.5],
    [206, 249, 0.22],
  ],
};
