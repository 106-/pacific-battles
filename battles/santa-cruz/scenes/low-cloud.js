/* 低い雲から飛び出した隼鷹の攻撃隊 */
import { pos } from '../../../shared/math.js';
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, bombShip, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addDeckWound } from '../attack-parts.js';
import { addFleet, ENTERPRISE_FORCE } from '../ships.js';

const CLOUD_HEIGHT = 820;

export function buildLowCloud() {
  const stage = stages.lowCloud;
  const fleet = addFleet(stage, '3', ENTERPRISE_FORCE, {
    at: [-100, 0],
    heading: 330,
    distance: 420,
    period: [373, 400],
    options: {
      SD: { fate: '第一砲塔に被弾', fateAt: 388.6 },
      SJ: { fate: '艦尾に被弾', fateAt: 394, poses: poses([392.6, 0, 0, 0], [396, 0.6, 0.5, 0.4]) },
    },
  });
  const { EN: enterprise, SD: southDakota, SJ: sanJuan } = fleet;
  addDeckWound(enterprise, 97, [13, 10], 0, 21);
  addDeckWound(enterprise, 62, [12, 11], 0, 22);
  burnShip(enterprise, { t0: 370, t1: 400, at: [62, -3, 17], smoke: 0.45, fire: 0 });

  const dive = (ship, bombs, options) =>
    bombShip(stage, 'val', ship, bombs, { altitude: CLOUD_HEIGHT + 40, from: 60, ...options });
  [trackedFlights.junyoBomber] = dive(enterprise, [
    [382.6, 60, 44, 1],
    [383.8, -40, -58, 1],
    [385, 130, -60, 1],
  ]);
  [trackedFlights.sodakBomber] = dive(southDakota, [[387.6, 52, 0]], { height: 13, strength: 1.3 });
  dive(southDakota, [[386.4, -70, 56, 1]]);
  [trackedFlights.sanJuanBomber] = dive(sanJuan, [[392.6, -66, 0]], { height: 7, strength: 0.6 });
  dive(sanJuan, [[391.2, 40, -44, 1]]);
  // サンファンでは、爆弾が艦尾を突き抜けて海の中で爆発した
  addSplash(stage, positionOn(sanJuan, 393, -72, 2), 393, 78, 1.3);
  burnShip(southDakota, { t0: 387.6, t1: 400, at: [52, 0, 13], smoke: 0.6, fire: 0.5 });
  burnShip(sanJuan, { t0: 393, t1: 400, at: [-66, 0, 7], smoke: 0.6, fire: 0.5 });

  [
    [381.4, -700, 500],
    [386, 700, -500],
    [390.4, -500, -700],
    [394.6, 800, 500],
  ].forEach(([time, x, y]) =>
    shootDown(
      stage,
      'val',
      [pos(x - 1500, y + 700, CLOUD_HEIGHT), pos(x - 850, y + 380, 560), pos(x - 320, y + 140, 260), pos(x, y, 0)],
      time - 6.4,
      time,
      { burnFrom: 0.4 },
    ),
  );
  addAntiAirGuns(stage, [
    [enterprise, 378, 389, 80],
    [southDakota, 378, 395, 90],
    [sanJuan, 379, 395, 60],
    ...['PO', 'U1', 'U2', 'U3', 'U4'].map((key) => [fleet[key], 378.6, 394, 30]),
  ]);
  addFlak(stage, [0, 0, 480], { t0: 376, t1: 394, count: 330, area: [1800, 260, 1600] });
  addClouds(stage, [0, 400, CLOUD_HEIGHT + 160], {
    area: [7000, 110, 6400],
    count: 170,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.6,
    colA: '#96a1a6',
    colB: '#96a1a6',
  });
}
