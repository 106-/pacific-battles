/* 立体地図 */
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fromLonLat } from '../geography.js';

const BLUE = '#2f78b8';
const ORANGE = '#e0843c';

export function buildChart() {
  const arrow = (points, options) =>
    addArrow(
      stages.chart,
      points.map(([longitude, latitude]) => fromLonLat(longitude, latitude, 900)),
      { width: 400, overTerrain: true, ...options },
    );
  const fly = (type, points, t0, t1, count, scale = 30) =>
    addFlight(
      stages.chart,
      type,
      points.map(([longitude, latitude, height]) => fromLonLat(longitude, latitude, height)),
      t0,
      t1,
      { scale, formation: vFormation(count, 720, 30) },
    );
  const smoke = (longitude, latitude, size, t0, t1) =>
    addSmoke(stages.chart, fromLonLat(longitude, latitude, 60), t0, t1, size, {
      count: 70,
      rise: 1500,
      life: 14,
      wind: [-170, 0, 120],
      heat: 0.5,
    });

  // 島をめぐる戦い
  smoke(160.05, -9.42, 5, -12, 35.7);
  fly(
    'sbdN',
    [
      [160.1, -9.45, 700],
      [159.6, -9, 1700],
      [158.8, -8.3, 2300],
      [157.6, -8.5, 2500],
    ],
    13.6,
    24.6,
    5,
  );
  fly(
    'f4f',
    [
      [160.2, -9.6, 900],
      [159.9, -8.9, 2100],
      [159.3, -8.2, 3000],
      [158.4, -7.4, 3300],
    ],
    14.4,
    25,
    5,
  );

  // 日本軍の作戦：北から戦艦が、北西から輸送船が向かう
  arrow(path([160.1, -4.2], [160.75, -6.8], [160.3, -8.4], [159.9, -9.2]), {
    t0: 25.2,
    t1: 28.8,
    end: 35.4,
    width: 460,
  });
  arrow(path([155.8, -7.1], [157.4, -7.55], [158.7, -8.4], [159.8, -9.25]), {
    t0: 29.4,
    t1: 33.6,
    end: 35.4,
    color: ORANGE,
    width: 380,
  });

  // 海戦のあと
  for (const [longitude, latitude, size] of [
    [159.72, -9.02, 5],
    [159.95, -9.24, 6],
    [158.6, -8.3, 5],
    [157.2, -8.8, 4],
  ])
    smoke(longitude, latitude, size, 450, 476.5);
  arrow(path([159.6, -9.1], [159, -7.9], [156.4, -7.1], [153.4, -4.6]), {
    t0: 484.4,
    t1: 488.4,
    end: 494.8,
    width: 420,
  });
  arrow(path([161.2, -10.4], [160, -9.8], [158.2, -8.7], [155.6, -7.2]), {
    t0: 487,
    t1: 491,
    end: 494.8,
    color: BLUE,
    width: 420,
  });
}
