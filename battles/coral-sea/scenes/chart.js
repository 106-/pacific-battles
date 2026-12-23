/* 立体地図 */
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fromLonLat } from '../geography.js';

export function buildChart() {
  const arrow = (points, options) =>
    addArrow(
      stages.chart,
      points.map(([longitude, latitude, height = 900]) => fromLonLat(longitude, latitude, height)),
      { width: 520, overTerrain: true, ...options },
    );
  arrow(path([152.5, -5], [153.2, -7.5], [152.7, -10], [151.9, -11.4], [149.5, -11.3], [147.35, -9.9]), {
    t0: 9.5,
    t1: 16,
    end: 27.5,
    color: '#e0843c',
  });
  arrow(path([153.6, -1.4], [158.5, -3.2], [162.8, -7], [163.1, -11], [159.5, -11.6], [156.5, -12.4]), {
    t0: 11,
    t1: 17.5,
    end: 27.5,
  });
  arrow(path([162.6, -16.8], [160, -15.6], [157.6, -13.8]), { t0: 18.6, t1: 23, end: 27.5, color: '#2f78b8' });
  arrow(path([162.9, -15.6], [161, -14.4], [158.6, -12.8]), {
    t0: 19.4,
    t1: 23.6,
    end: 27.5,
    color: '#2f78b8',
    width: 420,
  });
  arrow(path([154.75, -14.1, 1200], [155.1, -13.3, 2600], [155.6, -12.5, 2400], [155.98, -12, 1000]), {
    t0: 179,
    t1: 184.6,
    end: 186,
    color: '#2f78b8',
    width: 330,
  });
  arrow(path([156.3, -12, 1200], [156.05, -12.8, 2600], [155.4, -13.7, 2400], [154.95, -14.2, 1000]), {
    t0: 179.4,
    t1: 184.8,
    end: 186,
    width: 330,
  });

  addFlight(
    stages.chart,
    'sbd',
    [
      fromLonLat(154.75, -14.1, 2600),
      fromLonLat(155.1, -13.3, 3700),
      fromLonLat(155.6, -12.5, 3500),
      fromLonLat(156, -12, 2200),
    ],
    179.5,
    186,
    { scale: 38, formation: vFormation(7, 900, 40) },
  );
  addFlight(
    stages.chart,
    'val',
    [
      fromLonLat(156.3, -12, 2600),
      fromLonLat(156.05, -12.8, 3700),
      fromLonLat(155.4, -13.7, 3500),
      fromLonLat(154.95, -14.2, 2200),
    ],
    179.9,
    186.4,
    { scale: 38, formation: vFormation(7, 900, 40) },
  );

  arrow(path([156.2, -11.2], [157.2, -9.4], [156.4, -7.6], [154.4, -5.4]), { t0: 285.4, t1: 290, end: 305 });
  arrow(path([152.6, -9.6], [153, -7.4], [152.6, -5.2]), {
    t0: 286,
    t1: 290.4,
    end: 305,
    color: '#e0843c',
    width: 460,
  });
  arrow(path([155.6, -15.8], [157.4, -17.4], [160.4, -18.9]), { t0: 286.4, t1: 291, end: 305, color: '#2f78b8' });

  addSmoke(stages.chart, fromLonLat(155.58, -15.25, 60), 284, 400, 9, {
    count: 80,
    rise: 2200,
    life: 14,
    wind: [-190, 0, 120],
    heat: 0.5,
  });
  addSmoke(stages.chart, fromLonLat(152.92, -10.48, 60), 284, 400, 8, {
    count: 70,
    rise: 1900,
    life: 14,
    wind: [-190, 0, 120],
    heat: 0.5,
  });
}
