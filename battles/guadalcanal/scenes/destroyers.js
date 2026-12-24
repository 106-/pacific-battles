/* 駆逐艦の乱戦と、夜戦の終わり */
import { clamp, pos } from '../../../shared/math.js';
import { explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { path, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addStarShell, bombard, every } from '../gunfire.js';
import { addSailingShip, frame } from '../ships.js';

const BARTON_HIT_AT = 191.1;

export function buildDestroyers() {
  buildBarton();
  buildYudachi();
  buildAftermath();
}

/** 天津風の魚雷でまっぷたつになるバートン */
function buildBarton() {
  const stage = stages.barton;
  const at = frame([-3600, 2600], 0);
  const sail = (id, model, name, points, period = [185, 199], options = {}) =>
    addSailingShip(stage, id, model, path(...points.map(([x, y]) => at(x, -y))), period, { name, ...options });

  const course = [
    [0, -110],
    [-20, 0],
    [-40, 110],
  ];
  const sinking = { fate: '沈没', fateAt: 191.8, pace: slowToStop(0.42, 0.06, 8) };
  const fore = sail('BAR', 'simsA', '駆逐艦 バートン', course, [185, 199], {
    ...sinking,
    poses: poses([191.1, 0, 0, 0], [191.8, 6, 0, 12], [193.6, 22, 9, 34], [196, 34, 40, 58]),
    wakeStrength: (time) => clamp((191.4 - time) / 1.4),
  });
  sail('BAX', 'simsB', null, course, [185, 199], {
    ...sinking,
    poses: poses([191.1, 0, 0, 0], [191.8, -6, 0.4, -9], [193.8, -18, 9, -30], [196.6, -30, 40, -52]),
    wakeStrength: () => 0,
  });
  const amatsukaze = sail('AMA', 'jpdd', '駆逐艦 天津風', [
    [-1060, 420],
    [-940, 300],
    [-800, 190],
  ]);
  const monssen = sail('MOE', 'ddus2', '駆逐艦 モンセン', [
    [70, -620],
    [30, -500],
    [-10, -370],
  ]);
  const aaronWard = sail('AAE', 'ddus2', '駆逐艦 アーロン・ワード', [
    [-60, 330],
    [-90, 460],
    [-140, 590],
  ]);

  bombard(amatsukaze, fore, every(187.4, 1.3, 3), { hits: 0, splash: 40 });
  bombard(aaronWard, amatsukaze, every(187.6, 1.1, 8), { hits: 5, splash: 44 });
  bombard(monssen, amatsukaze, every(188, 1.2, 7), { hits: 0, splash: 44 });
  const from = positionOn(amatsukaze, 186, 0, 30);
  for (const [offset, time, miss] of [
    [18, BARTON_HIT_AT, false],
    [-16, BARTON_HIT_AT + 0.25, false],
    [170, BARTON_HIT_AT + 0.4, true],
  ])
    launchTorpedo(stage, from, fore, offset, time, 4.6, { halfBeam: 6, miss, splashHeight: 140, past: 500 });

  const center = positionOn(fore, BARTON_HIT_AT, 0, 0, 8);
  explode(stage, center, BARTON_HIT_AT + 0.1, 3.4);
  explode(stage, positionOn(fore, BARTON_HIT_AT, 26, 0, 6), BARTON_HIT_AT + 0.5, 2);
  addParticles(stage, center, {
    motion: MOTION.burst,
    t0: BARTON_HIT_AT + 0.1,
    t1: BARTON_HIT_AT + 0.1,
    duration: 0.3,
    life: 5.4,
    rise: 170,
    spread: 62,
    sizeFrom: 26,
    sizeTo: 116,
    count: 260,
    heat: 3.4,
    glow: 3.4,
    opacity: 0.92,
    colA: '#2b2622',
    colB: '#120e0c',
  });
  burnShip(fore, { t0: 191.4, t1: 199, until: 194.6, at: [20, 0, 6], smoke: 1, fire: 1.4, heat: 1 });
  fireGlows.push({ stage, t0: 191.2, t1: 197.6, positionAt: () => center.clone().setY(50), intensity: 1.1e4 });
  addOilSlick(stage, center, 210, 191.6, 900, 6);
}

/** 米艦隊の列に割り込んで暴れ、やがて止まる夕立 */
function buildYudachi() {
  const stage = stages.yudachi;
  const at = frame([-3900, 3000], 0);
  const period = [196, 219];
  const sail = (id, model, name, points, options) =>
    addSailingShip(stage, id, model, path(...points.map(([x, y]) => at(x, -y))), period, { name, ...options });

  const yudachi = sail(
    'YUB',
    'jpdd',
    '駆逐艦 夕立',
    [
      [-560, 520],
      [-300, 250],
      [-20, 20],
      [240, -170],
      [330, -240],
    ],
    {
      fate: '航行不能',
      fateAt: 206.4,
      pace: slowToStop(0.46, 0.14, 6, 1.75),
      poses: poses([205.4, 0, 0, 0], [207, 5, 0.8, -0.8]),
    },
  );
  const portland = sail('POE', 'neworleans', '重巡 ポートランド', [
    [520, 240],
    [430, 480],
    [270, 640],
    [90, 660],
  ]);
  const sterett = sail('STE', 'ddus', '駆逐艦 ステレット', [
    [-360, -380],
    [-300, -170],
    [-280, 60],
    [-300, 240],
  ]);
  const aaronWard = sail('AAF', 'ddus2', '駆逐艦 アーロン・ワード', [
    [260, -560],
    [190, -360],
    [160, -60],
    [150, 190],
  ]);
  const monssen = sail(
    'MOF',
    'ddus2',
    '駆逐艦 モンセン',
    [
      [720, -640],
      [680, -460],
      [650, -320],
    ],
    {
      fate: '大破',
      fateAt: 212,
      pace: slowToStop(0.5, 0.1, 6),
      poses: poses([210, 0, 0, 0], [213, -6, 1, -0.6]),
    },
  );
  const helena = sail('HEE', 'brooklyn', '軽巡 ヘレナ', [
    [1080, -360],
    [980, -60],
    [880, 240],
  ]);
  const asagumo = sail('ASE', 'jpdd', '駆逐艦 朝雲', [
    [-900, -860],
    [-560, -820],
    [-160, -860],
  ]);
  const murasame = sail('MUE', 'jpdd', '駆逐艦 村雨', [
    [-1160, -980],
    [-820, -940],
    [-430, -980],
  ]);

  for (const [attacker, target, from, interval, count, options] of [
    [yudachi, sterett, 197.9, 1.05, 6, { hits: 2 }],
    [yudachi, aaronWard, 198.3, 0.95, 8, { hits: 2 }],
    [yudachi, portland, 199, 1.5, 5, { hits: 3 }],
    [sterett, yudachi, 199.2, 1.1, 8, { hits: 4 }],
    [aaronWard, yudachi, 199.6, 0.9, 10, { hits: 4 }],
    [aaronWard, yudachi, 208, 1.4, 4, { hits: 0 }],
    [portland, yudachi, 203, 1.4, 3, { hits: 1, guns: 'cruiser', blast: 1 }],
    [helena, asagumo, 200, 1.3, 13, { hits: 5, guns: 'cruiser', splash: 70 }],
    [asagumo, monssen, 207.6, 0.85, 11, { hits: 2, blast: 0.8 }],
    [murasame, monssen, 208, 0.95, 10, { hits: 2, blast: 0.8 }],
    [monssen, asagumo, 206.6, 1.2, 4, { hits: 0 }],
    [helena, murasame, 208.2, 1.6, 6, { hits: 3, guns: 'cruiser', splash: 70 }],
  ])
    bombard(attacker, target, every(from, interval, count), options);

  explode(stage, positionOn(yudachi, 205.4, 0, 0, 10), 205.4, 1.8);
  addStarShell(stage, positionOn(monssen, 210, 40, 60, 360), 206.8, 219, { glow: 2600 });
  addStarShell(stage, positionOn(monssen, 210, -160, -90, 400), 207.6, 219, { glow: 0 });
  burnShip(yudachi, { t0: 205.4, t1: 219, at: [4, 0, 9], smoke: 0.9, fire: 1.3, heat: 1 });
  burnShip(yudachi, { t0: 206.2, t1: 219, at: [-26, 0, 7], smoke: 0.7, fire: 0.9, heat: 1 });
  burnShip(monssen, { t0: 209, t1: 219, at: [14, 0, 10], smoke: 1, fire: 1.4, heat: 1 });
  burnShip(monssen, { t0: 211, t1: 219, at: [-20, 0, 8], smoke: 1, fire: 1.3, heat: 1 });
  burnShip(sterett, { t0: 203, t1: 219, at: [-38, 0, 7], smoke: 0.6, fire: 0.8, heat: 1 });
  fireGlows.push(
    { stage, t0: 205.5, t1: 211, positionAt: (time) => positionOn(yudachi, time, 0, 0, 40), intensity: 8500 },
    { stage, t0: 211, t1: 219, positionAt: (time) => positionOn(monssen, time, 0, 0, 40), intensity: 9000 },
  );
}

/** 燃える艦が漂う海を、比叡が離れていく */
function buildAftermath() {
  const stage = stages.aftermath;
  const at = frame([-4600, 3400], 0);
  const period = [216, 232];
  const hiei = addSailingShip(stage, 'HID', 'kongo', path(at(-300, -300), at(-390, -390), at(-500, -450)), period, {
    name: '戦艦 比叡',
  });
  addSailingShip(stage, 'KRD', 'kongo', straightPath(...at(-1250, -1050), 128, 260), period, { name: '戦艦 霧島' });
  addSailingShip(stage, 'NGE', 'nagara', straightPath(...at(-1700, -900), 130, 280), period, { name: '軽巡 長良' });

  const wreck = (id, model, name, x, y, heading, roll, size) => {
    const ship = addSailingShip(stage, id, model, straightPath(...at(x, -y), heading, 6), period, {
      name,
      poses: poses([0, roll, 1.2, -0.6], [1, roll, 1.2, -0.6]),
      wakeStrength: () => 0,
    });
    burnShip(ship, { t0: 200, t1: 232, at: [14, 0, 10], smoke: size, fire: size * 1.2, heat: 1 });
    burnShip(ship, { t0: 201, t1: 232, at: [-24, 0, 8], smoke: size * 0.8, fire: size, heat: 1 });
    return ship;
  };
  wreck('ATG', 'atlanta', '軽巡 アトランタ', 900, -900, 70, 5, 1.1);
  wreck('YUG', 'jpdd', '駆逐艦 夕立', 420, 120, 10, 6, 0.9);
  wreck('CUG', 'ddus2', '駆逐艦 カッシング', -120, 760, 60, -7, 1);
  wreck('MOG', 'ddus2', '駆逐艦 モンセン', 1150, 240, 120, -5, 1);

  burnShip(hiei, { t0: 200, t1: 232, at: [24, 0, 26], smoke: 1.2, fire: 1.5, count: 240, heat: 1 });
  burnShip(hiei, { t0: 200, t1: 232, at: [-40, 0, 14], smoke: 1, fire: 1.2, heat: 1 });
  fireGlows.push({
    stage,
    t0: 210,
    t1: 232,
    positionAt: (time) => positionOn(hiei, time, 30, 0, 54),
    intensity: 1.1e4,
  });
  explode(stage, pos(...at(1150, -240), 12), 222.6, 1.6);
}
