/* 飛行場への砲撃と、朝に飛び立つ米軍機。それに、浜に乗り上げた輸送船 */
import { clamp, createRandom, DEG, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights } from '../../../shared/show/aircraft.js';
import { addClouds, diveBomb, explode } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { path, positionOn, shipById, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { scatter, wallGeometry } from '../../../shared/world/scatter.js';
import { addShellSplash, addStarShell, fireSalvo, GUNS, random } from '../gunfire.js';
import { addSailingShip } from '../ships.js';
import { findShore, groundHeight, onRunway } from '../world/coast.js';

/** 滑走路から見た [前, 左] の地面の点 */
const onField = (forward, left, height = 0) => {
  const [x, y] = onRunway(forward, left);
  return pos(x, y, groundHeight(x, y, 'lunga') + height);
};

export function buildAirfield() {
  buildBombardment();
  buildTakeoff();
  buildBeached();
}

function buildBombardment() {
  const stage = stages.bombardment;
  const period = [272, 285];
  const suzuya = addSailingShip(stage, 'SUZ', 'mogami', straightPath(8600, 4300, 172, 190), period, {
    name: '重巡 鈴谷',
  });
  const maya = addSailingShip(stage, 'MAY', 'atago', straightPath(9420, 4180, 172, 190), period, { name: '重巡 摩耶' });
  addSailingShip(stage, 'TNB', 'nagara', straightPath(7300, 4900, 172, 200), period);
  addSailingShip(stage, 'DBB', 'jpdd', straightPath(10400, 4700, 172, 200), period);

  for (const [ship, first] of [
    [suzuya, 274.7],
    [maya, 275.3],
  ])
    for (let i = 0; i < 7; i++) {
      const time = first + i * 1.25;
      const landing = onField((random() - 0.5) * 1100, (random() - 0.4) * 330);
      fireSalvo(stage, ship, landing, time, {
        ...GUNS.cruiser,
        flightTime: 2.6,
        apex: 1100,
        scatter: 160,
        flashSize: 62,
      });
      for (let j = 0; j < 3; j++) {
        const point = landing.clone().add(new THREE.Vector3((random() - 0.5) * 240, 5, (random() - 0.5) * 200));
        explode(stage, point, time + 2.6 + j * 0.16, 1.5, { colA: '#5c5040', colB: '#2c241b', heat: 2.4 });
      }
    }
  [
    [-260, 142],
    [120, 144],
    [330, 60],
    [470, 150],
    [-60, 230],
  ].forEach(([forward, left], i) => {
    addFire(stage, onField(forward, left, 1), 276 + i * 0.4, 290, 1.7);
    addSmoke(stage, onField(forward, left, 3), 276 + i * 0.4, 290, 1.2, { heat: 1.1 });
  });
  addStarShell(stage, onField(-100, 100, 420), 273, 290, { glow: 0 });
  addStarShell(stage, onField(420, -60, 380), 274, 290, { glow: 0 });
  fireGlows.push({
    stage,
    t0: 276.4,
    t1: 290,
    positionAt: () => onField(80, 120, 70),
    intensity: 1.2e4,
    color: '#ffb070',
  });
}

/** 朝の飛行場から次々に飛び立つSBD。夜明けには静けさが戻っている */
function buildTakeoff() {
  const stage = stages.airfield;
  [282.4, 284, 285.6, 287.2].forEach((time, i) => {
    const flight = addFlight(
      stage,
      'sbd',
      [
        onField(-620, 0, 2.6),
        onField(-300, 0, 2.6),
        onField(180, 0, 3.4),
        onField(700, 0, 42),
        onField(1700, 60, 190),
        onField(3600, 420, 460),
      ],
      time - 3,
      time + 7,
      { scale: 1.3, ease: 1.5, bank: 1 },
    );
    if (i === 1) trackedFlights.takeoff = flight;
  });
  [
    [-260, 146, 1.3],
    [330, 70, 1.1],
    [520, 210, 1.5],
  ].forEach(([forward, left, size], i) =>
    addSmoke(stage, onField(forward, left, 3), 268 - i, 300, size, {
      count: 150,
      life: 15,
      wind: [-16, 0, -5],
      heat: 0.4,
    }),
  );
  trackedFlights.dawnPatrol = addFlight(
    stage,
    'f4f',
    [onField(-2600, 300, 260), onField(-900, 120, 170), onField(700, 40, 210), onField(2600, -200, 420)],
    434.6,
    443,
    {
      scale: 1.6,
      formation: [
        [0, 0, 0],
        [-46, -3, 40],
        [-92, -6, 84],
      ],
    },
  );
  addClouds(stage, [8000, -14000, 2000], { area: [26000, 260, 8000], count: 80, sizeFrom: 900, sizeTo: 2400 });
}

/** 浜へまっすぐ乗り上げる4隻。[id, 名前, 浜の x, 乗り上げる時刻] */
const BEACHING = [
  ['TA1', '鬼怒川丸', -10900, 444.8],
  ['TA2', '宏川丸', -11600, 446.4],
  ['TA3', '山浦丸', -10150, 447.6],
  ['TA4', '山月丸', -12350, 443.2],
];

function buildBeached() {
  const stage = stages.beached;
  const morning = 451.3;
  BEACHING.forEach(([id, name, x, time], i) => {
    const shore = findShore(x);
    const grounded = shore + 56;
    const heading = -90 + (i - 1.5) * 5;
    const start = (distance) => [x - Math.cos(heading * DEG) * distance, grounded - Math.sin(heading * DEG) * distance];
    const ship = addSailingShip(
      stage,
      id,
      'jpcargo',
      path(start(620), start(300), start(0)),
      [time - 17, time],
      {
        name,
        labelHeight: 40,
        turn: 0,
        pace: (progress) => 1 - (1 - progress) ** 1.35,
        wakeStrength: (now) => clamp((time - now) / 5),
        // 浅瀬に乗って艦首が少し持ち上がる
        poses: [
          [time - 1.6, 0, 0, 0],
          [time + 0.4, i % 2 ? 2.4 : -2, 0.4, 1.7],
        ],
      },
      time + 8,
    );
    burnShip(ship, { t0: morning - 1 + i * 0.4, t1: 470, at: [12, 0, 11], smoke: 1.7, fire: 1.5, heat: 0.8 });
    burnShip(ship, { t0: morning + 0.6 + i * 0.5, t1: 470, at: [-34, 0, 11], smoke: 1.5, fire: 1.3, heat: 0.7 });
    unloadBoats(stage, x, shore, i);
  });

  [
    ['TA1', 453.6, 20, 0],
    ['TA3', 455.4, -30, 0],
    ['TA2', 457.2, 8, 0],
    ['TA1', 459.2, -24, 40],
    ['TA3', 460.8, 26, 0],
  ].forEach(([id, time, forward, starboard], i) => {
    const ship = shipById[id];
    const bomb = diveBomb(
      stage,
      'sbd',
      positionOn(ship, time, forward, starboard, starboard ? 0 : 13),
      time,
      70 + i * 17,
      {
        miss: starboard > 0,
        lane: (i % 3) - 1,
        strength: 1.4,
      },
    );
    if (i === 1) trackedFlights.beachBomber = bomb;
  });
  // 陸からの砲撃
  for (let i = 0; i < 10; i++) {
    const x = -12400 + ((i * 617) % 2500);
    const y = findShore(x);
    if (i % 3)
      explode(stage, pos(x, y - 40, groundHeight(x, y - 40, 'lunga') + 4), 451.8 + i * 1.05, 1.1, {
        colA: '#6b5c49',
        colB: '#332a20',
      });
    else addShellSplash(stage, pos(x, y + 70), 451.8 + i * 1.05, 46);
  }
  addSupplies(stage);
  addClouds(stage, [-9000, -14000, 2000], { area: [26000, 260, 8000], count: 80, sizeFrom: 900, sizeTo: 2400 });
}

/** 船と浜を往復する上陸用の舟艇 */
function unloadBoats(stage, x, shore, i) {
  for (let j = 0; j < 4; j++) {
    const start = 443 + i * 0.7 + j * 1.5;
    const side = j % 2 ? 1 : -1;
    const boat = addSailingShip(
      stage,
      null,
      'lcvp',
      path([x + side * 34, shore + 110], [x + side * (60 + j * 10), shore + 50], [x + side * (70 + j * 14), shore + 2]),
      [start, start + 8],
      { side: 'jp', labelHeight: 6, calm: true, turn: 0, trailWidth: 0.8 },
    );
    boat.node.scale.setScalar(1.3);
  }
}

/** 浜に積まれた米や弾薬の箱 */
function addSupplies(stage) {
  const seeded = createRandom(2000);
  const boxes = Array.from({ length: 260 }, () => {
    const [, , x] = BEACHING[Math.floor(seeded() * BEACHING.length)];
    const pile = x + (seeded() - 0.5) * 240;
    const y = findShore(pile) - 9 - seeded() * 26;
    return {
      x: pile,
      y,
      length: 1.6 + seeded() * 1.6,
      width: 1.2 + seeded() * 1.2,
      height: 1 + seeded() * 1.7,
      angle: seeded() * 3,
      base: groundHeight(pile, y, 'lunga'),
    };
  });
  const colors = ['#8d7a52', '#6f6644', '#a08c62', '#5c5a40'];
  scatter(stage, wallGeometry(), boxes, (_, i) => colors[i % colors.length]);
}
