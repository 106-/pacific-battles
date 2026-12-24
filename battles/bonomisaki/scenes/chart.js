/* 立体地図 */
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fromLonLat } from '../geography.js';

const BLUE = '#2f78b8';

export function buildChart() {
  const arrow = (points, options) =>
    addArrow(
      stages.chart,
      points.map(([longitude, latitude]) => fromLonLat(longitude, latitude, 900)),
      { width: 400, overTerrain: true, ...options },
    );
  const fly = (type, points, t0, t1, count) =>
    addFlight(
      stages.chart,
      type,
      points.map(([longitude, latitude, height]) => fromLonLat(longitude, latitude, height)),
      t0,
      t1,
      { scale: 30, formation: vFormation(count, 720, 30) },
    );
  const smoke = (longitude, latitude, size, t0, t1) =>
    addSmoke(stages.chart, fromLonLat(longitude, latitude, 60), t0, t1, size, {
      count: 70,
      rise: 1500,
      life: 14,
      wind: [-170, 0, 120],
      heat: 0.5,
    });

  // 沖縄本島の西の浜へ向かう米軍
  arrow(path([124.6, 24.9], [125.9, 25.6], [127, 26.2], [127.62, 26.4]), {
    t0: 3,
    t1: 7,
    end: 22.2,
    color: BLUE,
    width: 460,
  });
  smoke(127.75, 26.35, 4, -12, 33.4);
  smoke(127.85, 26.55, 3, -10, 33.4);

  // 九州から飛び立つ特攻機
  [
    [130.8, 31.4, 129.4, 29.2, 127.8, 26.7, 0],
    [130.3, 31.5, 128.7, 29.4, 127.4, 26.8, 1.3],
    [131.4, 31.6, 130.3, 29, 128.5, 26.6, 2.4],
  ].forEach(([lon0, lat0, lon1, lat1, lon2, lat2, delay]) =>
    fly(
      'zero52N',
      [
        [lon0, lat0, 1500],
        [lon1, lat1, 3000],
        [lon2, lat2, 1700],
      ],
      12 + delay,
      24 + delay,
      7,
    ),
  );
  arrow(path([130.6, 31.2], [129.6, 29.5], [128.6, 27.9], [127.9, 26.9]), {
    t0: 12.4,
    t1: 16.4,
    end: 22.3,
    width: 420,
  });

  // 大和に命じられた道のり
  arrow(path([132, 33.6], [132.15, 32.3], [131.5, 31], [129.8, 30.9], [128.3, 29.4], [127.6, 26.9]), {
    t0: 23.4,
    t1: 30,
    end: 33.4,
    width: 480,
  });

  // 戦いのあと
  smoke(127.75, 26.2, 5, 400, 449);
  smoke(127.9, 26.5, 4, 402, 449);
}
