/* 駆逐艦・嵐を追う */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSailingShip, japanese } from '../ships.js';

export function buildArashi() {
  const stage = stages.arashi;

  addSailingShip(
    stage,
    'ARA',
    'jpdd',
    straightPath(-900, -500, 38, 900),
    [176, 192],
    japanese({ name: '駆逐艦 嵐', labelHeight: 28, trailWidth: 1.1 }),
  );

  trackedFlights.mcclusky = addFlight(
    stage,
    'sbd',
    [
      pos(-3600, -2900, 2500),
      pos(-2300, -1700, 2460),
      pos(-1000, -600, 2430),
      pos(500, 600, 2400),
      pos(1900, 1700, 2400),
    ],
    180,
    191,
    { scale: 2.1, formation: vFormation(17, 48, 3) },
  );

  addClouds(stage, [0, 0, 1300], { area: [9000, 150, 8000], count: 70, sizeFrom: 600, sizeTo: 1500, opacity: 0.75 });
}
