/* オアフ島の全景：編隊の進路と飛行場の煙 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';

const ORANGE = '#e0641f';

export function buildIsland() {
  const stage = stages.island;
  const addCourse = (points, options) =>
    addArrow(
      stage,
      points.map((point) => pos(...point)),
      { width: 900, overTerrain: true, ...options },
    );
  /** 急降下爆撃隊：島の中央を南下 */
  const throughCenter = [
    [6000, 80000, 6500],
    [-1500, 50000, 6000],
    [-9000, 33000, 5200],
    [-8600, 17000, 4600],
    [-4200, 6200, 3600],
    [-900, 1200, 2600],
  ];
  /** 雷撃隊：西岸を回る */
  const alongWestCoast = [
    [6000, 80000, 6500],
    [-9000, 46500, 6000],
    [-24000, 35000, 5200],
    [-35500, 21000, 4600],
    [-33000, 3500, 4000],
    [-19000, -1500, 3600],
    [-3400, 700, 2200],
  ];
  /** 水平爆撃隊：南へ回り込む */
  const fromSouth = [
    [-35500, 21000, 4600],
    [-35500, 3000, 4600],
    [-25000, -13500, 4600],
    [-9000, -12500, 4200],
    [-900, -4000, 3200],
  ];
  addCourse(throughCenter, { t0: 42, t1: 57, end: 66 });
  addCourse(alongWestCoast, { t0: 43, t1: 60, end: 66, width: 800 });
  addCourse(fromSouth, { t0: 51, t1: 62, end: 66, width: 700, color: ORANGE });

  [
    [throughCenter, 'val', 42, 57],
    [alongWestCoast, 'kateT', 43, 60],
    [fromSouth, 'kateB', 51, 62],
  ].forEach(([course, type, t0, t1]) =>
    addFlight(
      stage,
      type,
      course.map(([x, y, height]) => pos(x, y, height + 1500)),
      t0,
      t1 + 3,
      { scale: 105, formation: vFormation(5, 2100, 60), ease: 0.8 },
    ),
  );

  // 第二波
  addCourse(
    path([30000, 62000, 6000], [27000, 40000, 5600], [23500, 22000, 5000], [16000, 7000, 4300], [3500, 900, 2800]),
    {
      t0: 200,
      t1: 205.5,
      end: 207,
    },
  );
  addCourse(
    path([27000, 40000, 5600], [33000, 14000, 5000], [27000, -11000, 4600], [9000, -12500, 4000], [1500, -4600, 2800]),
    { t0: 200.6, t1: 206, end: 207, width: 800, color: ORANGE },
  );

  // 各飛行場の煙
  for (const [x, y, size] of [
    [-7980, 13180, 1],
    [900, -3150, 1],
    [19700, 9525, 1],
    [-8290, -4320, 0.8],
    [300, -200, 1.6],
  ])
    addSmoke(stage, pos(x, y, 60), 190, 300, 20 * size, {
      count: 70,
      rise: 2600 * size,
      life: 12,
      wind: [-420, 0, 260],
      heat: 0.4,
      opacity: 0.8,
    });
}
