/* 全速で東へ走る隼鷹の発艦 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { stages } from '../../../shared/show/stage.js';
import { addSkyClouds } from '../attack-parts.js';
import { addFleet, deckRows, parkPlanes, takeOff } from '../ships.js';

const MEMBERS = {
  JY: ['hiyo', 0, 0, '空母 隼鷹'],
  J1: ['jpdd', 820, 420, '駆逐艦 早潮'],
  J2: ['jpdd', -760, -460, '駆逐艦 黒潮'],
};

export function buildJunyo() {
  const stage = stages.junyo;
  const { JY: junyo } = addFleet(stage, '1', MEMBERS, { heading: 350, distance: 460, period: [360, 380] });
  const starts = [364, 365.8, 367.6, 369.4, 371.2, 373];
  starts.forEach((time, i) => takeOff(junyo, i < 2 ? 'zero' : 'val', time, { drift: i % 2 ? 70 : -80 }));
  parkPlanes(junyo, 'zero', deckRows(2, -14), starts.slice(0, 2));
  parkPlanes(junyo, 'val', deckRows(8, -28), starts.slice(2));
  trackedFlights.shiga = addFlight(
    stage,
    'val',
    [pos(-2800, 700, 430), pos(-900, 380, 480), pos(1100, -60, 540), pos(3400, -700, 680)],
    364,
    386,
    { scale: 2, formation: vFormation(11, 42, 3) },
  );
  addFlight(
    stage,
    'zero',
    [pos(-2700, 1000, 640), pos(-800, 700, 680), pos(1200, 260, 730), pos(3500, -400, 820)],
    364.4,
    386.4,
    { scale: 2, formation: vFormation(8, 46, 3) },
  );
  addSkyClouds(stage, [2800, 4400]);
}
