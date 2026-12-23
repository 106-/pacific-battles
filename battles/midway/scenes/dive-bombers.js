/* 三空母の被弾 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses, positionOn, shipById, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addSailingShip, japanese } from '../ships.js';

export function buildDiveBombers() {
  const stage = stages.diveBombers;
  const period = [180, 236];

  const kaga = addSailingShip(
    stage,
    'KGC',
    'kaga3',
    path([-1700, -950], [-1100, -1000], [-640, -820], [-380, -420], [-420, 60]),
    period,
    japanese({
      name: '加賀',
      labelHeight: 56,
      sizeOf: 'kaga',
      fate: '炎上',
      fateAt: 197,
      pace: slowToStop(0.42, 0.12),
      poses: poses([195, 0, 0, 0], [205, 2, 0.6, -0.3], [236, 3, 1.2, -0.4]),
    }),
  );
  const akagi = addSailingShip(
    stage,
    'AKC',
    'akagi3',
    path([100, -1500], [520, -1180], [760, -760], [720, -260], [420, 60]),
    period,
    japanese({
      name: '赤城',
      labelHeight: 56,
      sizeOf: 'akagi',
      fate: '炎上',
      fateAt: 205,
      pace: slowToStop(0.5, 0.14),
      poses: poses([203, 0, 0, 0], [236, -1, 0.7, 0]),
    }),
  );
  const soryu = addSailingShip(
    stage,
    'SOC',
    'soryu3',
    path([1200, 900], [1640, 980], [2040, 820], [2260, 420]),
    period,
    japanese({
      name: '蒼龍',
      labelHeight: 52,
      sizeOf: 'soryu',
      fate: '炎上',
      fateAt: 211,
      pace: slowToStop(0.5, 0.1),
      poses: poses([209, 0, 0, 0], [236, -3, 1.2, -0.3]),
    }),
  );
  addSailingShip(
    stage,
    'HIC',
    'hiryu0',
    straightPath(900, 3300, 20, 900),
    period,
    japanese({ name: '飛龍', labelHeight: 52, sizeOf: 'hiryu' }),
  );
  addSailingShip(
    stage,
    'NGC',
    'nagara',
    path([2100, -2100], [1500, -1500], [1130, -900], [960, -560], [900, -400]),
    period,
    japanese({ name: '軽巡 長良', labelHeight: 44, pace: (progress) => 1 - (1 - progress) ** 1.7 }),
  );
  addEscorts(period, stage, [
    ['kongo', -300, 1500, 10, 900, '戦艦 榛名'],
    ['jpdd', -700, 300, -30, 600, '駆逐艦 嵐'],
    ['jpdd', 1500, -700, 80, 700],
    ['jpdd', 2700, 1300, -40, 600],
    ['jpdd', -1500, -1600, 20, 700],
    ['tone', 1900, 2300, 20, 900, '重巡 筑摩'],
  ]);

  const attack = (ship, time, forward, starboard, miss, i, { from = 200 + ((i * 37) % 130), ...options } = {}) =>
    diveBomb(stage, 'sbd', positionOn(ship, time, forward, starboard, miss ? 0 : 21), time, from, {
      miss,
      lane: (i % 5) - 2,
      strength: 1.6,
      splashHeight: 130,
      ...options,
    });

  attack(kaga, 193.2, 60, 46, 1, 0);
  trackedFlights.kagaDiver = attack(kaga, 194.2, -78, 3, 0, 1);
  attack(kaga, 194.9, 30, -48, 1, 2);
  attack(kaga, 195.5, 66, 2, 0, 3, { strength: 2 });
  attack(kaga, 196.2, 40, -3, 0, 4);
  attack(kaga, 196.9, -40, 44, 1, 5);
  attack(kaga, 197.3, -6, 1, 0, 6, { strength: 2 });
  attack(kaga, 198.3, -110, -40, 1, 7);
  for (let i = 0; i < 4; i++) attack(kaga, 199 + i * 0.6, -60 + i * 50, i % 2 ? 50 : -46, 1, 8 + i);
  attack(akagi, 201.6, 70, -44, 1, 1, { from: 250 });
  attack(akagi, 202.6, -14, -2, 0, 2, { from: 256, strength: 1.9 });
  attack(akagi, 203.5, -142, 6, 1, 3, { from: 262 });
  attack(soryu, 207.6, 40, -40, 1, 1, { from: 20 });
  attack(soryu, 208.4, 62, 2, 0, 2, { from: 12, strength: 1.8 });
  attack(soryu, 209.2, -2, -2, 0, 3, { from: 140, strength: 1.8 });
  attack(soryu, 210, -66, 2, 0, 4, { from: 250, strength: 1.8 });
  attack(soryu, 210.8, -20, 44, 1, 5, { from: 60 });
  attack(soryu, 211.6, 90, -40, 1, 6, { from: 300 });

  /** 格納庫の誘爆 */
  const explodeHangar = (ship, time, forward, size = 1) => {
    const position = positionOn(ship, time, forward, 0, 14);
    explode(stage, position, time, 2.4 + size);

    addParticles(stage, position, {
      motion: MOTION.burst,
      t0: time,
      t1: time,
      duration: 0.35,
      life: 6.5,
      rise: 190 * size,
      spread: 62 * size,
      sizeFrom: 28 * size,
      sizeTo: 125 * size,
      count: 260,
      heat: 3.2,
      glow: 3.2,
      opacity: 0.92,
      colA: '#3a342f',
      colB: '#171311',
    });
    addParticles(stage, position, {
      motion: MOTION.debris,
      t0: time,
      t1: time,
      duration: 0.2,
      life: 4.6,
      spread: 110,
      sizeFrom: 3,
      sizeTo: 9,
      count: 150,
      heat: 1.3,
      glow: 3,
      opacity: 0.8,
    });
  };

  explodeHangar(kaga, 199.2, -60, 1.1);
  explodeHangar(kaga, 216.8, 30, 1.3);
  explodeHangar(akagi, 205, -20, 1);
  explodeHangar(akagi, 218.6, -50, 1.1);
  explodeHangar(akagi, 226.6, -30, 0.9);
  explodeHangar(soryu, 212.2, 10, 1.1);
  explodeHangar(soryu, 219.8, -40, 1);

  const burn = (ship, t0, forward, smoke, fire, options) =>
    burnShip(ship, {
      t0,
      t1: 240,
      at: [forward, 0, ship === soryu ? 18 : 21],
      smoke,
      fire,
      count: 300,
      life: 17,
      rise: 260,
      heat: 0.8,
      ...options,
    });

  burn(kaga, 194.4, -78, 1.8, 1.8);
  burn(kaga, 195.7, 60, 1.5, 1.7);
  burn(kaga, 199.3, -20, 3, 2.6, { rise: 420, sizeTo: 280, spread: 70 });
  burn(akagi, 202.7, -14, 1.1, 1.3);
  burn(akagi, 205.1, -40, 2.4, 2.2, { rise: 360, sizeTo: 240, spread: 60 });
  burn(soryu, 208.6, 62, 1.6, 1.7);
  burn(soryu, 209.4, 0, 1.8, 1.8);
  burn(soryu, 210.2, -66, 2.2, 2.1, { rise: 340, sizeTo: 230, spread: 56 });

  const enterpriseDivers = [0, 1, 2, 3].map((i) =>
    addFlight(
      stage,
      'sbd',
      [
        pos(-3000, -3600 + i * 200, 2700),
        pos(-1500, -2300 + i * 180, 2650),
        pos(-300, -900 + i * 160, 2600),
        pos(1700, 900, 2600),
      ],
      183 + i * 1.4,
      195 + i * 1.4,
      { scale: 2.2, formation: vFormation(8, 48, 3) },
    ),
  );

  trackedFlights.enterpriseDivers = enterpriseDivers[0];

  addFlight(
    stage,
    'zero',
    [pos(2600, 2300, 140), pos(1700, 1900, 60), pos(700, 2100, 70), pos(-300, 2700, 160)],
    188,
    200,
    { scale: 2.1, formation: vFormation(4, 60, 3) },
  );
  addFlight(
    stage,
    'zero',
    [pos(1300, -300, 60), pos(400, 300, 120), pos(-500, -100, 500), pos(-1300, -900, 1000)],
    192,
    204,
    { scale: 2.1, formation: vFormation(3, 60, 5) },
  );

  addAntiAirGuns(stage, [
    [kaga, 191.6, 197, 40],
    [akagi, 200, 204, 36],
    [soryu, 206, 211, 32],
    [shipById.NGC, 192, 212, 14],
  ]);
  addFlak(stage, [600, -100, 1100], { t0: 192, t1: 212, count: 160, area: [1900, 380, 1500] });

  addOilSlick(stage, positionOn(kaga, 220), 230, 206, 900, 24);

  addClouds(stage, [0, 0, 1350], { area: [12000, 170, 10000], count: 150, sizeFrom: 600, sizeTo: 1500, opacity: 0.8 });
}
