/* 立体地図 */
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fromLonLat } from '../geography.js';

export function buildChart() {
  const BLUE = '#2f78b8';
  const arrow = (points, options) =>
    addArrow(
      stages.chart,
      points.map(([longitude, latitude]) => fromLonLat(longitude, latitude, 900)),
      { width: 430, overTerrain: true, ...options },
    );
  arrow(path([115.3, 5.8], [117.3, 9.6], [119.7, 12.3], [122.2, 12.7], [124.4, 12.7], [126, 12.2], [125.7, 11.05]), {
    t0: 42.8,
    t1: 48.5,
    end: 57.6,
  });
  arrow(path([115.8, 5.6], [118.6, 8.2], [122, 8.9], [124.6, 9.3], [125.35, 10.4]), {
    t0: 44.6,
    t1: 49.5,
    end: 57.6,
    color: '#e0843c',
    width: 360,
  });
  arrow(path([131.6, 24.2], [129, 21.6], [126.6, 19.2]), { t0: 50, t1: 53, end: 57.6, width: 380 });
  arrow(path([126.2, 14.6], [126.4, 16.6], [126.3, 18.4]), { t0: 52.4, t1: 56, end: 57.6, color: BLUE, width: 380 });
  arrow(path([125.9, 14.5], [126.2, 16.4], [126, 18.2]), { t0: 154.5, t1: 158.5, end: 167.7, color: BLUE, width: 380 });
  arrow(path([122.4, 12.95], [123.6, 12.75], [124.6, 12.7], [125.6, 12.7]), {
    t0: 160.6,
    t1: 164.6,
    end: 167.7,
    width: 300,
  });
  arrow(path([125.6, 12.9], [126.4, 12.3], [126.45, 11.9]), { t0: 223, t1: 227, end: 233.6, width: 260 });
  arrow(path([125.7, 18], [125.4, 15.8], [125, 13.2]), { t0: 361, t1: 366, end: 371.6, color: BLUE, width: 340 });
  arrow(path([126.1, 12.4], [124.5, 12.65], [122.4, 12.3], [120.6, 11.6]), {
    t0: 365,
    t1: 369.5,
    end: 371.6,
    width: 300,
  });
  arrow(path([126, 20.4], [127.8, 22.4], [130, 24.2]), { t0: 374, t1: 379, end: 391.5, width: 300 });
  arrow(path([121.6, 11.9], [119.6, 11.2], [117.4, 9.2], [115.4, 6]), { t0: 373.4, t1: 379, end: 391.5, width: 320 });

  for (const [longitude, latitude, size, t0] of [
    [122.55, 13.1, 8, 146],
    [125.35, 10.25, 8, 222],
    [126.2, 11.5, 8, 360],
    [125.9, 19.4, 9, 360],
  ])
    addSmoke(stages.chart, fromLonLat(longitude, latitude, 60), t0, 500, size, {
      count: 70,
      rise: 1700,
      life: 14,
      wind: [-170, 0, 120],
      heat: 0.5,
    });
}
