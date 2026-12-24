/* 海に残された人々：漂う人たちと救助、霞と磯風の処分 */
import { clamp, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights } from '../../../shared/show/aircraft.js';
import { addClouds, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, path, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addLowClouds } from '../attack-parts.js';
import { fireSalvo } from '../gunfire.js';
import { addSailingShip, shipOptions } from '../ships.js';
import { addSwimmers } from '../swimmers.js';

export function buildAftermath() {
  buildSurvivors();
  buildScuttling();
}

function buildSurvivors() {
  const stage = stages.survivors;
  const period = [334, 353];
  const stopping = {
    pace: (progress) => 1 - (1 - progress) ** 2,
    wakeStrength: (time) => clamp((350 - time) / 12),
  };
  addSailingShip(stage, 'YKM', 'jpdd', path([420, 330], [260, 210], [130, 90]), period, {
    name: '駆逐艦 雪風',
    ...stopping,
  });
  addSailingShip(stage, 'FTM', 'akizuki', path([-620, 420], [-430, 270], [-260, 160]), period, {
    name: '駆逐艦 冬月',
    ...stopping,
  });
  addSailingShip(stage, 'HSM', 'jpdd', path([120, -900], [40, -700], [-60, -480]), period, {
    name: '駆逐艦 初霜',
    ...stopping,
  });
  addSwimmers(stage, pos(30, -20), 7, { count: 150, spread: 95 });
  addSwimmers(stage, pos(25, -66), 8, { count: 70, spread: 19 });
  addOilSlick(stage, pos(0, 0), 520, 250, 420, 30);
  addOilSlick(stage, pos(-200, 300), 380, 250, 420, 30);

  // 沈んだところに残る煙
  addSmoke(stage, pos(-520, 760, 10), 300, 354, 5, {
    count: 300,
    life: 26,
    rise: 1100,
    heat: 0,
    opacity: 0.6,
    colA: '#55504b',
  });

  // 海面を撃つ米軍機
  [
    [344.4, 60, 0],
    [345.6, 100, 46],
  ].forEach(([time, x, side], i) => {
    const flight = addFlight(
      stage,
      'f6f',
      [
        pos(x + 1900, 700 + side, 620),
        pos(x + 900, 330 + side, 260),
        pos(x + 200, 60 + side, 62),
        pos(x - 500, -200 + side, 90),
        pos(x - 2100, -760 + side, 480),
      ],
      time - 4.6,
      time + 4.6,
      { scale: 1.9, bank: 1.2 },
    );
    if (i === 0) trackedFlights.lastStrafer = flight;
    for (let j = 0; j < 9; j++)
      addSplash(stage, pos(x + 330 - j * 26, 118 - j * 9 + side), time - 1.4 + j * 0.1, 9, 0.15);
  });
  addLowClouds(stage, [0, 0], { opacity: 0.5 });
}

function buildScuttling() {
  const stage = stages.scuttling;
  // 夕方、冬月の魚雷で沈む霞
  const kasumi = addShip(
    stage,
    'KSN',
    'jpdd',
    shipOptions('jpdd', {
      name: '駆逐艦 霞',
      heading: 150,
      length: 118,
      visibleDuring: [0, 360.4],
      fate: '沈没',
      fateAt: 359.6,
      poses: poses([350, 5, 1.6, -0.8], [357.6, 5, 1.7, -0.8], [359, 16, 4, 3], [360.6, 40, 13, 12], [362, 50, 40, 20]),
    }),
  );
  const fuyutsuki = addSailingShip(stage, 'FTN', 'akizuki', path([360, -330], [430, -260], [500, -190]), [350, 364], {
    name: '駆逐艦 冬月',
    visibleDuring: [0, 360.4],
    wakeStrength: () => 0.4,
  });
  launchTorpedo(stage, positionOn(fuyutsuki, 353.6), kasumi, 4, 357.6, 4, { halfBeam: 6, splashHeight: 118 });
  addSmoke(stage, positionOn(kasumi, 0, -10, 0, 9), 330, 359, 0.9, { heat: 0.08 });
  addOilSlick(stage, positionOn(kasumi, 0), 190, 330, 420, 24);

  // 夜、雪風の手で沈む磯風
  const isokaze = addShip(
    stage,
    'ISN',
    'jpdd',
    shipOptions('jpdd', {
      name: '駆逐艦 磯風',
      heading: 20,
      length: 118,
      visibleDuring: [360.4, 400],
      fate: '沈没',
      fateAt: 365,
      poses: poses([360, 6, 2, 1.4], [363.4, 6, 2, 1.4], [365.4, 20, 6, 5], [367, 36, 16, 12]),
    }),
  );
  const yukikaze = addSailingShip(stage, 'YKN', 'jpdd', path([-250, -420], [-140, -400], [-30, -380]), [356, 372], {
    name: '駆逐艦 雪風',
    visibleDuring: [360.4, 400],
    wakeStrength: () => 0.4,
  });
  [361.2, 362.2].forEach((time, i) => {
    const target = positionOn(isokaze, 0, 14 - i * 34, 0, 7);
    fireSalvo(stage, yukikaze, target, time, {
      shells: 2,
      turrets: [36, -36],
      gunHeight: 9,
      gunLength: 9,
      flashSize: 34,
      flightTime: 0.6,
      apex: 6,
      scatter: 10,
    });
    explode(stage, target, time + 0.65, 0.8);
  });
  launchTorpedo(stage, positionOn(yukikaze, 360.2), isokaze, -6, 363.6, 3.4, { halfBeam: 6, splashHeight: 118 });
  explode(stage, positionOn(isokaze, 0, -10, 0, 8), 363.9, 2.2);
  burnShip(isokaze, { t0: 361.8, t1: 366, until: 370, at: [12, 0, 8], smoke: 1, fire: 1.2 });
  burnShip(isokaze, { t0: 363.8, t1: 366, until: 370, at: [-20, 0, 8], smoke: 1.4, fire: 1.6 });
  addClouds(stage, [0, 4200, 1500], {
    area: [15000, 240, 8000],
    count: 90,
    sizeFrom: 800,
    sizeTo: 2000,
    opacity: 0.55,
    colA: '#8c8a8c',
    colB: '#8c8a8c',
  });
}
