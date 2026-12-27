/* 前衛の筑摩に集まった攻撃 */
import { addAntiAirGuns, addFlak, bombShip } from '../../../shared/show/attacks.js';
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addSkyClouds } from '../attack-parts.js';
import { addFleet } from '../ships.js';

const MEMBERS = {
  CK: ['tone', 0, 0, '重巡 筑摩'],
  TO: ['tone', 300, 1500, '重巡 利根'],
  J1: ['jpdd', -420, 620],
  J2: ['jpdd', 700, -500],
};

export function buildChikuma() {
  const stage = stages.chikuma;
  const { CK: chikuma, ...escorts } = addFleet(stage, '', MEMBERS, {
    at: [-150, 100],
    heading: 320,
    distance: 300,
    period: [272, 291],
    options: { CK: { fate: '大破', fateAt: 283, poses: poses([280.4, 0, 0, 0], [286, 3, 0.5, -0.3]) } },
  });
  // 1発目は艦橋、続いて中央部。至近弾が魚雷発射管のそばの舷側を裂いた
  const dives = bombShip(
    stage,
    'sbd',
    chikuma,
    [
      [279.2, 70, 42, 1],
      [280.4, 22, 2],
      [281.8, 12, -3],
      [283, -44, 30, 1],
      [284.4, -6, 3],
      [285.6, 110, -40, 1],
    ],
    { height: 24, from: 200, strength: 1.4 },
  );
  trackedFlights.chikumaBomber = dives[1];
  burnShip(chikuma, { t0: 280.4, t1: 291, at: [20, 0, 24], smoke: 1.2, fire: 1.3, count: 260 });
  burnShip(chikuma, { t0: 284.4, t1: 291, at: [-8, 3, 14], smoke: 1, fire: 1.1 });
  addSmoke(stage, positionOn(chikuma, 283, -44, 22, 4), 283, 285, 0.5, { heat: 0 });
  addAntiAirGuns(stage, [[chikuma, 276, 286, 60], ...Object.values(escorts).map((ship) => [ship, 276, 286, 22])]);
  addFlak(stage, [0, 0, 900], { t0: 275, t1: 285, count: 160, area: [1300, 380, 1200] });
  addSkyClouds(stage, [1500, -4600]);
}
