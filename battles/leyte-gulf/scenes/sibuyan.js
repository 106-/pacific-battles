/* シブヤン海 */
import { DEG, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addBlast,
  addClouds,
  addFlak,
  diveBomb,
  shootDown,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { addShip, path, poseAt, poses, positionOn, shipById, slowToStop } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { fireSalvo } from '../gunfire.js';
import { addSailingShip, japanese } from '../ships.js';

export function buildSibuyan() {
  buildSibuyanStage();
  buildMusashi();
}

function buildSibuyanStage() {
  const stage = stages.sibuyan;
  const period = [102, 140];

  const musashi = addSailingShip(
    stage,
    'MUS',
    'yamato',
    path([-560, 0], [-150, 10], [150, -30], [330, -60]),
    period,
    japanese({
      name: '戦艦 武蔵',
      labelHeight: 50,
      fate: '大破',
      fateAt: 127,
      pace: slowToStop(0.4, 0.3, 4, 1.25),
      poses: poses(
        [113, 0, 0, 0],
        [120, -1, 0.7, -0.3],
        [126, -2.5, 1.7, -0.8],
        [132, -3, 3.2, -1.5],
        [138, -4, 4.2, -1.9],
      ),
    }),
    134,
  );
  const yamato = addSailingShip(
    stage,
    'YMS',
    'yamato',
    path([-300, 760], [150, 780], [620, 700], [820, 380], [620, 90], [180, 140], [-300, 230], [-700, 260]),
    [102, 146],
    japanese({ name: '戦艦 大和', labelHeight: 50 }),
  );
  addSailingShip(
    stage,
    'NGS',
    'nagato',
    path([-700, -760], [-200, -790], [320, -800], [640, -560], [420, -330], [-100, -300], [-600, -300]),
    [102, 146],
    japanese({ name: '戦艦 長門' }),
  );
  const myoko = addSailingShip(
    stage,
    'MYS',
    'myoko',
    path([-1000, 320], [-600, 380], [-420, 560], [-700, 820]),
    [102, 140],
    japanese({ name: '重巡 妙高', fate: '落伍', fateAt: 117, poses: poses([114.4, 0, 0, 0], [118, 3, 0.8, 0.3]) }),
  );
  addSailingShip(
    stage,
    'HGS',
    'myoko',
    path([180, -330], [700, -360], [1150, -160], [1100, 250]),
    [102, 146],
    japanese({ name: '重巡 羽黒' }),
  );
  [
    [-150, 430, 650, 1200],
    [950, 480, 1650, 300],
    [-900, -300, -300, -1250],
    [480, -1250, 1200, -1000],
    [-1300, 900, -700, 1300],
  ].forEach(([x, y, x2, y2]) =>
    addSailingShip(
      stage,
      null,
      'jpdd',
      path([x, y], [(x + x2) / 2 + 60, (y + y2) / 2], [x2, y2]),
      [102, 140],
      japanese({}),
    ),
  );

  const dive = (i, [time, forward, starboard, miss]) =>
    diveBomb(stage, 'sb2c', positionOn(musashi, time, forward, starboard, miss ? 0 : 16), time, 30 + ((i * 53) % 300), {
      miss,
      lane: (i % 5) - 2,
      strength: 1.5,
      splashHeight: 125,
    });

  /** angle は艦首から見た、機が来る方角 */
  const launch = (time, forward, angle, options = {}, ship = musashi) =>
    torpedoAttack(stage, 'tbf', ship, forward, poseAt(ship, time).yaw / DEG + angle, time, {
      halfBeam: 20,
      splashHeight: 130,
      distance: 640,
      run: 5.2,
      ...options,
    });

  const firstDives = [
    [112, 30, 3],
    [112.6, -60, 42, 1],
    [114.8, 60, -46, 1],
  ].map((attack, i) => dive(i, attack));
  trackedFlights.musashiDiver = firstDives[0];
  launch(113.4, 20, 90);
  launch(114.2, -120, 82, { miss: true, lane: 1 });
  launch(114.4, -10, -80, { halfBeam: 11 }, myoko);
  launch(114.9, 200, 100, { miss: true, lane: -1 });
  [
    [117.6, -20, -2],
    [118.4, 70, 48, 1],
    [118.9, 40, 2],
    [119.7, -80, 3],
    [120.8, 10, -44, 1],
    [121.6, 90, -2],
  ].forEach((attack, i) => dive(i + 3, attack));
  launch(119.6, 70, 94);
  launch(120.3, 30, 86, { lane: 1 });
  launch(121.2, -40, 92, { lane: -1 });
  launch(122, 50, -88);
  trackedFlights.musashiAttacker = launch(125.2, 80, 90);
  launch(123.4, 190, 98, { miss: true });
  for (let i = 0; i < 13; i++) {
    const miss = i % 4 === 2;
    dive(i + 9, [125.6 + i * 0.44, -95 + ((i * 61) % 190), miss ? 46 : ((i * 7) % 11) - 5, miss]);
  }
  [
    [126.6, -20, 88],
    [127.4, 60, -90],
    [128.2, 100, 92],
    [129, 10, 96],
    [129.9, 50, 84],
    [130.8, -60, 90],
  ].forEach(([time, forward, angle], i) => launch(time, forward, angle, { lane: (i % 3) - 1 }));

  for (const [time, forward, starboard] of [
    [112.2, -150, 60],
    [118, 120, -50],
    [119.4, -80, 60],
    [126.8, -120, 40],
    [128.4, 75, -70],
  ])
    addSplash(stage, positionOn(yamato, time, forward, starboard), time, 130, 1.3);
  diveBomb(stage, 'sb2c', positionOn(yamato, 118.2, 30, 0, 18), 118.2, 140, { strength: 1.2 });

  burnShip(musashi, { t0: 112, t1: 138, until: 150, at: [30, 0, 15], smoke: 0.8, fire: 0.9 });
  burnShip(musashi, { t0: 119, t1: 138, until: 150, at: [-20, 0, 18], smoke: 1.4, fire: 1.3 });
  burnShip(musashi, { t0: 126, t1: 138, until: 150, at: [60, 0, 12], smoke: 2, fire: 1.6, count: 280 });
  burnShip(musashi, { t0: 128, t1: 138, until: 150, at: [-70, 0, 14], smoke: 1.6, fire: 1.5, count: 220 });
  addOilSlick(stage, positionOn(musashi, 134), 380, 120, 900, 30);

  for (let i = 0; i < 7; i++) {
    const t = 109.4 + i * 3.1;

    fireSalvo(stage, i % 2 ? musashi : yamato, pos(-900 + i * 300, 1500, 1500), t, {
      turrets: [48, -60],
      flashSize: 120,
      gunHeight: 18,
      strength: 0.8,
    });
  }

  for (let i = 0; i < 5; i++)
    addFlight(
      stage,
      i % 2 ? 'tbfN' : 'sb2cN',
      [
        pos(4200, 2600 + i * 170, 2600),
        pos(1800, 1900 + i * 150, 2500),
        pos(-500, 1500 + i * 130, 2450),
        pos(-3600, 900, 2500),
      ],
      106 + i * 4.6,
      122 + i * 4.6,
      { scale: 2.2, formation: vFormation(6, 48, 3) },
    );

  shootDown(
    stage,
    'sb2c',
    [pos(900, 1100, 1500), pos(560, 620, 950), pos(260, 240, 420), pos(80, -260, 0)],
    115,
    121.4,
  );
  shootDown(
    stage,
    'tbf',
    [pos(1300, -900, 120), pos(800, -600, 80), pos(420, -420, 40), pos(160, -330, 0)],
    122.4,
    127,
  );

  addAntiAirGuns(stage, [
    [musashi, 108, 133, 60],
    [yamato, 108, 133, 60],
    [shipById.NGS, 108, 133, 46],
    [shipById.HGS, 108, 133, 24],
    [myoko, 108, 133, 20],
  ]);
  addFlak(stage, [0, 100, 800], { t0: 108, t1: 133, count: 420, area: [1500, 420, 1300] });
  addFlak(stage, [0, 100, 450], {
    t0: 108,
    t1: 133,
    count: 200,
    area: [1000, 220, 900],
    colA: '#6d5a78',
    colB: '#40324a',
  });

  addClouds(stage, [0, 3000, 2200], {
    area: [16000, 260, 12000],
    count: 80,
    sizeFrom: 800,
    sizeTo: 2100,
    opacity: 0.6,
  });
}

function buildMusashi() {
  const stage = stages.musashi;

  const musashi = addShip(
    stage,
    'MU2',
    'yamato',
    japanese({
      name: '戦艦 武蔵',
      heading: 14,
      length: 263,
      labelHeight: 48,
      turn: 0,
      poses: poses(
        [138, -5, 4.6, -2],
        [141.5, -10, 6.4, -2.7],
        [143.6, -32, 8.6, -3.6],
        [145, -96, 12, -6],
        [147, -150, 26, -12],
      ),
    }),
  );
  for (const [x, y, heading] of [
    [-420, -330, 40],
    [330, 420, -150],
  ])
    addShip(stage, null, 'jpdd', japanese({ at: [x, y], heading, length: 118 }));

  addSmoke(stage, positionOn(musashi, 0, 20, 0, 16), 110, 146, 1.6, { count: 240, life: 18, rise: 240, heat: 0.7 });
  addSmoke(stage, positionOn(musashi, 0, -60, 0, 14), 110, 145, 1.2, { count: 180, heat: 0.6 });
  addFire(stage, positionOn(musashi, 0, 20, 0, 15), 110, 145, 1.4, { glow: 1.6 });
  addOilSlick(stage, positionOn(musashi, 0), 520, 100, 900, 20);
  fireGlows.push({ stage, t0: 138, t1: 145, positionAt: () => positionOn(musashi, 0, 20, 0, 40), intensity: 7e3 });

  addParticles(stage, positionOn(musashi, 0, 0, 0, 6), {
    motion: MOTION.burst,
    t0: 145.2,
    t1: 145.2,
    duration: 0.6,
    life: 5,
    rise: 130,
    spread: 70,
    sizeFrom: 34,
    sizeTo: 120,
    count: 220,
    heat: 1.6,
    glow: 2.4,
    opacity: 0.8,
    colA: '#3a332f',
    colB: '#171311',
  });

  addBlast(stage, positionOn(musashi, 0), 145.2, 3);

  addClouds(stage, [-3000, 1500, 1800], {
    area: [9000, 260, 8000],
    count: 70,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.8,
    colA: '#a5807a',
    colB: '#a5807a',
  });
}
