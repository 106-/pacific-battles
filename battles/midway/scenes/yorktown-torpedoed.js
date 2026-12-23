/* ヨークタウンへの雷撃（左舷を南へ向けて西進） */
import { DEG, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, shootDown, torpedoAttack } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poseAt, poses, positionOn, shipById, slowToStop } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addSailingShip, american } from '../ships.js';

export function buildYorktownTorpedoed() {
  const stage = stages.yorktownTorpedoed;
  const period = [242, 288];

  const yorktown = addSailingShip(
    stage,
    'YKB',
    'yorktown',
    path([1000, 200], [420, 180], [-160, 60], [-600, -180], [-900, -420]),
    period,
    american({
      name: 'ヨークタウン',
      labelHeight: 58,
      fate: '航行不能',
      fateAt: 266,
      pace: slowToStop(0.445, 0.1, 7),
      poses: poses(
        [262.4, 0, 0, 0],
        [264, -6, 0.8, 0],
        [268, -17, 2.2, -0.2],
        [276, -24, 3.4, -0.4],
        [288, -26, 3.8, -0.4],
      ),
    }),
    266,
  );
  addEscorts(period, stage, [
    ['neworleans', 900, 900, 186, 620, '重巡 ペンサコラ'],
    ['neworleans', 300, -900, 186, 620, '重巡 ヴィンセンス'],
    ['destroyer', -500, 700, 190, 560],
    ['destroyer', 1300, -500, 184, 560],
    ['destroyer1', -900, -900, 196, 420],
    ['destroyer', 1500, 400, 184, 600, null, 'DDB'],
  ]);

  const attack = (time, forward, angle, options) =>
    torpedoAttack(stage, 'kateT', yorktown, forward, poseAt(yorktown, time).yaw / DEG + angle, time, {
      halfBeam: 13,
      splashHeight: 130,
      distance: 640,
      run: 5.4,
      ...options,
    });

  trackedFlights.yorktownAttacker = attack(262.4, 14, 88);
  attack(263.1, 34, 98, { lane: 1 });
  attack(261.6, 200, 82, { miss: true, lane: -1 });
  attack(264, -190, 104, { miss: true, lane: 2 });
  attack(262, 230, -84, { miss: true });
  const target = positionOn(yorktown, 260);

  [
    [-1500, 1700, 254, 259.6],
    [-900, 2100, 255.4, 260.6],
    [1700, 1500, 256, 261.4],
    [600, -1900, 254.6, 259.4],
  ].forEach(([x, y, t0, t1]) =>
    shootDown(
      stage,
      'kateT',
      [
        pos(target.x + x * 1.7, -target.z + y * 1.7, 240),
        pos(target.x + x * 1.1, -target.z + y * 1.1, 80),
        pos(target.x + x * 0.7, -target.z + y * 0.7, 40),
        pos(target.x + x * 0.46, -target.z + y * 0.46, 0),
      ],
      t0,
      t1,
      { burnFrom: 0.6 },
    ),
  );

  addFlight(
    stage,
    'zero',
    [pos(2600, 2600, 900), pos(1200, 1500, 500), pos(-200, 1100, 420), pos(-1500, 1500, 800)],
    252,
    264,
    { scale: 2.2, formation: vFormation(3, 56, 5) },
  );
  addFlight(
    stage,
    'f4f',
    [pos(400, 300, 300), pos(-300, -700, 220), pos(-1200, -1500, 260), pos(-2200, -1300, 600), pos(-1500, -200, 900)],
    252,
    265,
    { scale: 2.2, formation: vFormation(3, 56, 5) },
  );

  burnShip(yorktown, {
    t0: 263,
    t1: 290,
    at: [12, 12, 40],
    smoke: 0.8,
    fire: 0,
    colA: '#8d8f8c',
    colB: '#5b5e5d',
    heat: 0,
  });

  addAntiAirGuns(stage, [
    [yorktown, 254, 265, 50],
    [shipById.DDB, 254, 265, 14],
  ]);
  addFlak(stage, [-100, -100, 260], { t0: 253, t1: 265, count: 240, area: [1300, 170, 1100] });

  addOilSlick(stage, positionOn(yorktown, 268), 260, 264, 900, 14);

  addClouds(stage, [0, 1000, 2400], {
    area: [13000, 200, 10000],
    count: 60,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.55,
  });
}
