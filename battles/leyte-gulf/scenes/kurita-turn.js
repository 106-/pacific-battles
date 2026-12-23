/* 栗田艦隊の反転 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb } from '../../../shared/show/attacks.js';
import { positionOn, shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addSailingShip, japanese } from '../ships.js';

export function buildKuritaTurn() {
  const stage = stages.kuritaTurn;
  const period = [346, 364];

  const turnFrom = (x, y) => [
    [x, y],
    [x + 120, y - 420],
    [x + 420, y - 560],
    [x + 700, y - 360],
    [x + 760, y + 100],
  ];

  const yamato = addSailingShip(
    stage,
    'YMR',
    'yamato',
    turnFrom(-500, 500),
    period,
    japanese({ name: '戦艦 大和', labelHeight: 52 }),
  );
  addSailingShip(stage, 'NGR', 'nagato', turnFrom(-900, 1000), period, japanese({ name: '戦艦 長門' }));
  addSailingShip(stage, 'KGR', 'kongo', turnFrom(300, 900), period, japanese({ name: '戦艦 金剛' }));
  addSailingShip(stage, 'HRR', 'kongo', turnFrom(-100, 1500), period, japanese({ name: '戦艦 榛名' }));
  [
    [-1400, 300],
    [900, 300],
    [1300, 1100],
    [-1500, 1500],
  ].forEach(([x, y], i) => addSailingShip(stage, null, i % 2 ? 'jpdd' : 'myoko', turnFrom(x, y), period, japanese({})));

  [
    [351.6, -60, 60],
    [352.4, 80, -54],
    [353.4, 20, 70],
    [355.6, -90, -60],
    [357, 60, 58],
  ].forEach(([time, forward, starboard], i) =>
    diveBomb(stage, 'tbf', positionOn(yamato, time, forward, starboard), time, 90 + i * 50, {
      miss: true,
      lane: (i % 3) - 1,
      splashHeight: 120,
      altitude: 1700,
    }),
  );

  addAntiAirGuns(stage, [
    [yamato, 350, 360, 50],
    [shipById.KGR, 350, 360, 34],
    [shipById.NGR, 350, 360, 34],
  ]);
  addFlak(stage, [0, 400, 560], { t0: 350, t1: 360, count: 150, area: [1300, 280, 1100] });

  addFlight(
    stage,
    'f6f',
    [pos(-2600, -600, 900), pos(-800, 200, 620), pos(900, 900, 700), pos(2600, 1500, 1200)],
    350,
    362,
    { scale: 2.1, formation: vFormation(5, 46, 3) },
  );

  addSmoke(
    stage,
    Array.from({ length: 8 }, (_, i) => positionOn(yamato, 346 + i * 2.4, -40, 0, 20)),
    340,
    400,
    0.5,
    { pathTime: [346, 362.8], heat: 0 },
  );

  addClouds(stage, [0, 0, 1400], {
    area: [9000, 140, 8000],
    count: 110,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.75,
    colA: '#b9bebd',
    colB: '#b9bebd',
  });
}
