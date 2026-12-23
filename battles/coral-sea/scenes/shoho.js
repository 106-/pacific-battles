/* 祥鳳 */
import { clamp, pos } from '../../../shared/math.js';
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
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addOilSlick, addRipple } from '../../../shared/world/effects/water-surface.js';
import { japanese } from '../ships.js';

export function buildShoho() {
  const stage = stages.shoho;
  const period = [104, 134];

  const shoho = (shipById.SHO = addWakeAndTrail(
    addShip(
      stage,
      'SHO',
      'shoho',
      japanese({
        name: '軽空母 祥鳳',
        length: 205,
        labelHeight: 34,
        fate: '沈没',
        fateAt: 133.4,
        path: path([-560, 220], [-200, 130], [90, -60], [210, -340], [160, -590], [10, -740]),
        pathTime: period,
        poses: poses(
          [117.4, 0, 0, 0],
          [121, 4, 0.3, 0],
          [125, 9, 1.6, -0.6],
          [129, 13, 4, -1.2],
          [132, 19, 7.5, -3],
          [134.6, 26, 16, -7],
          [137.6, 34, 48, -15],
        ),
        wakeStrength: (time) => clamp((131 - time) / 8),
      }),
    ),
    205,
    18.2,
    104,
    128,
  ));
  [
    ['aoba', '重巡 青葉', -900, 900, -300, -700],
    ['aoba', '重巡 衣笠', 500, 900, 1200, 200],
    ['aoba', '重巡 加古', -1300, -600, -700, -1700],
    ['aoba', '重巡 古鷹', 900, -600, 900, -1700],
    ['jpdd', '駆逐艦 漣', 300, 1500, 900, 900],
  ].forEach(([model, name, x, y, x2, y2], i) =>
    addWakeAndTrail(
      addShip(
        stage,
        'E' + i,
        model,
        japanese({
          name,
          length: model === 'aoba' ? 185 : 118,
          path: path([x, y], [(x + x2) / 2 + 120, (y + y2) / 2], [x2, y2]),
          pathTime: [102, 142],
        }),
      ),
      model === 'aoba' ? 185 : 118,
      model === 'aoba' ? 17.6 : 10.8,
      102,
      138,
    ),
  );

  [
    [113.6, 60, 40, 1],
    [114.6, -70, -34, 1],
    [115.6, 20, 44, 1],
    [117.4, -30, 0],
    [118.1, 34, 3],
  ].forEach(([time, forward, starboard, miss], i) => {
    const flight = diveBomb(
      stage,
      'sbd',
      positionOn(shoho, time, forward, starboard, miss ? 0 : 16),
      time,
      70 + i * 16,
      {
        miss,
        lane: i - 2,
        strength: 1.3,
      },
    );
    if (time === 115.6) trackedFlights.shohoDiver = flight;
  });
  [
    [120.4, -40, 38],
    [121, 10, 52],
    [121.5, 50, 30],
    [122.4, -70, -140],
    [123.2, 24, -128],
  ].forEach(([time, forward, az], i) =>
    torpedoAttack(stage, 'tbd', shoho, forward, az, time, {
      halfBeam: 10,
      lane: (i % 3) - 1,
      splashHeight: 120,
      run: 5,
    }),
  );
  torpedoAttack(stage, 'tbd', shoho, -10, 64, 121.8, { miss: true, lane: 2 });
  torpedoAttack(stage, 'tbd', shoho, 60, -150, 124.4, { miss: true, lane: -2 });
  for (let i = 0; i < 13; i++) {
    const t = 125.2 + i * 0.42;
    const m = i % 5 === 3;

    diveBomb(
      stage,
      'sbd',
      positionOn(shoho, t, -75 + ((i * 53) % 150), m ? 36 : ((i * 7) % 9) - 4, m ? 0 : 15),
      t,
      100 + i * 9,
      { miss: m, lane: (i % 5) - 2, strength: 1.1 + 0.2 * (i % 3) },
    );
  }
  torpedoAttack(stage, 'tbd', shoho, -50, -70, 129.4, { halfBeam: 10, run: 5 });
  torpedoAttack(stage, 'tbd', shoho, 30, -84, 130, { halfBeam: 10, run: 5 });

  burnShip(shoho, { t0: 117.5, t1: 134, until: 135, at: [-30, 0, 17], smoke: 1.3, fire: 1.5 });
  burnShip(shoho, { t0: 118.2, t1: 134, until: 134.4, at: [34, 0, 17], smoke: 1, fire: 1.3 });
  burnShip(shoho, {
    t0: 125.6,
    t1: 134,
    until: 135.4,
    at: [0, 0, 14],
    smoke: 2.6,
    fire: 2.6,
    count: 380,
    life: 19,
    rise: 520,
    sizeTo: 300,
    spread: 80,
    heat: 0.8,
  });
  burnShip(shoho, { t0: 127, t1: 134, until: 134, at: [-64, 0, 15], smoke: 1.6, fire: 2 });
  addOilSlick(stage, positionOn(shoho, 133), 260, 124, 900, 16);
  addParticles(stage, positionOn(shoho, 134), {
    motion: MOTION.burst,
    t0: 133.6,
    t1: 133.6,
    duration: 1.6,
    life: 6,
    rise: 60,
    spread: 60,
    sizeFrom: 26,
    sizeTo: 90,
    count: 200,
    heat: 0,
    opacity: 0.7,
    colA: '#c9cfcf',
    colB: '#9aa5a6',
  });

  addRipple(stage, positionOn(shoho, 134), 134, 260);

  for (let i = 0; i < 3; i++)
    addFlight(
      stage,
      'sbd',
      [
        pos(-4200, 2700 + i * 160, 2700),
        pos(-2000, 1900 + i * 150, 2700),
        pos(300, 1700 + i * 130, 2750),
        pos(3000, 2200, 2800),
      ],
      105 + i * 0.6,
      121 + i * 0.6,
      { scale: 2.2, formation: vFormation(6, 46, 3) },
    );
  addFlight(
    stage,
    'zero',
    [pos(-1500, -900, 700), pos(-300, 200, 620), pos(700, 700, 900), pos(1500, -300, 1400), pos(300, -1500, 1100)],
    107,
    121,
    { scale: 2.2, formation: vFormation(2, 60, 4) },
  );
  addFlight(
    stage,
    'zero',
    [pos(1300, 1500, 1700), pos(500, 900, 1300), pos(-300, 300, 800), pos(-1200, -700, 600)],
    111,
    120,
    { scale: 2.2 },
  );

  shootDown(
    stage,
    'sbd',
    [pos(1000, 1300, 1300), pos(620, 800, 900), pos(330, 380, 420), pos(180, 120, 0)],
    113.5,
    119.6,
  );

  addAntiAirGuns(stage, [
    [shoho, 109, 126, 26],
    [shipById.E0, 109, 133, 12],
    [shipById.E1, 109, 133, 12],
    [shipById.E2, 109, 133, 12],
    [shipById.E3, 109, 133, 12],
  ]);
  addFlak(stage, [50, -200, 760], { t0: 109, t1: 132, count: 240, area: [1300, 380, 1200] });

  addClouds(stage, [0, 1500, 1900], { area: [11000, 220, 8000], count: 70, sizeFrom: 600, sizeTo: 1600, opacity: 0.6 });
}
