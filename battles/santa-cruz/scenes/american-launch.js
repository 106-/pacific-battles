/* 米軍の攻撃隊の発艦 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { stages } from '../../../shared/show/stage.js';
import { addSkyClouds } from '../attack-parts.js';
import { addFleet, deckRows, HORNET_FORCE, parkPlanes, takeOff } from '../ships.js';

export function buildAmericanLaunch() {
  const stage = stages.usLaunch;
  const { HO: hornet } = addFleet(stage, '2', HORNET_FORCE, { heading: 30, distance: 200, period: [147, 157] });
  const starts = [148.4, 150, 151.6, 153.2];
  starts.forEach((time, i) => takeOff(hornet, i < 2 ? 'sbd' : 'tbf42', time, { drift: i % 2 ? 70 : -80 }));
  parkPlanes(hornet, 'sbd', deckRows(4, -24), starts.slice(0, 2));
  parkPlanes(hornet, 'tbf42', deckRows(8, -50), starts.slice(2));
  addFlight(
    stage,
    'sbd',
    [pos(2400, -900, 420), pos(700, 100, 460), pos(-900, 900, 520), pos(-2800, 1900, 640)],
    146,
    158,
    { scale: 2, formation: vFormation(8, 42, 3) },
  );
  addSkyClouds(stage, [-1800, 4600]);
}
