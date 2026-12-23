/* 飛龍の被弾 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, explode, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn, shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addEscorts, addSailingShip, japanese } from '../ships.js';

export function buildHiryu() {
  const stage = stages.hiryu;
  const period = [268, 308];
  const course = [
    [-700, 300],
    [-160, 240],
    [300, -60],
    [520, -520],
    [380, -980],
  ];
  const pace = (progress) => (progress < 0.5 ? progress : 0.5 + (progress - 0.5) * 0.72);

  const hiryu = addSailingShip(
    stage,
    'HIR',
    'hiryu3',
    course,
    period,
    japanese({
      name: '飛龍',
      labelHeight: 52,
      sizeOf: 'hiryu',
      fate: '前部大破',
      fateAt: 285,
      pace,
      visibleDuring: [0, 286.2],
    }),
  );
  addSailingShip(
    stage,
    'HI2',
    'hiryuD',
    course,
    period,
    japanese({
      name: '飛龍',
      labelHeight: 60,
      sizeOf: 'hiryu',
      fate: '前部大破',
      fateAt: 285,
      pace,
      visibleDuring: [286.2, 999],
      poses: poses([283, 0, 0, 0], [286, 1, 0.6, -0.6], [308, 2, 1.2, -0.9]),
    }),
  );
  addEscorts(period, stage, [
    ['kongo', -900, 1000, -14, 800, '戦艦 榛名'],
    ['tone', 300, 900, -24, 700, '重巡 利根'],
    ['tone', 900, -1300, 30, 300, '重巡 筑摩'],
    ['jpdd', -300, -600, -20, 600],
    ['jpdd', 900, 100, -60, 600],
    ['jpdd', -1200, -200, 0, 700],
  ]);

  [
    [281.6, 40, -46, 1],
    [282.8, 88, -3],
    [283.4, 64, 3, 0, 2],
    [284, 20, 44, 1],
    [284.5, 54, -2, 0, 2],
    [285.4, 78, 2, 0, 1.7],
    [286.2, -60, 46, 1],
    [287, -120, -38, 1],
    [287.8, 30, -50, 1],
  ].forEach(([time, forward, starboard, miss, strength], i) =>
    diveBomb(stage, 'sbd', positionOn(hiryu, time, forward, starboard, miss ? 0 : 18), time, 168 + i * 9, {
      miss,
      lane: (i % 5) - 2,
      strength: strength || 1.7,
      splashHeight: 130,
    }),
  );
  for (let i = 0; i < 4; i++)
    diveBomb(stage, 'sbd', positionOn(shipById.HIR, 287 + i, -900, 1000 + i * 30), 289 + i * 0.6, 190 + i * 12, {
      miss: true,
      lane: i - 2,
    });
  const bow = positionOn(hiryu, 285.5, 66, 0, 14);
  explode(stage, bow, 285.6, 3.6);

  addParticles(stage, bow, {
    motion: MOTION.burst,
    t0: 285.6,
    t1: 285.6,
    duration: 0.4,
    life: 6.5,
    rise: 180,
    spread: 66,
    sizeFrom: 28,
    sizeTo: 125,
    count: 280,
    heat: 3.2,
    glow: 3.2,
    opacity: 0.92,
    colA: '#3a342f',
    colB: '#171311',
  });
  addParticles(stage, bow, {
    motion: MOTION.debris,
    t0: 285.6,
    t1: 285.6,
    duration: 0.2,
    life: 5,
    spread: 120,
    sizeFrom: 4,
    sizeTo: 12,
    count: 200,
    heat: 1.2,
    glow: 3,
    opacity: 0.85,
  });
  burnShip(hiryu, { t0: 283, t1: 308, at: [76, 0, 12], smoke: 2, fire: 2, count: 300, life: 17, rise: 260 });
  burnShip(hiryu, {
    t0: 284.6,
    t1: 308,
    at: [54, 0, 12],
    smoke: 2.4,
    fire: 2.2,
    count: 320,
    life: 18,
    rise: 320,
    sizeTo: 230,
    spread: 56,
  });

  addFlight(
    stage,
    'zero',
    [pos(-1300, -900, 1300), pos(-300, -200, 900), pos(700, 300, 1100), pos(1500, -300, 1500)],
    274,
    288,
    { scale: 2.1, formation: vFormation(3, 56, 5) },
  );
  trackedFlights.hiryuDivers = addFlight(
    stage,
    'sbd',
    [pos(-4600, 1100, 2700), pos(-2700, 700, 2650), pos(-900, 300, 2600), pos(900, -100, 2600)],
    272,
    284,
    { scale: 2.2, formation: vFormation(9, 48, 3) },
  );

  shootDown(
    stage,
    'sbd',
    [pos(-1500, 700, 1800), pos(-900, 300, 1100), pos(-500, -100, 400), pos(-300, -400, 0)],
    279,
    285.4,
  );

  addAntiAirGuns(stage, [
    [hiryu, 278, 290, 40],
    [shipById.HIR, 279, 290, 20],
  ]);
  addFlak(stage, [100, 0, 1000], { t0: 277.6, t1: 290, count: 240, area: [1400, 420, 1200] });

  addClouds(stage, [0, 1500, 1700], {
    area: [12000, 200, 9000],
    count: 80,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.7,
    colA: '#eedfcb',
    colB: '#eedfcb',
  });
}
