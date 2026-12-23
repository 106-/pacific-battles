/* ミッドウェー島 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds, addFlak, diveBomb, explode, shootDown } from '../../../shared/show/attacks.js';
import { addShip, addWake, poseAt } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addTracers } from '../../../shared/world/effects/lights-and-fire.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addWakeTrail } from '../../../shared/world/effects/water-surface.js';
import { american } from '../ships.js';
import { addIslandFacilities, floorHeight, FUEL_TANKS, HANGARS } from './island-facilities.js';

export function buildIsland() {
  const stage = stages.island;
  const antiAircraftPits = addIslandFacilities(stage);

  /** 地面から少し浮かせた、爆発や煙の位置 */
  const onGround = (x, y) => pos(x, y, floorHeight(x, y) + 5);

  // 魚雷艇
  [
    [
      [-1300, -300],
      [-500, 300],
      [600, 200],
      [1500, 900],
    ],
    [
      [1600, -300],
      [700, -100],
      [-300, -500],
      [-900, 200],
    ],
    [
      [300, 1500],
      [900, 900],
      [1800, 700],
      [2600, 1400],
    ],
    [
      [-2600, 200],
      [-1800, 600],
      [-900, 500],
      [100, 1200],
    ],
  ].forEach((course, i) => {
    const torpedoBoat = addShip(
      stage,
      i ? null : 'PTM',
      'ptboat',
      american({
        name: i ? null : '魚雷艇',
        labelHeight: 12,
        length: 24.4,
        calm: true,
        path: course,
        pathTime: [62, 100],
      }),
    );
    addWake(torpedoBoat, 24.4, 6.3, 1.6);
    addWakeTrail(stage, (time) => poseAt(torpedoBoat, time), 62, 100, 3.4, 24.4);
  });

  // 迎撃と空襲
  for (let i = 0; i < 4; i++)
    addFlight(
      stage,
      'kateB',
      [
        pos(-5200, 6800 - i * 170, 1500),
        pos(-3600, 3600 - i * 150, 1420),
        pos(-2500 + i * 40, 600 - i * 90, 1380),
        pos(-1900 + i * 60, -2600, 1380),
        pos(-900, -6200, 1500),
      ],
      69 + i * 2.6,
      90 + i * 2.6,
      { scale: 2.2, dropAt: 80 + i * 2.6, formation: vFormation(9, 44, 2) },
    );
  trackedFlights.islandAttackers = addFlight(
    stage,
    'zero',
    [
      pos(-4600, 6800, 2000),
      pos(-3200, 4300, 1900),
      pos(-1900, 2400, 1500),
      pos(-600, 2300, 1100),
      pos(400, 3300, 900),
      pos(-400, 4600, 1200),
    ],
    67,
    83,
    { scale: 2.2, formation: vFormation(5, 54, 4) },
  );
  addFlight(
    stage,
    'f4f',
    [
      pos(1500, 1200, 900),
      pos(200, 2200, 1300),
      pos(-1300, 3300, 1750),
      pos(-2500, 3000, 1500),
      pos(-2900, 1500, 900),
      pos(-1700, 400, 500),
    ],
    68.4,
    82,
    { scale: 2.2, formation: vFormation(4, 56, 4) },
  );

  shootDown(
    stage,
    'f4f',
    [pos(-1500, 3500, 1700), pos(-700, 2900, 1300), pos(200, 2500, 700), pos(900, 2300, 0)],
    73.4,
    79,
  );
  shootDown(
    stage,
    'f4f',
    [pos(-2300, 3300, 1500), pos(-2700, 2400, 1100), pos(-2500, 1500, 600), pos(-2100, 900, 0)],
    75,
    80.6,
  );
  shootDown(
    stage,
    'kateB',
    [pos(-3000, 3000, 1420), pos(-2400, 1800, 1100), pos(-1700, 700, 560), pos(-1000, -200, 0)],
    76.6,
    83,
  );

  const levelBombing = [
    [79.4, ...FUEL_TANKS[0]],
    [80.2, -2300, -1400],
    [81, -2650, -1560],
    [81.8, ...FUEL_TANKS[2]],
    [82.4, ...FUEL_TANKS[3], 2.6],
    [83.2, -1900, -1240],
    [84, -2100, -1720],
    [84.8, HANGARS[0][0] + 6, HANGARS[0][1], 2.2],
    [85.6, -1600, -1700],
    [86.2, -1250, -1560],
  ];

  levelBombing.forEach(([time, x, y, strength], i) => {
    explode(stage, onGround(x, y), time, strength || 1.4, i % 3 ? { colA: '#8d7f66', colB: '#51483a', heat: 1.6 } : {});
    if (i % 2)
      diveBomb(stage, 'val', onGround(x + 20, y - 10), time + 0.5, 60 + i * 31, { strength: 1.1, altitude: 2100 });
  });
  [
    [87.4, 2480, -2140, 1.8],
    [88.2, 1980, -2010],
    [89, 2650, -2040],
    [90, 1760, -2010, 1.6],
    [90.8, 2260, -1730],
    [91.6, 2900, -1840],
  ].forEach(([time, x, y, strength], i) =>
    diveBomb(stage, 'val', onGround(x, y), time, 100 + i * 33, { strength: strength || 1.2, altitude: 2100 }),
  );

  for (const [x, y, t0, size] of [
    [...FUEL_TANKS[0], 79.6, 2.6],
    [...FUEL_TANKS[2], 82, 3],
    [...FUEL_TANKS[3], 82.5, 2.4],
    [...HANGARS[0], 85, 2],
    [2480, -2140, 87.6, 1.3],
    [1760, -2010, 90.2, 1.5],
  ]) {
    addSmoke(stage, onGround(x, y), t0, 400, size, {
      count: 250,
      life: 19,
      rise: 200 * size,
      heat: 0.8,
      wind: [-15, 0, 8],
    });
    addFire(stage, onGround(x, y), t0, 400, size * 0.9);
  }
  for (const [x, y, t0] of [
    [-2300, -1400, 80.4],
    [-1900, -1240, 83.4],
    [1980, -2010, 88.4],
  ])
    addSmoke(stage, onGround(x, y), t0, 400, 0.8, { count: 120, wind: [-15, 0, 8], colA: '#6f675a', colB: '#4c463d' });
  addTracers(
    stage,
    antiAircraftPits.map(([x, y]) => ({ position: pos(x, y, floorHeight(x, y) + 3), count: 16, t0: 77, t1: 94 })),
  );
  addFlak(stage, [-2100, -900, 1250], { t0: 77, t1: 94, count: 330, area: [1300, 200, 1300] });
  addFlak(stage, [2300, -1800, 900], { t0: 84, t1: 95, count: 150, area: [900, 260, 800] });

  addClouds(stage, [-1500, 5000, 2500], {
    area: [19000, 240, 13000],
    count: 70,
    sizeFrom: 900,
    sizeTo: 2400,
    opacity: 0.55,
    colA: '#eee6da',
    colB: '#eee6da',
  });
}
