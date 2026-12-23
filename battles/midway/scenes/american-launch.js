/* 米空母の発艦 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, american, takeOff } from '../ships.js';

export function buildAmericanLaunch() {
  const stage = stages.americanLaunch;
  const period = [138, 160];

  const enterprise = addSailingShip(
    stage,
    'ENA',
    'yorktown',
    straightPath(-300, 0, -16, 560),
    period,
    american({ name: 'エンタープライズ', labelHeight: 58 }),
  );
  const hornet = addSailingShip(
    stage,
    'HOA',
    'yorktown',
    straightPath(-900, 1250, -16, 560),
    period,
    american({ name: 'ホーネット', labelHeight: 58 }),
  );
  addEscorts(period, stage, [
    ['neworleans', 420, 560, -16, 560, '重巡 ミネアポリス'],
    ['neworleans', -1200, -500, -16, 560],
    ['neworleans', 300, 2000, -16, 560],
    ['destroyer', 900, -300, -16, 560],
    ['destroyer', -300, -820, -16, 560],
    ['destroyer1', -1700, 600, -16, 560],
    ['destroyer', 1100, 1300, -16, 560],
  ]);

  for (let i = 0; i < 7; i++) {
    takeOff(enterprise, 'yorktown', i < 2 ? 'f4f' : 'sbd', 142.6 + i * 1.5, { drift: -50 - (i % 3) * 40 });
    takeOff(hornet, 'yorktown', i < 2 ? 'f4f' : 'tbd', 143.2 + i * 1.5, { drift: 60 });
  }
  addFlight(
    stage,
    'sbd',
    [pos(2600, 2600, 700), pos(700, 1500, 640), pos(-700, -300, 620), pos(-2600, -1900, 700)],
    141,
    154,
    { scale: 2.1, formation: vFormation(9, 46, 3) },
  );

  addClouds(stage, [0, 1500, 1500], {
    area: [12000, 180, 9000],
    count: 80,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.75,
    colA: '#e6dfd4',
    colB: '#e6dfd4',
  });
}
