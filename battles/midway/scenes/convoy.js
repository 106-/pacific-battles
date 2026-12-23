/* 6月3日：船団発見 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds, addFlak } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addBombSplash, addSailingShip, japanese } from '../ships.js';

export function buildConvoy() {
  const stage = stages.convoy;
  const period = [28, 48];

  for (let i = 0; i < 10; i++) {
    const column = i % 2;
    const row = i >> 1;

    addSailingShip(
      stage,
      i ? null : 'TR0',
      'jpcargo',
      straightPath(-300 - row * 330, column * 380 - 190 + (row % 2) * 30, 14, 420),
      period,
      japanese({ name: i ? null : '輸送船団', labelHeight: 40, trailWidth: 0.8 }),
    );
  }
  [
    [300, 60],
    [-500, 620],
    [-700, -560],
    [-1500, 520],
  ].forEach(([x, y]) => addSailingShip(stage, null, 'jpdd', straightPath(x, y, 14, 480), period, japanese({})));
  addSailingShip(stage, null, 'nagara', straightPath(420, -420, 14, 480), period, japanese({ name: '護衛の軽巡' }));

  trackedFlights.pby = addFlight(
    stage,
    'pby',
    [pos(3600, -2300, 760), pos(2300, -1700, 700), pos(1200, -1050, 660), pos(500, -1250, 690), pos(-300, -2100, 760)],
    32,
    42,
    { scale: 2, bank: 1.3 },
  );
  addFlight(
    stage,
    'b17',
    [pos(-3600, -2200, 2100), pos(-1500, -900, 2050), pos(400, 260, 2050), pos(2800, 1700, 2150)],
    36,
    46.6,
    { scale: 2.1, formation: vFormation(9, 74, 6) },
  );

  for (let i = 0; i < 14; i++)
    addBombSplash(
      stage,
      pos(-420 + i * 74 + (i % 3) * 22, -60 + i * 46 + (((i * 37) % 5) - 2) * 62),
      41.2 + i * 0.12,
      105,
    );

  addClouds(stage, [0, 1800, 1500], {
    area: [11000, 220, 8000],
    count: 80,
    sizeFrom: 600,
    sizeTo: 1700,
    opacity: 0.7,
    colA: '#e2d8cc',
    colB: '#e2d8cc',
  });

  addFlak(stage, [0, -200, 1500], { t0: 39.6, t1: 44, count: 60, area: [900, 200, 700] });
}
