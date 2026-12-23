/* 発艦 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, japanese, takeOff } from '../ships.js';

export function buildLaunch() {
  const stage = stages.launch;
  const period = [38, 72];
  const heading = -30;
  const addCarrier = (id, model, x, y, name) =>
    addSailingShip(stage, id, model, straightPath(x, y, heading, 620), period, japanese({ name, labelHeight: 54 }));
  const akagi = addCarrier('AK0', 'akagi', -100, -650, '旗艦 赤城');
  const kaga = addCarrier('KG0', 'kaga', -1050, -180, '加賀');
  const hiryu = addCarrier('HI0', 'hiryu', 620, 560, '飛龍');
  const soryu = addCarrier('SO0', 'soryu', -330, 1050, '蒼龍');

  addEscorts(period, stage, [
    ['nagara', 1300, -760, heading, 620, '軽巡 長良'],
    ['kongo', -420, -1560, heading, 620, '戦艦 榛名'],
    ['kongo', 620, 1750, heading, 620, '戦艦 霧島'],
    ['tone', -1500, 900, heading, 620, '重巡 利根'],
    ['tone', 1700, 300, heading, 620, '重巡 筑摩'],
    ['jpdd', 400, -1500, heading, 620],
    ['jpdd', -1500, -900, heading, 620],
    ['jpdd', 1300, 1400, heading, 620],
    ['jpdd', -900, 1900, heading, 620],
    ['jpdd', 900, -100, heading, 620],
  ]);

  for (let i = 0; i < 9; i++)
    takeOff(akagi, 'akagi', i < 4 ? 'zero' : 'kateB', 48.6 + i * 1.75, { drift: -60 - (i % 3) * 50 });
  for (let i = 0; i < 8; i++) {
    takeOff(kaga, 'kaga', i < 3 ? 'zero' : 'val', 49.4 + i * 1.9, { drift: 60 + (i % 3) * 40 });
    takeOff(hiryu, 'hiryu', i < 3 ? 'zero' : 'kateB', 49.8 + i * 1.9, { drift: -60 - (i % 3) * 40 });
    takeOff(soryu, 'soryu', i < 3 ? 'zero' : 'kateB', 50.3 + i * 1.9, { drift: 70 });
  }
  const formations = [
    ['val', 50, 900, 620, 9],
    ['kateB', 51.4, 300, 560, 9],
    ['zero', 52.6, -500, 760, 7],
    ['val', 54, 1500, 690, 9],
  ].map(([type, t0, y, height, count]) =>
    addFlight(
      stage,
      type,
      [
        pos(-3000, -900 + y, height - 160),
        pos(-900, -500 + y, height - 60),
        pos(900, -1000 + y, height),
        pos(2600, -2000 + y, height + 60),
        pos(5200, -3500 + y, height + 130),
      ],
      t0,
      t0 + 15,
      { scale: 2.1, formation: vFormation(count, 40, 3) },
    ),
  );

  trackedFlights.firstWave = formations[1];

  addClouds(stage, [1000, -2000, 1200], {
    area: [14000, 240, 11000],
    count: 110,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.75,
    colA: '#c39e92',
    colB: '#c39e92',
  });
}
