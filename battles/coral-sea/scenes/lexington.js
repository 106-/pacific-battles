/* レキシントンとヨークタウン */
import { DEG, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  shootDown,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, addWakeAndTrail, path, poseAt, poses, positionOn, shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { american } from '../ships.js';

export function buildLexington() {
  const stage = stages.lexington;
  const period = [212, 252];

  const lexington = addShip(
    stage,
    'LX',
    'lexington',
    american({
      name: 'レキシントン',
      length: 270,
      labelHeight: 60,
      path: path([-520, -120], [-160, -60], [180, -150], [400, -400], [430, -720], [250, -980], [-60, -1120]),
      pathTime: period,
      poses: poses(
        [226.2, 0, 0, 0],
        [229, -4, 0.5, 0],
        [233, -6.5, 1, -0.3],
        [242, -3, 1.2, -0.4],
        [249, -0.5, 1.2, -0.5],
      ),
    }),
  );
  addWakeAndTrail(lexington, 270, 32, 212, 252);
  const yorktown = addShip(
    stage,
    'YK',
    'yorktown',
    american({
      name: 'ヨークタウン',
      length: 247,
      labelHeight: 56,
      path: path([-700, 1250], [-300, 1330], [80, 1500], [300, 1800], [260, 2150], [0, 2380]),
      pathTime: period,
    }),
  );
  addWakeAndTrail(yorktown, 247, 25.4, 212, 252);
  [
    ['neworleans', '重巡 ミネアポリス', -300, -520, 60, -640],
    ['neworleans', '重巡 ニューオーリンズ', -120, 420, 760, -20],
    ['ddus', '駆逐艦 フェルプス', 220, 220, 900, -420],
    ['ddus', null, -900, -350, -420, -900],
    ['ddus2', null, -820, 240, -160, 360],
    ['neworleans', '重巡 アストリア', -200, 1850, 520, 2500],
    ['ddus', null, -900, 1650, -300, 2350],
    ['ddus2', null, 500, 1250, 960, 1900],
  ].forEach(([model, name, x, y, x2, y2], i) => {
    const length = model === 'neworleans' ? 179 : 105;
    const beam = model === 'neworleans' ? 18.8 : 10.9;

    addWakeAndTrail(
      addShip(
        stage,
        'U' + i,
        model,
        american({
          name,
          length,
          labelHeight: length > 150 ? 44 : 26,
          path: path([x, y], [(x + x2) / 2 + 70, (y + y2) / 2 + 40], [x2, y2]),
          pathTime: period,
        }),
      ),
      length,
      beam,
      212,
      252,
    );
  });

  // 挟撃：左舷に2本命中
  const attack = (offset, from, time, options) =>
    torpedoAttack(stage, 'kateT', lexington, offset, from, time, { distance: 640, run: 5.4, ...options });
  const course = poseAt(lexington, 226.2).yaw / DEG;
  trackedFlights.lexingtonAttacker = attack(62, course + 96, 226.2, { splashHeight: 125 });
  attack(6, course + 84, 226.9, { lane: 1, splashHeight: 130 });
  attack(190, course + 104, 225.4, { miss: true, lane: -1 });
  attack(-190, course + 74, 227.8, { miss: true, lane: 2 });
  attack(210, course - 62, 224.9, { miss: true });
  attack(-200, course - 78, 226.5, { miss: true, lane: 1 });
  attack(230, course - 50, 228.2, { miss: true, lane: -2 });

  for (let i = 0; i < 4; i++)
    torpedoAttack(
      stage,
      'kateT',
      yorktown,
      [200, -190, 220, -220][i],
      [-60, -72, -50, -84][i] + poseAt(yorktown, 228).yaw / DEG,
      227.6 + i * 0.8,
      { miss: true, lane: i - 1.5, distance: 700 },
    );
  [
    [228, 130, -46, 1],
    [229.4, 86, -13],
    [229.9, -70, 40, 1],
    [230.4, 10, 13],
    [231.2, -110, -44, 1],
    [231.9, 60, 50, 1],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(
      stage,
      'val',
      positionOn(lexington, time, forward, starboard, miss ? 0 : starboard > 9 ? 40 : 20),
      time,
      20 + i * 21,
      { miss, lane: (i % 3) - 1, strength: 1.25, splashHeight: 120 },
    ),
  );
  [
    [232.4, 70, -48, 1],
    [233.3, -60, 50, 1],
    [234.2, 6, 2],
    [235, 100, 40, 1],
    [235.8, -100, -42, 1],
    [236.6, 30, 54, 1],
  ].forEach(([time, forward, starboard, miss], i) => {
    const flight = diveBomb(
      stage,
      'val',
      positionOn(yorktown, time, forward, starboard, miss ? 0 : 18),
      time,
      60 + i * 17,
      { miss, lane: (i % 3) - 1, strength: 1.25, splashHeight: 130 },
    );

    if (i === 2) trackedFlights.yorktownDiver = flight;
  });

  burnShip(lexington, { t0: 229.5, t1: 252, at: [86, -10, 17], smoke: 0.85, fire: 1.2 });
  burnShip(lexington, { t0: 230.5, t1: 252, at: [10, 13, 38], smoke: 0.8, fire: 0.8 });
  burnShip(yorktown, { t0: 234.3, t1: 252, until: 247, at: [6, 0, 18], smoke: 1.15, fire: 1.1 });

  // 直掩機と零戦
  addFlight(
    stage,
    'f4f',
    [
      pos(-1700, 600, 900),
      pos(-600, 300, 760),
      pos(500, 500, 900),
      pos(1300, -200, 1300),
      pos(400, -1200, 1100),
      pos(-900, -900, 800),
    ],
    219,
    238,
    { scale: 2.1, formation: vFormation(2, 54, 5) },
  );
  addFlight(
    stage,
    'zero',
    [
      pos(-1500, 700, 860),
      pos(-420, 330, 730),
      pos(660, 470, 900),
      pos(1380, -330, 1330),
      pos(300, -1230, 1080),
      pos(-1000, -800, 760),
    ],
    218.5,
    237.5,
    { scale: 2.1 },
  );
  addFlight(
    stage,
    'zero',
    [pos(1800, 2300, 1200), pos(700, 1700, 900), pos(-500, 1300, 800), pos(-1700, 1700, 1100)],
    224,
    238,
    { scale: 2.1, formation: vFormation(3, 50, 4) },
  );

  shootDown(
    stage,
    'kateT',
    [pos(1700, 1100, 90), pos(1300, 880, 60), pos(1000, 720, 46), pos(760, 600, 0)],
    220.4,
    224.8,
    { burnFrom: 0.3 },
  );
  shootDown(
    stage,
    'val',
    [pos(-900, 900, 1100), pos(-420, 420, 760), pos(60, 0, 360), pos(330, -220, 0)],
    229.6,
    235.2,
    { burnFrom: 0.2 },
  );
  shootDown(
    stage,
    'sbd',
    [pos(1300, -900, 420), pos(860, -620, 300), pos(430, -300, 140), pos(120, -120, 0)],
    223.2,
    227.6,
  );

  addOilSlick(stage, positionOn(lexington, 234), 210, 227, 900, 20);

  addAntiAirGuns(stage, [
    [lexington, 221, 238, 46],
    [yorktown, 222, 239, 40],
    [shipById.U0, 221, 238, 18],
    [shipById.U1, 221, 238, 18],
    [shipById.U5, 222, 239, 18],
    [shipById.U2, 221, 238, 12],
  ]);
  addFlak(stage, [100, -200, 560], { t0: 221, t1: 239, count: 300, area: [1400, 320, 1200] });
  addFlak(stage, [0, 1800, 520], { t0: 222, t1: 239, count: 180, area: [1000, 280, 900] });

  for (let i = 0; i < 4; i++) {
    addFlight(
      stage,
      i % 2 ? 'f4f' : 'sbdN',
      [
        pos(-2300 - i * 500, 1500, 420),
        pos(-1500 - i * 300, 700, 300),
        pos(-500, 60, 170),
        pos(300, -260, 110),
        pos(560, -560, 70),
        pos(430, -880, 48),
      ],
      238 + i * 3.2,
      250 + i * 3.2,
      { scale: 1.7 },
    );
  }

  addClouds(stage, [0, 4000, 2400], { area: [14000, 200, 6000], count: 50, sizeFrom: 700, sizeTo: 1700, opacity: 0.5 });
}
