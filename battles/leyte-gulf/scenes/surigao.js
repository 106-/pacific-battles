/* スリガオ海峡 */
import { mix, pos } from '../../../shared/math.js';
import { addAntiAirGuns, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import {
  addShip,
  nearestProgress,
  path,
  poses,
  positionOn,
  shipById,
  slowToStop,
  straightPath,
} from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSearchlight } from '../../../shared/world/effects/lights-and-fire.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addShellSplash, fireSalvo, random } from '../gunfire.js';
import { addSailingShip, american, japanese } from '../ships.js';

/** 西村艦隊が北上する線の x */
const CHANNEL = -700;

export function buildSurigao() {
  buildTorpedoBoats();
  buildDestroyerAttack();
  buildBattleLine();
  buildNachiCollision();
}

function buildTorpedoBoats() {
  const stage = stages.torpedoBoats;
  const Y = -4500;
  const period = [164, 180];
  const advance = (id, model, x, y, name) =>
    addSailingShip(stage, id, model, straightPath(x, y, 88, 190), period, japanese({ name }));
  const mogami = advance('MOA', 'mogami', CHANNEL, Y - 60, '重巡 最上');
  const shigure = advance('SHA', 'jpdd', CHANNEL - 420, Y + 240, '駆逐艦 時雨');
  const asagumo = advance('ASA', 'jpdd', CHANNEL + 380, Y + 180, '駆逐艦 朝雲');
  advance('YSA', 'fuso', CHANNEL, Y - 760, '戦艦 山城');
  advance('FSA', 'fuso', CHANNEL, Y - 1300, '戦艦 扶桑');

  [
    [
      [-2300, -3900],
      [-1700, -4150],
      [-1380, -4500],
      [-1750, -5000],
    ],
    [
      [-2400, -4200],
      [-1800, -4350],
      [-1500, -4720],
      [-1900, -5200],
    ],
    [
      [900, -3800],
      [350, -4050],
      [60, -4420],
      [520, -4900],
    ],
    [
      [1100, -4100],
      [520, -4260],
      [230, -4640],
      [760, -5100],
    ],
    [
      [-2500, -3600],
      [-1650, -3900],
      [-1250, -4300],
      [-1500, -4800],
    ],
  ].forEach((course, i) => {
    const torpedoBoat = addSailingShip(
      stage,
      'PT' + i,
      'ptboat',
      course,
      [166 + i * 0.4, 178 + i * 0.4],
      american({ name: i === 0 || i === 2 ? '魚雷艇' : null, labelHeight: 12, trailWidth: 0.9 }),
    );

    launchTorpedo(
      stage,
      positionOn(torpedoBoat, 171.4 + i * 0.4),
      i < 2 || i === 4 ? shigure : asagumo,
      30,
      174 + i * 0.4,
      3.2,
      { miss: true, past: 900, width: 4 },
    );
    fireSalvo(
      stage,
      i < 2 || i === 4 ? shigure : asagumo,
      positionOn(torpedoBoat, 170 + i * 0.8, 20, (i % 2 ? -1 : 1) * 22),
      170 + i * 0.8 - 0.5,
      {
        shells: 4,
        flightTime: 0.5,
        apex: 14,
        flashSize: 30,
        scatter: 40,
        turrets: [36, -36],
        gunHeight: 9,
        gunLength: 8,
        strength: 0.25,
      },
    );
    addSplash(stage, positionOn(torpedoBoat, 170 + i * 0.8, 26, (i % 2 ? -1 : 1) * 24), 170 + i * 0.8, 26, 0.5);
    addSplash(stage, positionOn(torpedoBoat, 172 + i * 0.6, -30, 18), 172 + i * 0.6, 24, 0.5);

    addSmoke(
      stage,
      Array.from({ length: 8 }, (_, j) => positionOn(torpedoBoat, 172 + j * 0.8, -14, 0, 3)),
      172,
      178,
      0.28,
      { pathTime: [172, 177.6], heat: 0, colA: '#8d99a4', colB: '#5d6874', count: 160, rise: 20, opacity: 0.5 },
    );
  });

  addSearchlight(
    stage,
    positionOn(shigure, 171, 20, 0, 16),
    positionOn(shipById.PT0, 171.4, 0, 0, 3),
    169.4,
    171.5,
    46,
  );
  addSearchlight(
    stage,
    positionOn(asagumo, 172, 20, 0, 16),
    positionOn(shipById.PT2, 172.2, 0, 0, 3),
    169.8,
    171.5,
    46,
  );

  fireGlows.push({
    stage,
    t0: 169.6,
    t1: 175,
    positionAt: () => positionOn(shipById.PT2, 172, 0, 0, 30),
    intensity: 2600,
  });

  addAntiAirGuns(stage, [
    [shigure, 169, 176, 14],
    [asagumo, 169, 176, 14],
    [mogami, 169, 176, 16],
    [shipById.PT0, 170, 176, 8],
    [shipById.PT2, 170, 176, 8],
  ]);
}

function buildDestroyerAttack() {
  const stage = stages.destroyerAttack;
  const period = [172, 194];
  const advance = (id, model, y, options, course = straightPath(CHANNEL, y, 90, 290)) =>
    addSailingShip(stage, id, model, course, period, japanese(options));

  const michishio = advance('MIC', 'jpdd', -900, {
    name: '駆逐艦 満潮',
    fate: '沈没',
    fateAt: 188,
    pace: slowToStop(0.6, 0.1, 7),
    poses: poses([185.2, 0, 0, 0], [188, 14, 4, -3], [193, 40, 20, -8]),
  });
  const asagumo = advance('ASB', 'jpdd', -1180, {
    name: '駆逐艦 朝雲',
    fate: '大破',
    fateAt: 188,
    pace: slowToStop(0.62, 0.1, 7),
    poses: poses([185.6, 0, 0, 0], [188, -5, 2, -3]),
  });
  const yamagumo = advance('YAG', 'jpdd', -1460, {
    name: '駆逐艦 山雲',
    fate: '沈没',
    fateAt: 186,
    pace: slowToStop(0.57, 0.1, 7),
    poses: poses([184.6, 0, 0, 0], [185.6, 20, 6, 6], [187.6, 60, 34, 22]),
  });
  const shigure = advance('SGB', 'jpdd', -1040, { name: '駆逐艦 時雨' }, straightPath(CHANNEL + 380, -1040, 90, 330));
  const yamashiro = advance('YSB', 'fuso', -1980, { name: '戦艦 山城' });
  const fuso = advance('FSB', 'fuso', -2560, {
    name: '戦艦 扶桑',
    labelHeight: 52,
    fate: '沈没',
    fateAt: 187,
    pace: slowToStop(0.44, 0.1, 7),
    poses: poses([181.4, 0, 0, 0], [184, 6, 1.6, -0.8], [187, 16, 5, -2.4], [188.6, 52, 11, -6], [190.5, 110, 32, -16]),
  });
  advance('MOB', 'mogami', -3150, { name: '重巡 最上' });

  const eastern = [
    [900, -300],
    [1010, 60],
    [1130, 420],
  ].map(([x, y], i) =>
    addSailingShip(
      stage,
      'DE' + i,
      'fletcher',
      path([x, y + 700], [x - 260, y + 100], [x - 330, y - 300], [x + 60, y - 520], [x + 520, y - 200]),
      [172, 192],
      american({ name: i === 1 ? '米駆逐艦（東側）' : null }),
    ),
  );
  const western = [
    [-2500, 200],
    [-2620, 600],
  ].map(([x, y], i) =>
    addSailingShip(
      stage,
      'DW' + i,
      'fletcher',
      path([x, y + 600], [x + 260, y], [x + 330, y - 420], [x - 60, y - 700], [x - 520, y - 400]),
      [174, 194],
      american({ name: i ? null : '米駆逐艦（西側）' }),
    ),
  );

  const eastLaunch = positionOn(eastern[0], 176.4);

  [
    [181.4, 40, 0],
    [181.9, -20, 0],
    [181.2, 150, 1],
    [182.2, -140, 1],
    [182.6, 210, 1],
  ].forEach(([time, offset, miss]) =>
    launchTorpedo(stage, eastLaunch, fuso, offset, time, 5, { halfBeam: 17, miss, splashHeight: 130 }),
  );
  launchTorpedo(stage, positionOn(eastern[1], 176.8), yamashiro, 190, 181.8, 5, { miss: true });
  launchTorpedo(stage, positionOn(eastern[2], 177), yamashiro, -170, 182, 5, { miss: true });
  const westLaunch = positionOn(western[0], 180);
  launchTorpedo(stage, westLaunch, yamagumo, 0, 184.6, 4.4, { halfBeam: 6 });
  launchTorpedo(stage, westLaunch, michishio, -20, 185.2, 4.8, { halfBeam: 6 });
  launchTorpedo(stage, westLaunch, asagumo, 36, 185.6, 4.9, { halfBeam: 6 });
  launchTorpedo(stage, positionOn(western[1], 181), yamashiro, 30, 186.2, 4.8, { halfBeam: 17, splashHeight: 125 });
  launchTorpedo(stage, westLaunch, shigure, 120, 185.4, 4.8, { miss: true });
  explode(stage, positionOn(yamagumo, 184.7, 0, 0, 6), 184.7, 3);

  addParticles(stage, positionOn(yamagumo, 184.7, 0, 0, 8), {
    motion: MOTION.burst,
    t0: 184.7,
    t1: 184.7,
    duration: 0.3,
    life: 5,
    rise: 150,
    spread: 60,
    sizeFrom: 26,
    sizeTo: 110,
    count: 240,
    heat: 3.4,
    glow: 3.4,
    opacity: 0.92,
    colA: '#2b2622',
    colB: '#120e0c',
  });
  burnShip(fuso, { t0: 181.6, t1: 194, until: 189.6, at: [20, 0, 14], smoke: 1.8, fire: 2, count: 260, heat: 1 });
  burnShip(fuso, { t0: 182.2, t1: 194, until: 189, at: [-40, 0, 14], smoke: 1.5, fire: 1.7, count: 220, heat: 1 });
  burnShip(michishio, { t0: 185.4, t1: 194, until: 192, at: [0, 0, 8], smoke: 0.9, fire: 1.1, heat: 1 });
  burnShip(asagumo, { t0: 185.8, t1: 194, at: [40, 0, 8], smoke: 0.8, fire: 1, heat: 1 });

  explode(stage, positionOn(fuso, 188.8, 0, 0, 12), 188.8, 3.4);

  addOilSlick(stage, positionOn(fuso, 187), 260, 183, 900, 8);

  fireGlows.push({
    stage,
    t0: 181.6,
    t1: 189.6,
    positionAt: (time) => positionOn(fuso, time, 0, 0, 46),
    intensity: 1.3e4,
  });

  for (const [time, ship, target] of [
    [178, yamashiro, eastern[0]],
    [179.2, yamashiro, eastern[1]],
    [180.4, shigure, eastern[0]],
    [183, shipById.MOB, western[0]],
    [186.8, yamashiro, eastern[2]],
  ]) {
    const landing = positionOn(target, time + 1.4, 40, 60);
    fireSalvo(stage, ship, landing, time, { shells: 6, flightTime: 1.4, apex: 90, flashSize: 90, strength: 0.5 });
    addShellSplash(stage, landing, time + 1.45, 'none', 70);
  }

  for (const [x, y, t] of [
    [-300, -1500, 177],
    [-1100, -2100, 180],
    [-600, -2600, 184],
  ])
    addParticles(stage, pos(x, y, 330), {
      motion: MOTION.flame,
      t0: t,
      t1: t + 9,
      life: 0.5,
      rise: 4,
      area: [1, 1, 1],
      sizeFrom: 16,
      sizeTo: 10,
      count: 12,
      heat: 2,
      glow: 6,
      opacity: 0.1,
      wind: [-4, 0, 2],
    });
}

function buildBattleLine() {
  const stage = stages.battleLine;
  const period = [186, 214];
  addShip(stage, 'MID', 'ptboat', { at: [CHANNEL, 1050], length: 1, lift: -60 });
  const yamashiro = addSailingShip(
    stage,
    'YSC',
    'fuso',
    path(
      [CHANNEL, -520],
      [CHANNEL, -160],
      [CHANNEL - 10, 120],
      [CHANNEL - 140, 300],
      [CHANNEL - 330, 330],
      [CHANNEL - 480, 240],
    ),
    period,
    japanese({
      name: '戦艦 山城',
      labelHeight: 54,
      fate: '沈没',
      fateAt: 207.5,
      pace: slowToStop(0.6, 0.24, 4),
      poses: poses(
        [203.4, 0, 0, 0],
        [205, -5, 1.4, 0.2],
        [207, -15, 3.4, 0.5],
        [208.6, -56, 7, 1],
        [210, -120, 15, 4],
        [212, -160, 34, 8],
      ),
    }),
  );
  const mogami = addSailingShip(
    stage,
    'MOC',
    'mogami',
    path([CHANNEL + 260, -1000], [CHANNEL + 270, -620], [CHANNEL + 190, -420], [CHANNEL - 80, -600]),
    period,
    japanese({ name: '重巡 最上' }),
  );
  addSailingShip(
    stage,
    'SGC',
    'jpdd',
    path([CHANNEL + 420, -240], [CHANNEL + 470, 80], [CHANNEL + 760, 60], [CHANNEL + 800, -420]),
    period,
    japanese({ name: '駆逐艦 時雨' }),
  );
  const battleships = [
    ['WVC', 'wv44', 'ウェストバージニア'],
    ['MDC', 'colorado', 'メリーランド'],
    ['MSC', 'pennsylvania', 'ミシシッピ'],
    ['TNC', 'tn44', 'テネシー'],
    ['CAC', 'tn44', 'カリフォルニア'],
    ['PAC', 'pennsylvania', 'ペンシルベニア'],
  ].map(([id, model, name], i) =>
    addSailingShip(
      stage,
      id,
      model,
      straightPath(-300 - i * 440, 2550, 2, 520),
      period,
      american({ name, labelHeight: 52, turn: 0 }),
    ),
  );
  const cruisers = [
    [-2700, 1750],
    [-2150, 1690],
    [600, 1640],
    [1100, 1720],
    [1600, 1800],
  ].map(([x, y], i) =>
    addSailingShip(
      stage,
      'CR' + i,
      i % 2 ? 'brooklyn' : 'neworleans',
      straightPath(x, y, 2, 300),
      period,
      american({ name: i === 0 || i === 3 ? '米巡洋艦' : null }),
    ),
  );

  /** 山城のまわりに散らした弾着点 */
  const aimAtYamashiro = (time) => positionOn(yamashiro, time, (random() - 0.5) * 60, (random() - 0.5) * 20, 12);

  for (let i = 0; i < 10; i++) {
    const t = 190.8 + i * 1.75;

    fireSalvo(stage, battleships[0], aimAtYamashiro(t + 2.2), t, {
      shells: 8,
      flightTime: 2.2,
      apex: 300,
      flashSize: 72,
      scatter: 46,
      strength: 1,
      isBright: true,
    });
  }
  for (const [k, first, interval, count] of [
    [3, 192.4, 1.9, 9],
    [4, 193.2, 1.9, 9],
    [1, 200.5, 2.6, 3],
  ])
    for (let i = 0; i < count; i++)
      fireSalvo(stage, battleships[k], aimAtYamashiro(first + i * interval + 2.2), first + i * interval, {
        shells: k === 1 ? 8 : 12,
        flightTime: 2.2,
        apex: 300,
        flashSize: 100,
        scatter: 70,
        strength: 0.7,
      });
  cruisers.forEach((ship, k) => {
    for (let i = 0; i < 22; i++) {
      const t = 190.3 + k * 0.17 + i * 0.78;

      if (t < 208)
        fireSalvo(stage, ship, k === 2 && i % 2 ? positionOn(mogami, t + 1.6, 0, 0, 10) : aimAtYamashiro(t + 1.7), t, {
          shells: 5,
          flightTime: 1.7,
          apex: 150,
          flashSize: 62,
          scatter: 110,
          turrets: [50],
          strength: 0.3,
        });
    }
  });
  for (let i = 0; i < 7; i++) {
    const t = 193.6 + i * 1.9;
    const landing = positionOn(cruisers[2 + (i % 2)], t + 2, 60, -90 + i * 20);

    fireSalvo(stage, yamashiro, landing, t, {
      shells: 4,
      flightTime: 2,
      apex: 200,
      flashSize: 130,
      scatter: 40,
      strength: 0.7,
    });
    addShellSplash(stage, landing, t + 2.05, 'none', 100);
  }
  for (let i = 0; i < 16; i++) {
    const t = 192.9 + i * 0.86;

    if (i % 3 === 1)
      addShellSplash(
        stage,
        positionOn(yamashiro, t, -90 + ((i * 47) % 180), (i % 2 ? 1 : -1) * (38 + (i % 4) * 12)),
        t,
        'wht',
        110,
      );
    else explode(stage, positionOn(yamashiro, t, -70 + ((i * 41) % 140), ((i * 7) % 9) - 4, 16), t, 1 + 0.25 * (i % 3));
  }

  const fromWest = pos(CHANNEL - 1250, 760);
  const fromEast = pos(CHANNEL + 1100, 700);

  [
    [203.4, 30, fromWest],
    [204.2, -40, fromWest],
    [206, 10, fromEast],
  ].forEach(([time, offset, from]) =>
    launchTorpedo(stage, from, yamashiro, offset, time, 4.6, { halfBeam: 17, splashHeight: 125 }),
  );
  launchTorpedo(stage, fromWest, yamashiro, 170, 203.8, 4.6, { miss: true });

  [
    [CHANNEL - 1250, 760],
    [CHANNEL - 1400, 980],
    [CHANNEL + 1100, 700],
  ].forEach(([x, y], i) =>
    addSailingShip(
      stage,
      'DC' + i,
      'fletcher',
      path([x, y + 300], [x, y], [x + (i < 2 ? -200 : 200), y - 160], [x + (i < 2 ? -600 : 600), y + 60]),
      [190, 214],
      american({ name: i === 0 ? '米駆逐艦' : null }),
    ),
  );

  burnShip(yamashiro, { t0: 193, t1: 212, until: 209.6, at: [20, 0, 20], smoke: 1.3, fire: 1.4, count: 220, heat: 1 });
  burnShip(yamashiro, {
    t0: 195.4,
    t1: 212,
    until: 209.4,
    at: [-40, 0, 18],
    smoke: 1.6,
    fire: 1.7,
    count: 240,
    heat: 1,
  });
  burnShip(yamashiro, { t0: 198.4, t1: 212, until: 209, at: [0, 0, 24], smoke: 2, fire: 2, count: 280, heat: 1.1 });
  burnShip(mogami, { t0: 199, t1: 212, at: [-20, 0, 14], smoke: 1.2, fire: 1.4, heat: 1 });

  explode(stage, positionOn(yamashiro, 208.9, 0, 0, 12), 208.9, 2.6);

  fireGlows.push({
    stage,
    t0: 195,
    t1: 209.6,
    positionAt: (time) => positionOn(yamashiro, time, 0, 0, 52),
    intensity: 1.5e4,
  });

  addOilSlick(stage, positionOn(yamashiro, 207), 260, 200, 900, 8);
}

function buildNachiCollision() {
  const stage = stages.nachiCollision;
  const period = [206, 226];
  const Y = -2300;

  const mogami = addSailingShip(
    stage,
    'MOD',
    'mogami',
    path([CHANNEL, Y], [CHANNEL + 10, Y - 120], [CHANNEL - 20, Y - 300], [CHANNEL - 120, Y - 560]),
    period,
    japanese({ name: '重巡 最上', fate: 'のち処分', fateAt: 216, poses: poses([214, 0, 0, 0], [215, 4, 1, 0.6]) }),
  );

  // 那智の艦首が最上の右舷前部に当たるように、那智の航路を逆算する
  const contact = positionOn(mogami, 214, 44, 10, 0);
  const cx = contact.x + 0.5 * 103;
  const cy = -contact.z - 0.866 * 103;
  const course = [
    [cx + 230, cy - 470],
    [cx + 100, cy - 190],
    [cx, cy],
    // 船尾が最上に当たらないよう、横へ抜けてから南へ引き返す
    [cx + 22, cy + 52],
    [cx + 90, cy + 130],
    [cx + 190, cy + 130],
    [cx + 260, cy + 20],
    [cx + 290, cy - 160],
  ];
  const collisionAt = nearestProgress(course, [cx, cy]);

  addSailingShip(
    stage,
    'NAC',
    'myoko',
    course,
    period,
    japanese({
      name: '重巡 那智',
      fate: '艦首損傷',
      fateAt: 215.4,
      turn: 0,
      pace: (progress) =>
        progress < 0.4 ? (progress / 0.4) * collisionAt : mix(collisionAt, 1, (progress - 0.4) / 0.6),
    }),
  );
  addSailingShip(
    stage,
    'ASG',
    'myoko',
    path([CHANNEL + 900, Y - 1200], [CHANNEL + 800, Y - 820], [CHANNEL + 520, Y - 620], [CHANNEL + 520, Y - 1100]),
    period,
    japanese({ name: '重巡 足柄' }),
  );
  addSailingShip(
    stage,
    'SGD',
    'jpdd',
    path([CHANNEL - 520, Y + 420], [CHANNEL - 480, Y + 40], [CHANNEL - 420, Y - 420], [CHANNEL - 440, Y - 1000]),
    period,
    japanese({ name: '駆逐艦 時雨' }),
  );
  addSailingShip(
    stage,
    null,
    'jpdd',
    path([CHANNEL + 1200, Y - 1400], [CHANNEL + 1100, Y - 1000], [CHANNEL + 900, Y - 1200]),
    period,
    japanese({}),
  );

  explode(stage, positionOn(mogami, 214, 40, 8, 6), 214, 1.6);

  burnShip(mogami, { t0: 204, t1: 226, at: [-10, 0, 14], smoke: 1.8, fire: 1.9, count: 260, heat: 1 });
  burnShip(mogami, { t0: 204, t1: 226, at: [-60, 0, 12], smoke: 1.2, fire: 1.4, heat: 1 });

  fireGlows.push({
    stage,
    t0: 208,
    t1: 226,
    positionAt: (time) => positionOn(mogami, time, 0, 0, 44),
    intensity: 1.2e4,
  });

  addSmoke(stage, pos(CHANNEL - 100, Y + 1700, 6), 190, 300, 1.6, { count: 180, heat: 1.2 });
  addFire(stage, pos(CHANNEL - 100, Y + 1700, 4), 190, 300, 1.8);
  addSmoke(stage, pos(CHANNEL + 200, Y + 900, 4), 190, 300, 1, { count: 150, heat: 1 });
  addFire(stage, pos(CHANNEL + 200, Y + 900, 3), 190, 300, 1.3);

  for (let i = 0; i < 14; i++) {
    const time = 210.6 + i * 0.5;
    const landing = positionOn(mogami, time, ((i * 61) % 240) - 120, i % 2 ? 60 : -60);
    addShellSplash(stage, landing, time, 'none', 60, 0.8);
  }
}
