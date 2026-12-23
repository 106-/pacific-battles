/* 特攻 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, explode, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import {
  offsetFrom,
  poseAt,
  poses,
  positionOn,
  shipById,
  straightPath,
  slowToStop,
} from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addSailingShip, american } from '../ships.js';

export function buildKamikaze() {
  const stage = stages.kamikaze;
  const period = [290, 316];

  const saintLo = addSailingShip(
    stage,
    'STL',
    'cve',
    straightPath(-260, 0, 8, 420),
    period,
    american({
      name: '護衛空母セント・ロー',
      labelHeight: 36,
      fate: '沈没',
      fateAt: 309,
      pace: slowToStop(0.42, 0.2, 4, 1.3),
      poses: poses([298.7, 0, 0, 0], [303, 3, 0.8, -0.3], [307, 9, 3.4, -1.2], [309.6, 18, 12, -5], [312, 24, 42, -14]),
    }),
    310,
  );
  [
    ['KIK', 'キトカン・ベイ', 300, 560],
    ['WPK', 'ホワイト・プレーンズ', -700, 480],
    [null, null, 380, -620],
  ].forEach(([id, name, x, y]) =>
    addSailingShip(
      stage,
      id,
      'cve',
      straightPath(x - 260, y, 8, 520),
      period,
      american({ name: name && '護衛空母' + name, labelHeight: 36 }),
    ),
  );
  [
    [-520, -420],
    [720, 60],
    [-100, 980],
  ].forEach(([x, y]) => addSailingShip(stage, null, 'de', straightPath(x - 260, y, 8, 520), period, american({})));
  const pose = poseAt(saintLo, 298.7);
  const impact = offsetFrom(pose, -16, 0, 17.4);
  const fromImpact = (forward, starboard, height) =>
    offsetFrom({ position: impact, yaw: pose.yaw }, forward, starboard, height);

  trackedFlights.kamikaze = addFlight(
    stage,
    'zeroB',
    [
      fromImpact(-3400, -900, 1700),
      fromImpact(-2000, -420, 1000),
      fromImpact(-900, -120, 330),
      fromImpact(-330, -20, 110),
      impact,
    ],
    292,
    298.7,
    { scale: 2, bank: 1 },
  );
  addFlight(
    stage,
    'zeroB',
    [pos(-2800, 1700, 1500), pos(-1500, 1100, 900), pos(-700, 640, 320), pos(-520, 480, 0)],
    292.6,
    297.6,
    { scale: 2 },
  );

  addSplash(stage, pos(-520, 480), 297.6, 80, 1);
  explode(stage, pos(-520, 480, 4), 297.6, 0.8);
  shootDown(
    stage,
    'zeroB',
    [pos(2300, 1500, 1300), pos(1300, 1050, 760), pos(700, 820, 300), pos(420, 700, 0)],
    293.4,
    299.4,
  );
  explode(stage, impact, 298.7, 1.9);
  [
    [300.6, -30, 1.6],
    [301.8, 20, 2.2],
    [303, -10, 3.2],
    [304.6, 30, 2.4],
    [306, -40, 2.6],
  ].forEach(([time, forward, strength]) => explode(stage, positionOn(saintLo, time, forward, 0, 14), time, strength));

  addParticles(stage, positionOn(saintLo, 303, -10, 0, 18), {
    motion: MOTION.burst,
    t0: 303,
    t1: 303,
    duration: 0.3,
    life: 6,
    rise: 190,
    spread: 64,
    sizeFrom: 28,
    sizeTo: 120,
    count: 260,
    heat: 3.2,
    glow: 3.2,
    opacity: 0.92,
    colA: '#3a342f',
    colB: '#171311',
  });
  addParticles(stage, positionOn(saintLo, 303, -10, 0, 18), {
    motion: MOTION.debris,
    t0: 303,
    t1: 303,
    duration: 0.2,
    life: 5,
    spread: 120,
    sizeFrom: 3.4,
    sizeTo: 10,
    count: 200,
    heat: 1.2,
    glow: 3,
    opacity: 0.8,
  });
  burnShip(saintLo, { t0: 298.8, t1: 312, until: 309.6, at: [-16, 0, 17], smoke: 1.4, fire: 1.5, count: 240 });
  burnShip(saintLo, {
    t0: 301.8,
    t1: 312,
    until: 310,
    at: [16, 0, 17],
    smoke: 2.4,
    fire: 2.4,
    count: 360,
    life: 18,
    rise: 340,
    sizeTo: 230,
    spread: 70,
  });
  addOilSlick(stage, positionOn(saintLo, 308), 240, 302, 900, 10);

  addAntiAirGuns(stage, [
    [saintLo, 293, 298.7, 22],
    [shipById.KIK, 293, 300, 26],
    [shipById.WPK, 293, 300, 26],
  ]);
  addFlak(stage, [-200, 300, 420], { t0: 293, t1: 300, count: 90, area: [1100, 260, 900] });

  addClouds(stage, [0, 2000, 1900], { area: [11000, 220, 9000], count: 70, sizeFrom: 600, sizeTo: 1500, opacity: 0.6 });
}
