/* 翔鶴と瑞鶴 */
import { pos } from '../../../shared/math.js';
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
import { addShip, addWakeAndTrail, path, poses, positionOn, shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSquall } from '../../../shared/world/effects/squall.js';
import { japanese } from '../ships.js';

export function buildShokaku() {
  const stage = stages.shokaku;
  const period = [183, 217];

  const shokaku = addShip(
    stage,
    'SK',
    'shokaku',
    japanese({
      name: '翔鶴',
      length: 257,
      labelHeight: 50,
      fate: '発着艦不能',
      fateAt: 199,
      path: path(
        [-620, -160],
        [-260, -80],
        [80, -120],
        [330, -330],
        [400, -620],
        [260, -880],
        [-20, -1040],
        [-320, -1180],
      ),
      pathTime: period,
      poses: poses([195, 0, 0, 0], [198, 1.2, 0.4, -0.4], [216, 1.5, 0.6, -0.6]),
    }),
  );
  addWakeAndTrail(shokaku, 257, 26, 183, 217);
  addWakeAndTrail(
    addShip(
      stage,
      'ZK',
      'shokaku',
      japanese({
        name: '瑞鶴',
        length: 257,
        labelHeight: 50,
        path: path([380, 1150], [900, 1240], [1500, 1330], [2300, 1420]),
        pathTime: [183, 207],
      }),
    ),
    257,
    26,
    183,
    207,
  );
  [
    ['myoko', '重巡 妙高', -300, 560, 520, 320],
    ['myoko', '重巡 羽黒', -900, -900, -350, -1700],
    ['jpdd', null, 520, -160, 1050, -700],
    ['jpdd', null, -500, 300, 150, -60 + 300],
    ['jpdd', null, 1000, 900, 1700, 980],
  ].forEach(([model, name, x, y, x2, y2], i) =>
    addWakeAndTrail(
      addShip(
        stage,
        'J' + i,
        model,
        japanese({
          name,
          length: model === 'myoko' ? 204 : 118,
          labelHeight: model === 'myoko' ? 46 : 28,
          path: path([x, y], [(x + x2) / 2 + 60, (y + y2) / 2], [x2, y2]),
          pathTime: period,
        }),
      ),
      model === 'myoko' ? 204 : 118,
      model === 'myoko' ? 19.5 : 10.8,
      183,
      217,
    ),
  );

  addSquall(stage, pos(1750, 1350), 950, 1000);
  addClouds(stage, [1750, 1350, 980], {
    area: [900, 70, 900],
    count: 46,
    sizeFrom: 500,
    sizeTo: 1100,
    opacity: 0.95,
    colA: '#6d777c',
    colB: '#6d777c',
  });
  addClouds(stage, [0, 0, 1020], {
    area: [7000, 90, 6000],
    count: 190,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.9,
    colA: '#98a2a6',
    colB: '#98a2a6',
  });

  [
    [192.6, 40, -60, 1],
    [193.6, -80, 44, 1],
    [195.2, 112, -4],
    [196.2, 0, 66, 1],
    [197, -46, 3],
    [197.9, 60, 48, 1],
    [198.8, -120, -40, 1],
  ].forEach(([time, forward, starboard, miss], i) => {
    const flight = diveBomb(
      stage,
      'sbd',
      positionOn(shokaku, time, forward, starboard, miss ? 0 : 20),
      time,
      70 + i * 13,
      { miss, lane: (i % 3) - 1, strength: 1.6, splashHeight: 125 },
    );

    if (i === 2) trackedFlights.shokakuDiver = flight;
  });
  for (let i = 0; i < 5; i++)
    torpedoAttack(
      stage,
      'tbd',
      shokaku,
      [190, -210, 230, -180, 260][i],
      [-38, -30, -22, -46, -14][i],
      199.6 + i * 0.7,
      { miss: true, lane: i - 2, distance: 780, run: 6 },
    );
  [
    [205.8, -60, -70, 1],
    [207, -104, 2],
    [208, 20, 58, 1],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(stage, 'sbd', positionOn(shokaku, time, forward, starboard, miss ? 0 : 20), time, 150 + i * 14, {
      miss,
      lane: i - 1,
      strength: 1.6,
      splashHeight: 125,
    }),
  );

  burnShip(shokaku, { t0: 195.3, t1: 216, until: 212.5, at: [112, 0, 17], smoke: 1.7, fire: 2, count: 260, rise: 240 });
  burnShip(shokaku, { t0: 197.1, t1: 216, until: 210, at: [-46, 0, 20], smoke: 1.1, fire: 1.4 });
  burnShip(shokaku, { t0: 207.1, t1: 216, until: 211.5, at: [-104, 0, 20], smoke: 1.4, fire: 1.7 });

  addFlight(
    stage,
    'zero',
    [pos(-1400, 900, 850), pos(-300, 200, 700), pos(500, -700, 760), pos(1300, -300, 900)],
    188,
    200,
    { scale: 2.1, formation: vFormation(3, 50, 4) },
  );
  addFlight(
    stage,
    'zero',
    [pos(900, -1500, 500), pos(300, -700, 380), pos(-500, -200, 520), pos(-1500, 500, 800)],
    197,
    209,
    { scale: 2.1, formation: vFormation(2, 50, 4) },
  );

  shootDown(
    stage,
    'sbd',
    [pos(700, 300, 900), pos(480, -60, 560), pos(300, -380, 240), pos(210, -520, 0)],
    197.6,
    202.4,
  );

  addAntiAirGuns(stage, [
    [shokaku, 190, 209, 34],
    [shipById.J0, 190, 209, 18],
    [shipById.J1, 190, 209, 18],
  ]);
  addFlak(stage, [100, -450, 560], { t0: 190, t1: 209.5, count: 200, area: [1100, 260, 1000] });
}
