/* 雲のあいだから現れた2機と、瑞鳳の被弾 */
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, bombShip } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addDeckWound, addSkyClouds } from '../attack-parts.js';
import { addSailingShip, DECK_HEIGHTS } from '../ships.js';

const HIT_AT = 126;

export function buildZuiho() {
  const stage = stages.zuiho;
  const period = [118, 137];
  const zuiho = addSailingShip(stage, 'ZHB', 'shoho', straightPath(-160, -80, 25, 380), period, {
    name: '軽空母 瑞鳳',
    fate: '後部被弾',
    fateAt: 127,
    poses: [
      [126, 0, 0, 0],
      [130, 0.8, 0.4, 0.3],
    ],
  });
  addSailingShip(stage, null, 'jpdd', straightPath(520, 480, 25, 380), period);
  addSailingShip(stage, null, 'jpdd', straightPath(-700, -520, 25, 380), period);
  addSailingShip(stage, 'SKB', 'shokaku0', straightPath(-900, 1500, 25, 380), period, { name: '空母 翔鶴' });

  [trackedFlights.strong] = bombShip(
    stage,
    'sbd',
    zuiho,
    [
      [HIT_AT, -66, 0],
      [126.9, -76, 3],
    ],
    { height: DECK_HEIGHTS.shoho + 1, from: 215, altitude: 1900, strength: 1.5 },
  );
  addDeckWound(zuiho, -68, [30, 16], HIT_AT + 0.2);
  burnShip(zuiho, { t0: HIT_AT, t1: 137, at: [-66, 0, 15], smoke: 1.3, fire: 1.3, count: 260 });
  burnShip(zuiho, { t0: 126.9, t1: 137, at: [-82, 2, 13], smoke: 0.8, fire: 0.9 });
  addAntiAirGuns(stage, [[zuiho, 124.6, 128.6, 26]]);
  addSkyClouds(stage, [1800, 3000], { count: 120 });
}
