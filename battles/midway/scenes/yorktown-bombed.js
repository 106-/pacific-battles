/* ヨークタウンへの反撃（急降下爆撃） */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses, positionOn, shipById, slowToStop } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, american } from '../ships.js';

export function buildYorktownBombed() {
  const stage = stages.yorktownBombed;
  const period = [226, 256];

  const yorktown = addSailingShip(
    stage,
    'YKA',
    'yorktown',
    path([-600, -300], [-100, -240], [380, -420], [620, -820], [520, -1200]),
    period,
    american({
      name: 'ヨークタウン',
      labelHeight: 58,
      fate: '停止',
      fateAt: 245,
      pace: slowToStop(0.55, 0.17, 4),
      poses: poses([241, 0, 0, 0], [246, 1, 0.4, 0]),
    }),
  );
  addEscorts(period, stage, [
    ['neworleans', -300, 400, -8, 620, '重巡 アストリア'],
    ['neworleans', 300, -1300, 10, 620, '重巡 ポートランド'],
    ['destroyer', 500, 300, -20, 560],
    ['destroyer', -900, -800, 0, 560],
    ['destroyer1', 1100, -500, -40, 460],
    ['destroyer', -1000, 300, -4, 560],
  ]);

  [
    [238.8, 70, -46, 1],
    [240.6, -4, 7],
    [241.6, 40, 44, 1],
    [242.4, 12, 12],
    [243.2, -120, -38, 1],
    [244.2, 70, 1],
    [245, -60, 50, 1],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(
      stage,
      'val',
      positionOn(yorktown, time, forward, starboard, miss ? 0 : starboard > 9 ? 34 : 18),
      time,
      150 + i * 17,
      { miss, lane: (i % 5) - 2, strength: 1.5, splashHeight: 125 },
    ),
  );
  [
    [232, 238, pos(-3000, 2100, 1900), pos(-2100, 1500, 1300), pos(-1400, 900, 600), pos(-900, 500, 0)],
    [233.4, 239.4, pos(-2500, 2500, 2100), pos(-1600, 2000, 1500), pos(-900, 1500, 700), pos(-500, 1100, 0)],
    [235, 240.8, pos(-3100, 1100, 1800), pos(-2000, 900, 1200), pos(-1200, 500, 500), pos(-700, 100, 0)],
    [238.6, 243.6, pos(-1100, 900, 1400), pos(-600, 500, 900), pos(-100, 200, 380), pos(250, 40, 0)],
  ].forEach(([t0, t1, ...points]) => shootDown(stage, 'val', points, t0, t1, { burnFrom: 0.3 }));

  addFlight(
    stage,
    'f4f',
    [
      pos(-900, -600, 1200),
      pos(-1700, 700, 1700),
      pos(-2700, 1900, 2100),
      pos(-2000, 2700, 1700),
      pos(-1000, 1700, 1200),
    ],
    230,
    244,
    { scale: 2.2, formation: vFormation(5, 56, 5) },
  );
  trackedFlights.yorktownBombers = addFlight(
    stage,
    'val',
    [pos(-4600, 3300, 2500), pos(-2800, 2000, 2400), pos(-900, 700, 2300), pos(1300, -900, 2300)],
    230,
    244,
    { scale: 2.2, formation: vFormation(5, 48, 3) },
  );

  burnShip(yorktown, { t0: 240.8, t1: 256, at: [-4, 7, 18], smoke: 0.9, fire: 1 });
  burnShip(yorktown, { t0: 242.6, t1: 256, at: [12, 13, 40], smoke: 1.9, fire: 1, count: 300, life: 17, rise: 270 });
  burnShip(yorktown, { t0: 244.4, t1: 256, at: [70, 0, 18], smoke: 1, fire: 1.1 });

  addAntiAirGuns(stage, [
    [yorktown, 235, 247, 50],
    [shipById.YKA, 236, 247, 20],
  ]);
  addFlak(stage, [0, -100, 900], { t0: 234.6, t1: 247, count: 260, area: [1300, 420, 1100] });

  addClouds(stage, [0, 1000, 2400], {
    area: [13000, 200, 10000],
    count: 60,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.55,
  });
}
