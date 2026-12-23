/* 島からの攻撃 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, shootDown } from '../../../shared/show/attacks.js';
import { offsetFrom, path, poseAt, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import { addBombSplash, addEscorts, addSailingShip, japanese } from '../ships.js';

export function buildLandBasedAttack() {
  const stage = stages.landBasedAttack;
  const period = [112, 152];

  const akagi = addSailingShip(
    stage,
    'AKA',
    'akagi3',
    path([-700, -300], [-200, -160], [330, -300], [640, -760], [520, -1240]),
    period,
    japanese({ name: '赤城', labelHeight: 54, sizeOf: 'akagi' }),
  );
  const hiryu = addSailingShip(
    stage,
    'HIA',
    'hiryu0',
    path([-500, 1500], [60, 1620], [560, 1420], [760, 980], [1300, 700], [1900, 800]),
    period,
    japanese({ name: '飛龍', labelHeight: 50, sizeOf: 'hiryu' }),
  );
  const soryu = addSailingShip(
    stage,
    'SOA',
    'soryu0',
    path([-1700, 900], [-1100, 1000], [-500, 780], [-60, 380], [-300, 20]),
    period,
    japanese({ name: '蒼龍', labelHeight: 50, sizeOf: 'soryu' }),
  );
  const kaga = addSailingShip(
    stage,
    'KGA',
    'kaga3',
    path([-1900, -900], [-1400, -960], [-900, -1240], [-760, -1720]),
    period,
    japanese({ name: '加賀', labelHeight: 54, sizeOf: 'kaga' }),
  );
  addEscorts(period, stage, [
    ['nagara', 900, -120, 12, 700, '軽巡 長良'],
    ['kongo', -1200, 2200, 6, 800, '戦艦 榛名'],
    ['jpdd', 0, -1100, -10, 700],
    ['jpdd', 1300, 1600, -4, 600],
    ['jpdd', -900, -300, 4, 500],
    ['tone', 1500, -900, -20, 700, '重巡 筑摩'],
  ]);

  // TBF 6機と B-26 4機
  const flyBy = (type, points, t0, t1, options) => addFlight(stage, type, points, t0, t1, { scale: 2.2, ...options });

  trackedFlights.avengers = flyBy(
    'tbf42',
    [
      pos(5200, -900, 240),
      pos(3200, 0, 70),
      pos(1900, 560, 34),
      pos(1240, 820, 30),
      pos(800, 1010, 60),
      pos(-300, 1500, 260),
    ],
    114,
    127.6,
    { formation: vFormation(3, 52, 1), dropAt: 123.6 },
  );
  for (const o of [-60, 60, 170])
    addTorpedoTrack(stage, pos(1250 + o * 0.3, 820 + o), pos(-300, 1500 + o * 1.2), 123.8, 133, 6, 9);

  shootDown(
    stage,
    'tbf42',
    [pos(3400, -300, 90), pos(2500, 160, 60), pos(1900, 420, 36), pos(1500, 560, 0)],
    117,
    121.4,
  );
  shootDown(
    stage,
    'tbf42',
    [pos(2800, -160, 70), pos(2000, 300, 44), pos(1500, 540, 30), pos(1130, 700, 0)],
    119.4,
    123,
  );

  flyBy(
    'zero',
    [pos(4300, -200, 700), pos(3000, 60, 240), pos(2100, 420, 80), pos(1300, 820, 120), pos(300, 1300, 420)],
    115,
    125.4,
    { formation: vFormation(3, 60, 6) },
  );

  {
    const pose = poseAt(akagi, 126.7);
    const nearAkagi = (forward, starboard, height) => offsetFrom(pose, forward, starboard, height);
    flyBy(
      'b26',
      [
        nearAkagi(900, -3600, 300),
        nearAkagi(420, -1900, 60),
        nearAkagi(160, -720, 28),
        nearAkagi(4, -60, 46),
        nearAkagi(0, 30, 50),
        nearAkagi(-160, 700, 70),
        nearAkagi(-900, 2300, 260),
      ],
      119.36,
      131.76,
      { scale: 1.7, bank: 1 },
    );

    shootDown(
      stage,
      'b26',
      [nearAkagi(700, -2500, 140), nearAkagi(360, -1300, 60), nearAkagi(200, -560, 26), nearAkagi(150, -220, 0)],
      119.8,
      125,
    );

    addTorpedoTrack(stage, nearAkagi(170, -700, 0), nearAkagi(-20, 900, 0), 125, 133, 6, 9);
    addTorpedoTrack(stage, nearAkagi(330, -760, 0), nearAkagi(260, 900, 0), 124.6, 132.4, 6, 9);
  }

  // B-17 と急降下爆撃
  addFlight(
    stage,
    'b17',
    [pos(4400, -1900, 2500), pos(2000, -100, 2450), pos(300, 1300, 2450), pos(-2600, 3600, 2500)],
    121,
    139,
    { scale: 2.1, formation: vFormation(12, 78, 7) },
  );

  [
    [130.2, 60, 60],
    [130.5, -40, 54],
    [130.8, -120, -60],
    [131.1, 140, -48],
    [131.5, 10, -70],
    [131.9, -80, 72],
  ].forEach(([time, forward, starboard]) =>
    addBombSplash(stage, positionOn(hiryu, time, forward, starboard), time, 130),
  );
  [
    [132.6, 40, -60],
    [132.9, -70, -50],
    [133.3, 90, 54],
    [133.7, 0, 70],
  ].forEach(([time, forward, starboard]) =>
    addBombSplash(stage, positionOn(soryu, time, forward, starboard), time, 125),
  );

  [
    [135.4, 60, 50],
    [136.3, -70, -44],
    [137.2, 20, 56],
    [138, -30, -50],
    [139, 100, -46],
    [140, -100, 52],
  ].forEach(([time, forward, starboard], i) =>
    diveBomb(stage, 'sbd', positionOn(hiryu, time, forward, starboard), time, 250 + i * 17, {
      miss: true,
      lane: (i % 3) - 1,
      splashHeight: 120,
      altitude: 1700,
    }),
  );
  shootDown(
    stage,
    'sbd',
    [pos(2700, -500, 900), pos(2100, 100, 600), pos(1700, 500, 260), pos(1400, 760, 0)],
    132.6,
    138,
  );
  shootDown(
    stage,
    'sbd',
    [pos(300, -300, 1000), pos(500, 300, 640), pos(800, 700, 260), pos(980, 900, 0)],
    134.4,
    139.6,
  );

  addFlight(
    stage,
    'zero',
    [pos(-900, -900, 900), pos(200, -200, 600), pos(1300, 500, 500), pos(2200, 300, 800), pos(1500, -700, 1100)],
    126,
    140,
    { scale: 2.1, formation: vFormation(3, 54, 4) },
  );

  addAntiAirGuns(stage, [
    [akagi, 120, 132, 34],
    [hiryu, 120, 142, 34],
    [soryu, 124, 142, 28],
    [kaga, 122, 142, 26],
  ]);
  addFlak(stage, [400, 600, 620], { t0: 120, t1: 142, count: 300, area: [1500, 300, 1200] });

  addClouds(stage, [0, 1500, 1500], {
    area: [13000, 180, 10000],
    count: 120,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.8,
    colA: '#e4ddd2',
    colB: '#e4ddd2',
  });
}
