/* 大和の最期：左へ回り続ける大和、最後の魚雷、転覆と爆発 */
import { DEG, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { addShip, path, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addGreatExplosion, addLowClouds, bombShip, strafe, torpedoShip } from '../attack-parts.js';
import { addSailingShip, shipOptions } from '../ships.js';

/** 爆発の時刻 */
const EXPLOSION_AT = 325.4;

export function buildYamatoLost() {
  buildLastTurn();
  buildCapsizing();
}

/** 点 center のまわりを、左回りに from から to（度）まで進む航路 */
const arc = ([x, y], radius, from, to) =>
  path(
    ...Array.from({ length: 9 }, (_, i) => {
      const angle = (from + ((to - from) * i) / 8) * DEG;
      return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
    }),
  );

function buildLastTurn() {
  const stage = stages.lastTurn;
  const period = [282, 322];
  const yamato = addSailingShip(stage, 'YMK', 'yamato', arc([-430, 0], 430, -38, 22), period, {
    name: '戦艦 大和',
    fate: '左へ傾く',
    fateAt: 0,
    turn: 0,
    pace: (progress) => 1 - (1 - progress) ** 1.35,
    wakeStrength: (time) => Math.max(0.12, 0.6 - (time - 288) * 0.02),
    poses: poses(
      [288, -10, 5.4, -1.2],
      [298, -14, 6.2, -1.4],
      [305, -18, 6.8, -1.6],
      [311, -24, 7.6, -1.8],
      [320, -36, 9, -2.2],
    ),
  });
  const flights = torpedoShip(
    stage,
    yamato,
    [
      [305.6, 34, -90],
      [306.4, -20, -86],
      [307.2, 66, -95],
      [308.2, -62, -90],
      [293.6, 210, 92, { miss: true }],
    ],
    { halfBeam: 19, splashHeight: 135, distance: 700 },
  );
  trackedFlights.lastAttacker = flights[0];
  bombShip(stage, yamato, [
    [291.4, 40, -52, 1],
    [295.8, 20, 2],
    [302.6, -120, 50, 1],
  ]);
  strafe(stage, 'f6f', yamato, 297.6, -70);
  for (const [t0, forward, smoke, fire] of [
    [206, -66, 1.6, 1.3],
    [239, -20, 1.7, 1.2],
    [251, 24, 1.2, 0.9],
  ])
    burnShip(yamato, { t0, t1: 322, at: [forward, 0, 16], smoke, fire, count: 230 });
  addOilSlick(stage, positionOn(yamato, 316), 420, 280, 420, 40);

  const escort = (id, model, name, points) => addSailingShip(stage, id, model, path(...points), period, { name });
  escort('FTK', 'akizuki', '駆逐艦 冬月', [
    [-900, 520],
    [-620, 640],
    [-300, 640],
    [60, 560],
  ]);
  escort('YKK', 'jpdd', '駆逐艦 雪風', [
    [560, -760],
    [700, -480],
    [740, -160],
    [660, 200],
  ]);
  escort('HSK', 'jpdd', '駆逐艦 初霜', [
    [-700, -620],
    [-460, -700],
    [-160, -720],
    [140, -700],
  ]);
  addAntiAirGuns(stage, [
    [yamato, 286, 300, 44],
    [yamato, 300, 309, 24],
  ]);
  addFlak(stage, [-60, 0, 640], { t0: 284, t1: 309, count: 220, area: [1300, 280, 1200] });
  addLowClouds(stage);
}

function buildCapsizing() {
  const stage = stages.capsizing;
  const yamato = addShip(
    stage,
    'YML',
    'yamato',
    shipOptions('yamato', {
      name: '戦艦 大和',
      fate: '転覆',
      fateAt: 322.4,
      heading: 96,
      length: 263,
      turn: 0,
      poses: poses(
        [319.3, -38, 9, -2.2],
        [321, -56, 10, -2.6],
        [323, -86, 12, -3],
        [325.2, -112, 15, -4],
        [327, -140, 34, -8],
        [329, -160, 70, -14],
      ),
    }),
  );
  const at = (forward, starboard, height) => positionOn(yamato, 0, forward, starboard, height);
  for (const [forward, size] of [
    [-66, 1.8],
    [-10, 1.9],
    [34, 1.3],
  ]) {
    addSmoke(stage, at(forward, 0, 14), 296, 323, size, { count: 240, life: 8, heat: 0.6 });
    addFire(stage, at(forward, -8, 8), 296, 320.6, size * 0.7);
  }
  addOilSlick(stage, at(0, 0, 0), 620, 280, 420, 48);

  addExplosionColumn(stage, at(30, 0, 0));
  for (let i = 0; i < 12; i++) {
    const angle = i * 137 * DEG;
    const distance = 150 + ((i * 83) % 330);
    addSplash(
      stage,
      at(Math.cos(angle) * distance, Math.sin(angle) * distance, 0),
      EXPLOSION_AT + 2.2 + ((i * 7) % 11) * 0.28,
      34 + ((i * 13) % 30),
      0.7,
    );
  }
  fireGlows.push({
    stage,
    t0: EXPLOSION_AT,
    t1: EXPLOSION_AT + 4,
    positionAt: () => at(30, 0, 160),
    intensity: 6e4,
  });

  const escort = (id, model, name, points) => addSailingShip(stage, id, model, path(...points), [312, 340], { name });
  escort('FTL', 'akizuki', '駆逐艦 冬月', [
    [-760, 620],
    [-560, 760],
    [-260, 820],
    [60, 800],
  ]);
  escort('YKL', 'jpdd', '駆逐艦 雪風', [
    [700, -620],
    [760, -420],
    [780, -200],
    [740, 40],
  ]);
  escort('HSL', 'jpdd', '駆逐艦 初霜', [
    [-900, -500],
    [-760, -640],
    [-560, -720],
    [-320, -740],
  ]);
  // 上空を回る米軍機
  addFlight(
    stage,
    'tbfN',
    [pos(2400, 1700, 620), pos(1100, 1300, 640), pos(-300, 1500, 660), pos(-2200, 900, 700)],
    316,
    336,
    { scale: 2, formation: vFormation(5, 44, 3) },
  );
  addLowClouds(stage, [0, 0], { opacity: 0.4 });
}

/** 火柱と、雲を突き抜けて広がるきのこ形の煙 */
function addExplosionColumn(stage, center) {
  addGreatExplosion(stage, center, EXPLOSION_AT, 9);
  // 柱
  const column = Array.from({ length: 8 }, (_, i) => center.clone().setY(40 + i * 130));
  addParticles(stage, column, {
    motion: MOTION.burst,
    t0: EXPLOSION_AT,
    t1: EXPLOSION_AT + 4,
    pathTime: [EXPLOSION_AT, EXPLOSION_AT + 3.4],
    duration: 3.4,
    life: 26,
    rise: 420,
    spread: 120,
    sizeFrom: 120,
    sizeTo: 420,
    count: 420,
    heat: 0.5,
    glow: 3,
    opacity: 0.85,
    colA: '#4a4541',
    colB: '#1d1815',
    wind: [-6, 0, 4],
  });
  // かさ
  addParticles(stage, center.clone().setY(1000), {
    motion: MOTION.burst,
    t0: EXPLOSION_AT + 2.6,
    t1: EXPLOSION_AT + 5.4,
    duration: 2.8,
    life: 28,
    rise: 520,
    spread: 780,
    sizeFrom: 200,
    sizeTo: 900,
    count: 360,
    heat: 0.28,
    glow: 2,
    opacity: 0.8,
    colA: '#55504b',
    colB: '#2a2420',
    wind: [-6, 0, 4],
  });
  // 海面を走る煙
  addParticles(stage, center.clone().setY(14), {
    motion: MOTION.burst,
    t0: EXPLOSION_AT + 0.2,
    t1: EXPLOSION_AT + 1.4,
    duration: 1.2,
    life: 16,
    rise: 60,
    spread: 330,
    sizeFrom: 40,
    sizeTo: 190,
    count: 260,
    heat: 0.6,
    opacity: 0.7,
    colA: '#6a6764',
    colB: '#3a3532',
  });
}
