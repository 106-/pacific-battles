/* 第二夜。近藤艦隊とリー少将の戦艦部隊が、サボ島のそばでぶつかる */
import { pos } from '../../../shared/math.js';
import { addClouds, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { path, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import {
  addShellSplash,
  addStarShell,
  bombard,
  every,
  fireSalvo,
  GUNS,
  random,
  trackWithSearchlight,
} from '../gunfire.js';
import { addRadarPulses } from '../radar.js';
import { addFormation, addSailingShip, frame } from '../ships.js';

const MAIN_GUNS = {
  ...GUNS.battleship,
  shells: 9,
  turrets: [66, 46, -56],
  flashSize: 96,
  isBright: true,
  strength: 1,
};

export function buildSecondNight() {
  buildKondoFleet();
  buildLeeFleet();
  buildSavo();
  buildSouthDakota();
  buildDuel();
  buildEscape();
  buildCapsizing();
}

const addDuskClouds = (stage, center) =>
  addClouds(stage, center, {
    area: [20000, 240, 7000],
    count: 70,
    sizeFrom: 900,
    sizeTo: 2300,
    opacity: 0.6,
    colA: '#8a6a6c',
    colB: '#8a6a6c',
  });

function buildKondoFleet() {
  const stage = stages.kondo;
  addFormation(stage, { origin: [0, 0], heading: -80, distance: 190, period: [305, 320] }, [
    ['ATK', 'atago', 640, 0, '重巡 愛宕（旗艦）'],
    ['TKK', 'atago', 60, 20, '重巡 高雄'],
    ['KIA', 'kongo', -560, 0, '戦艦 霧島'],
    ['NGK', 'nagara', 1250, 0, '軽巡 長良'],
    ['K1', 'jpdd', 800, -560],
    ['K2', 'jpdd', 200, -620],
    ['K3', 'jpdd', -400, -560],
    ['K4', 'jpdd', 760, 560],
    ['K5', 'jpdd', 160, 620],
    ['K6', 'jpdd', -440, 580],
  ]);
  addDuskClouds(stage, [-6000, -3000, 1500]);
}

function buildLeeFleet() {
  const stage = stages.lee;
  addFormation(stage, { origin: [0, 0], heading: 40, distance: 190, period: [317, 332] }, [
    ['WLA', 'ddus', 1360, 0, '駆逐艦 ウォーク'],
    ['BNA', 'ddus', 1060, 0, '駆逐艦 ベンハム'],
    ['PRA', 'ddus2', 760, 0, '駆逐艦 プレストン'],
    ['GWA', 'ddus2', 460, 0, '駆逐艦 グウィン'],
    ['WAA', 'washington', 0, 0, '戦艦 ワシントン（旗艦）'],
    ['SDA', 'sodak', -560, 10, '戦艦 サウスダコタ'],
  ]);
  addDuskClouds(stage, [-7000, 2000, 1500]);
}

/** 川内への砲撃と、サボ島の陰から現れた綾波と長良の隊。米駆逐艦は4隻とも戦えなくなる */
function buildSavo() {
  const stage = stages.savo;
  const HEADING = 172;
  const at = frame([-13500, 3600], HEADING);
  const period = [329, 367];
  const line = (id, model, forward, name, options) =>
    addSailingShip(stage, id, model, straightPath(...at(forward), HEADING, 400), period, { name, ...options });

  const walke = line('WLK', 'ddus', 1420, '駆逐艦 ウォーク', {
    fate: '沈没',
    fateAt: 357,
    pace: slowToStop(0.57, 0.06, 7),
    poses: poses([350.6, 0, 0, 0], [352, 5, 1.6, -5], [357, 14, 8, -14], [362, 26, 32, -38]),
  });
  const benham = line('BEN', 'ddus', 1110, '駆逐艦 ベンハム', {
    fate: '大破',
    fateAt: 354,
    pace: slowToStop(0.62, 0.1, 6),
    poses: poses([352.4, 0, 0, 0], [354, 3, 1.4, -2.4]),
  });
  const preston = line('PRE', 'ddus2', 800, '駆逐艦 プレストン', {
    fate: '沈没',
    fateAt: 355.6,
    pace: slowToStop(0.55, 0.07, 7),
    poses: poses([349, 0, 0, 0], [354, 9, 1.8, 2], [356.4, 34, 6, 9], [359.6, 74, 24, 26]),
  });
  const gwin = line('GWI', 'ddus2', 490, '駆逐艦 グウィン', {
    fate: '損傷',
    fateAt: 353,
    poses: poses([351, 0, 0, 0], [352, 2, 0.4, 0.4]),
  });
  const washington = line('WAB', 'washington', -160, '戦艦 ワシントン');
  line('SDS', 'sodak', -740, '戦艦 サウスダコタ');

  buildSendai(stage, at, washington);

  const enemy = (id, model, name, points, options) =>
    addSailingShip(stage, id, model, path(...points.map(([x, y]) => [-13500 + x, 3600 + y])), period, {
      name,
      ...options,
    });
  const ayanami = enemy(
    'AYA',
    'jpdd',
    '駆逐艦 綾波',
    [
      [-420, 2500],
      [-640, 2000],
      [-980, 1600],
      [-1300, 1420],
    ],
    {
      fate: '炎上',
      fateAt: 360.4,
      pace: slowToStop(0.8, 0.12, 6),
      poses: poses([359.4, 0, 0, 0], [361, 6, 0.8, -0.6], [365, 12, 1.8, -1.2]),
    },
  );
  const nagara = enemy('NGS', 'nagara', '軽巡 長良', [
    [-3500, 2000],
    [-2950, 1880],
    [-2450, 1700],
    [-2050, 1480],
  ]);
  const followers = [
    enemy('SRS', 'jpdd', '駆逐艦 白雪', [
      [-3850, 2090],
      [-3300, 1990],
      [-2800, 1830],
      [-2380, 1640],
    ]),
    enemy('HTS', 'jpdd', null, [
      [-4180, 2160],
      [-3630, 2090],
      [-3130, 1950],
      [-2700, 1780],
    ]),
    enemy('SMS', 'jpdd', null, [
      [-4500, 2230],
      [-3950, 2170],
      [-3450, 2050],
      [-3000, 1900],
    ]),
  ];

  for (const [attacker, target, from, interval, count, options] of [
    [walke, ayanami, 341, 1.15, 8, { hits: 0 }],
    [benham, ayanami, 341.4, 1.2, 9, { hits: 5 }],
    [preston, nagara, 341.8, 1.2, 6, { hits: 6 }],
    [gwin, ayanami, 342.2, 1.35, 7, { hits: 0 }],
    [nagara, preston, 343.4, 1.25, 9, { hits: 2, guns: 'cruiser', blast: 1 }],
    [ayanami, walke, 343.8, 1.1, 7, { hits: 3 }],
    [ayanami, preston, 351, 1, 7, { hits: 2, blast: 0.8 }],
    [followers[0], walke, 344.4, 1.05, 8, { hits: 3, blast: 0.7 }],
    [followers[1], gwin, 345, 1.2, 7, { hits: 5, blast: 0.8 }],
    [nagara, walke, 354.6, 1.4, 3, { hits: 1, guns: 'cruiser' }],
  ])
    bombard(attacker, target, every(from, interval, count), { flightTime: 1.1, apex: 40, ...options });

  launchTorpedo(stage, positionOn(nagara, 343), walke, 34, 350.6, 7.4, { halfBeam: 6, splashHeight: 140 });
  launchTorpedo(stage, positionOn(nagara, 343.4), walke, 170, 350.4, 7, { miss: true });
  launchTorpedo(stage, positionOn(followers[0], 344), benham, 48, 352.4, 8, { halfBeam: 6, splashHeight: 130 });
  launchTorpedo(stage, positionOn(ayanami, 346), preston, 150, 353, 7, { miss: true });
  explode(stage, positionOn(walke, 350.8, 30, 0, 8), 350.8, 2.6);
  explode(stage, positionOn(preston, 355.4, -10, 0, 9), 355.4, 2.8);

  burnShip(preston, { t0: 346.6, t1: 367, until: 358.4, at: [-4, 0, 10], smoke: 1.1, fire: 1.5, heat: 1 });
  burnShip(preston, { t0: 349.4, t1: 367, until: 358, at: [-34, 0, 8], smoke: 1, fire: 1.3, heat: 1 });
  burnShip(walke, { t0: 350.7, t1: 367, until: 360, at: [22, 0, 9], smoke: 1.2, fire: 1.6, heat: 1 });
  burnShip(benham, { t0: 352.6, t1: 367, at: [44, 0, 8], smoke: 0.6, fire: 0.7 });
  burnShip(gwin, { t0: 351.4, t1: 367, at: [-20, 0, 8], smoke: 0.6, fire: 0.7 });
  fireGlows.push(
    { stage, t0: 346.8, t1: 350.4, positionAt: (time) => positionOn(preston, time, 0, 0, 40), intensity: 8000 },
    { stage, t0: 350.6, t1: 353.4, positionAt: (time) => positionOn(walke, time, 20, 0, 40), intensity: 9000 },
    { stage, t0: 353.4, t1: 358.8, positionAt: (time) => positionOn(preston, time, 0, 0, 40), intensity: 9500 },
    { stage, t0: 359.3, t1: 367, positionAt: (time) => positionOn(ayanami, time, 0, 0, 40), intensity: 9000 },
  );
  addOilSlick(stage, positionOn(preston, 356), 180, 354, 900, 8);
  addStarShell(stage, pos(-13500 - 1150, 3600 + 1000, 420), 344.4, 358, { glow: 0 });

  // ワシントンの副砲が綾波を捉える
  bombard(washington, ayanami, every(357.6, 1.05, 7), {
    guns: 'cruiser',
    hits: 2,
    blast: 1.2,
    flightTime: 1.1,
    apex: 46,
  });
  burnShip(ayanami, { t0: 359.2, t1: 367, at: [4, 0, 9], smoke: 1.1, fire: 1.5, heat: 1 });
  burnShip(ayanami, { t0: 360.8, t1: 367, at: [-30, 0, 7], smoke: 0.9, fire: 1.2, heat: 1 });
}

/** レーダーで撃たれ、煙幕を張って引き返す川内 */
function buildSendai(stage, at, washington) {
  const [x, y] = at(-1500, 2500);
  const sendai = addSailingShip(
    stage,
    'SEN',
    'nagara',
    path([x - 260, y - 120], [x - 60, y - 40], [x + 110, y + 90], [x + 170, y + 270]),
    [329, 344],
    { name: '軽巡 川内' },
  );
  addSailingShip(stage, 'SKN', 'jpdd', path([x + 80, y + 330], [x + 250, y + 400], [x + 380, y + 560]), [329, 344], {
    name: '駆逐艦 敷波',
  });
  addRadarPulses(washington, 330.4, 333.4, { radius: 3400, interval: 1 });
  for (let i = 0; i < 5; i++) {
    const time = 332 + i * 1.75;
    const landing = positionOn(sendai, time + 1.9, -60 + i * 36, i % 2 ? 92 : -84);
    fireSalvo(stage, washington, landing, time, { ...MAIN_GUNS, flightTime: 1.9, apex: 190, scatter: 70 });
    for (let j = 0; j < 3; j++) {
      const point = landing.clone().add(new THREE.Vector3((random() - 0.5) * 90, 0, (random() - 0.5) * 90));
      addShellSplash(stage, point, time + 1.95 + j * 0.1, 150, 1.3);
    }
  }
  addSmoke(
    stage,
    Array.from({ length: 8 }, (_, i) => positionOn(sendai, 334 + i * 1.2, -60, 0, 8)),
    334,
    343,
    0.9,
    { pathTime: [334, 342.4], heat: 0, colA: '#4c545c', colB: '#343a42', count: 240, rise: 34, opacity: 0.6 },
  );
}

/** 停電したまま、燃える駆逐艦を背に浮かび上がり、探照灯に照らされる */
function buildSouthDakota() {
  const stage = stages.southDakota;
  const HEADING = 165;
  const at = frame([-15500, 3600], HEADING);
  const period = [364, 391];
  const sail = (id, model, name, forward, starboard, distance = 260) =>
    addSailingShip(stage, id, model, straightPath(...at(forward, starboard), HEADING, distance), period, { name });

  const southDakota = sail('SDB', 'sodak', '戦艦 サウスダコタ', 0, 0);
  sail('WAS', 'washington', '戦艦 ワシントン', 160, -1050);
  const takao = sail('TKB', 'atago', '重巡 高雄', 560, 1250, 290);
  const atago = sail('ATB', 'atago', '重巡 愛宕', 1120, 1290, 290);
  const kirishima = sail('KIB', 'kongo', '戦艦 霧島', -60, 1330, 290);
  sail('ASB', 'jpdd', null, 1600, 1150, 300);

  // 燃える米駆逐艦
  [
    ['WK1', 'ddus2', 330, -330, 30, -9],
    ['WK2', 'ddus', -120, -420, 70, 7],
    ['WK3', 'ddus2', -620, -360, 110, 10],
  ].forEach(([id, model, forward, starboard, heading, roll], i) => {
    const wreck = addSailingShip(stage, id, model, straightPath(...at(forward, starboard), heading, 6), period, {
      name: i === 1 ? '燃える米駆逐艦' : null,
      poses: poses([0, roll, 2.2, -2], [1, roll, 2.2, -2]),
      wakeStrength: () => 0,
    });
    burnShip(wreck, { t0: 350, t1: 391, at: [16, 0, 9], smoke: 1.2, fire: 1.9, heat: 1.1 });
    burnShip(wreck, { t0: 351, t1: 391, at: [-22, 0, 7], smoke: 1, fire: 1.6, heat: 1.1 });
  });
  fireGlows.push({
    stage,
    t0: 360,
    t1: 377.9,
    positionAt: () => pos(...at(-120, -420), 60),
    intensity: 2.6e4,
  });

  trackWithSearchlight(takao, southDakota, 377.9, 391, { at: [20, 0, 14], sweepFrom: 26, width: 66, glow: 7600 });
  trackWithSearchlight(atago, southDakota, 378.7, 391, { at: [40, 0, 14], sweepFrom: -22, width: 60, glow: 0 });
  trackWithSearchlight(kirishima, southDakota, 379.3, 391, { at: [-20, 0, 14], sweepFrom: 24, width: 66, glow: 0 });
  bombard(kirishima, southDakota, every(380.2, 2.1, 5), { guns: 'battleship', hits: 1, at: [-20, 40], blast: 1.2 });
  bombard(takao, southDakota, every(379.6, 1.05, 9), {
    guns: 'cruiser',
    hits: 2,
    at: [-60, 50],
    blast: 0.9,
    splash: 80,
  });
  bombard(atago, southDakota, every(380, 1.15, 8), { guns: 'cruiser', hits: 2, at: [-40, 60], blast: 0.9, splash: 80 });
  bombard(southDakota, kirishima, [383.6, 387.2], { guns: 'battleship', hits: 0, splash: 120 });
  launchTorpedo(stage, positionOn(atago, 379), southDakota, 190, 386, 7, { miss: true });
  launchTorpedo(stage, positionOn(takao, 379.4), southDakota, -210, 386.6, 7, { miss: true });

  burnShip(southDakota, { t0: 381, t1: 391, at: [14, 0, 26], smoke: 0.7, fire: 0.9, heat: 1 });
  burnShip(southDakota, { t0: 382.6, t1: 391, at: [-26, 0, 16], smoke: 0.6, fire: 0.9, heat: 1 });
  burnShip(southDakota, { t0: 384.8, t1: 391, at: [40, 0, 12], smoke: 0.5, fire: 0.8, heat: 1 });
}

/** 気づかれずに近づいたワシントンが、霧島を撃つ */
function buildDuel() {
  const stage = stages.duel;
  const HEADING = 160;
  const at = frame([-17600, 3400], HEADING);
  const period = [388, 422];
  const washington = addSailingShip(stage, 'WAC', 'washington', straightPath(...at(0, 0), HEADING, 330), period, {
    name: '戦艦 ワシントン',
  });
  const kirishima = addSailingShip(
    stage,
    'KIC',
    'kongo',
    path(at(170, 1150), at(330, 1160), at(480, 1140), at(590, 1060), at(620, 940), at(560, 840)),
    period,
    {
      name: '戦艦 霧島',
      fate: '舵を損傷',
      fateAt: 411.6,
      poses: poses([401, 0, 0, 0], [404, 3, 0.4, 0], [411, 6, 1.4, 0.6], [421, 10, 2.2, 0.9]),
    },
  );
  const southDakota = addSailingShip(stage, 'SDC', 'sodak', straightPath(...at(1250, 60), HEADING, 330), period, {
    name: '戦艦 サウスダコタ',
  });
  const takao = addSailingShip(stage, 'TKC', 'atago', straightPath(...at(880, 1330), HEADING, 380), period, {
    name: '重巡 高雄',
  });
  addSailingShip(stage, 'ATC', 'atago', straightPath(...at(1420, 1400), HEADING, 380), period, { name: '重巡 愛宕' });

  trackWithSearchlight(kirishima, southDakota, 388, 402.4, { width: 66, glow: 0 });
  trackWithSearchlight(takao, southDakota, 388, 409, { width: 60, glow: 0 });
  bombard(kirishima, southDakota, [391.4, 393.8, 396.4], { guns: 'battleship', hits: 2, flightTime: 1.1 });
  bombard(takao, southDakota, every(390.4, 1.6, 9), { guns: 'cruiser', hits: 3, flightTime: 1.1 });
  burnShip(southDakota, { t0: 386, t1: 422, at: [14, 0, 24], smoke: 0.7, fire: 1, heat: 1 });

  // 40センチ砲の斉射。水柱のあいだに命中が混じる
  [400, 402.3, 404.6, 406.9, 409.2].forEach((time, i) => {
    const landsAt = time + 1.15;
    fireSalvo(stage, washington, positionOn(kirishima, landsAt, 0, 0, 12), time, {
      ...MAIN_GUNS,
      flightTime: 1.15,
      apex: 58,
      scatter: 90,
    });
    [30, -46, 74].slice(0, i === 0 ? 1 : 3).forEach((forward, j) => {
      const point = positionOn(kirishima, landsAt + j * 0.12, forward - i * 7, (random() - 0.5) * 8, 14);
      explode(stage, point, landsAt + j * 0.12, 0.9 + random() * 0.5);
    });
    addShellSplash(stage, positionOn(kirishima, landsAt, 95 - i * 30, 58), landsAt, 150, 1.3);
    addShellSplash(stage, positionOn(kirishima, landsAt, -90 + i * 26, -64), landsAt + 0.1, 150, 1.3);
  });
  bombard(washington, kirishima, every(401, 0.8, 13), { hits: 2, guns: 'cruiser', flightTime: 1.1, apex: 50 });
  bombard(kirishima, washington, [404, 407.6], {
    guns: 'battleship',
    hits: 0,
    splash: 140,
    flightTime: 1.15,
    apex: 60,
  });

  burnShip(kirishima, { t0: 401.2, t1: 422, at: [26, 0, 24], smoke: 1.3, fire: 1.7, count: 250, heat: 1.1 });
  burnShip(kirishima, { t0: 403.6, t1: 422, at: [-14, 0, 18], smoke: 1.2, fire: 1.5, count: 230, heat: 1 });
  burnShip(kirishima, { t0: 406, t1: 422, at: [-62, 0, 12], smoke: 1.1, fire: 1.4, heat: 1 });
  fireGlows.push({
    stage,
    t0: 401.4,
    t1: 422,
    positionAt: (time) => positionOn(kirishima, time, 0, -46, 56),
    intensity: 1.4e4,
  });
}

/** 1隻で北西へ進むワシントン。魚雷は当たらず、近藤艦隊は北へ引き返す */
function buildEscape() {
  const stage = stages.escape;
  const heading = 138;
  const at = frame([0, 0], heading);
  const period = [419, 435];
  const washington = addSailingShip(stage, 'WAD', 'washington', straightPath(...at(0, 0), heading, 330), period, {
    name: '戦艦 ワシントン',
  });
  const [atago, takao] = [
    ['ATD', '重巡 愛宕', 980, 1180],
    ['TKD', '重巡 高雄', 420, 1330],
  ].map(([id, name, forward, starboard]) =>
    addSailingShip(
      stage,
      id,
      'atago',
      path(
        at(forward - 60, starboard),
        at(forward + 90, starboard + 40),
        at(forward + 190, starboard + 170),
        at(forward + 200, starboard + 360),
      ),
      period,
      { name },
    ),
  );
  const chaser = addSailingShip(stage, 'OYD', 'jpdd', path(at(-1250, 620), at(-980, 470), at(-760, 420)), period, {
    name: '駆逐艦 親潮',
  });
  for (const [from, offset, time] of [
    [positionOn(atago, 420), 210, 425.4],
    [positionOn(atago, 420.4), -190, 426.4],
    [positionOn(takao, 420.6), 160, 428.2],
    [positionOn(takao, 421), -260, 427.4],
    [positionOn(chaser, 423), -230, 430.4],
  ])
    launchTorpedo(stage, from, washington, offset, time, 6.4, { miss: true, past: 900, fade: 6 });
  // 航跡の中で爆発する魚雷
  addShellSplash(stage, positionOn(washington, 426.8, -300, 20), 426.8, 170, 1.4);
  addShellSplash(stage, positionOn(washington, 429.6, -250, -60), 429.6, 160, 1.4);
  bombard(atago, washington, every(421, 1.7, 4), { guns: 'cruiser', hits: 0, splash: 90, flightTime: 1.2 });
}

function buildCapsizing() {
  const stage = stages.capsizing;
  const period = [431, 441];
  const kirishima = addSailingShip(stage, 'KID', 'kongo', straightPath(0, 0, 150, 12), period, {
    name: '戦艦 霧島',
    fate: '沈没',
    fateAt: 436.4,
    turn: 0,
    poses: poses(
      [431.6, 16, 3, -1.4],
      [433.4, 24, 4, -1.8],
      [435, 52, 6, -2.6],
      [436.6, 108, 9, -4],
      [438.4, 150, 20, -9],
    ),
    wakeStrength: () => 0,
  });
  const asagumo = addSailingShip(stage, 'ASD', 'jpdd', straightPath(-150, 330, 160, 24), period, {
    name: '駆逐艦 朝雲',
  });
  addSailingShip(stage, 'TZD', 'jpdd', straightPath(320, -310, 140, 20), period, { name: '駆逐艦 照月' });
  addSailingShip(stage, 'SMD', 'jpdd', straightPath(560, 380, 175, 30), period, { name: '駆逐艦 五月雨' });
  trackWithSearchlight(asagumo, kirishima, 430, 441, { mount: [10, 0, 16], at: [10, 0, 6], width: 40, glow: 1300 });
  burnShip(kirishima, { t0: 425, t1: 441, until: 436, at: [-20, 0, 12], smoke: 1.5, fire: 1.4, heat: 1 });
  burnShip(kirishima, { t0: 425, t1: 441, until: 436, at: [40, 0, 12], smoke: 1.2, fire: 1.1, heat: 1 });
  explode(stage, positionOn(kirishima, 436.2, -30, 0, 10), 436.2, 3);
  addOilSlick(stage, positionOn(kirishima, 436), 260, 425, 900, 10);
}
