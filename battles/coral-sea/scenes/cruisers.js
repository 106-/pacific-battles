/* 連合軍巡洋艦部隊 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, shootDown, torpedoAttack } from '../../../shared/show/attacks.js';
import { addShip, addWakeAndTrail, path, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { american } from '../ships.js';

export function buildCruisers() {
  const stage = stages.cruisers;
  const period = [135, 151];

  const australia = addShip(
    stage,
    'AUS',
    'australia',
    american({
      name: '豪重巡 オーストラリア',
      length: 192,
      path: path([-420, 0], [-60, 40], [260, -40], [480, -240]),
      pathTime: period,
    }),
  );
  addWakeAndTrail(australia, 192, 20.8, 135, 151);
  const cruiser = addShip(
    stage,
    'CHI',
    'neworleans',
    american({
      name: '米重巡 シカゴ',
      length: 180,
      path: path([-600, -480], [-240, -440], [90, -520], [330, -740]),
      pathTime: period,
    }),
  );
  addWakeAndTrail(cruiser, 179, 18.8, 135, 151);
  const brooklyn = addShip(
    stage,
    'HOB',
    'brooklyn',
    american({
      name: '豪軽巡 ホバート',
      length: 170,
      path: path([-560, 500], [-200, 520], [140, 420], [400, 230]),
      pathTime: period,
    }),
  );
  addWakeAndTrail(brooklyn, 170, 17, 135, 151);
  [
    [-60, 820, 320, 640],
    [260, 300, 620, 40],
    [60, -900, 420, -1120],
  ].forEach(([x, y, x2, y2], i) =>
    addWakeAndTrail(
      addShip(stage, null, 'ddus', {
        length: 106,
        path: path([x, y], [(x + x2) / 2, (y + y2) / 2 + 30], [x2, y2]),
        pathTime: period,
      }),
      106,
      10.9,
      135,
      151,
    ),
  );

  [
    [australia, 30, 58, 141.6],
    [australia, -60, 66, 142.4],
    [cruiser, 20, 40, 142.9],
    [australia, 70, 74, 143.4],
    [brooklyn, 0, 80, 143.9],
    [cruiser, -50, 52, 144.6],
  ].forEach(([s, forward, az, time], i) =>
    torpedoAttack(stage, 'betty', s, forward + (i % 2 ? 130 : -150), az, time, {
      miss: true,
      lane: (i % 3) - 1,
      distance: 760,
      run: 6,
    }),
  );
  shootDown(
    stage,
    'betty',
    [pos(1500, 1500, 120), pos(900, 900, 60), pos(420, 520, 46), pos(120, 300, 0)],
    138.6,
    142.2,
    { burnFrom: 0.35 },
  );
  [
    [145.2, -120, -60],
    [145.6, -40, 90],
    [146, 90, -70],
    [146.3, 160, 60],
    [146.6, 220, -30],
  ].forEach(([time, forward, starboard]) =>
    addSplash(stage, positionOn(australia, time, forward, starboard), time, 130, 1.3),
  );

  addFlight(stage, 'betty', [pos(3200, 3000, 1900), pos(900, 700, 1900), pos(-2200, -2300, 1900)], 140, 151, {
    scale: 2.4,
    formation: vFormation(9, 70, 0),
  });

  addAntiAirGuns(stage, [
    [australia, 138, 149, 34],
    [cruiser, 138, 149, 30],
    [brooklyn, 138, 149, 30],
  ]);
  addFlak(stage, [250, 350, 300], { t0: 138, t1: 149, count: 170, area: [1200, 240, 1000] });

  addClouds(stage, [0, 1500, 1900], { area: [11000, 200, 8000], count: 60, sizeFrom: 600, sizeTo: 1500, opacity: 0.6 });
}
