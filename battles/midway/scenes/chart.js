/* 縮尺地図 */
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fromLonLat } from '../geography.js';

export function buildChart() {
  const arrow = (chartName, points, options) =>
    addArrow(
      stages[chartName],
      points.map(([longitude, latitude, height = 900]) => fromLonLat(longitude, latitude, height, chartName)),
      { width: 400, overTerrain: true, ...options },
    );
  const BLUE = '#2f78b8';
  arrow('chart', path([134, 31.4], [146, 31.8], [160, 35.6], [172, 36.2], [179.4, 31.4]), {
    t0: 4,
    t1: 11,
    end: 23.6,
    width: 480,
  });
  arrow('chart', path([135, 30], [150, 31.5], [166, 34], [175, 34.2]), {
    t0: 15,
    t1: 19,
    end: 23.6,
    color: '#e0643c',
    width: 380,
  });
  arrow('chart', path([146.4, 15], [158, 18], [170, 24.4], [179, 27.4]), {
    t0: 16,
    t1: 20,
    end: 23.6,
    color: '#e0843c',
    width: 380,
  });
  arrow('chart', path([142, 41.4], [158, 45], [176, 49.6], [190, 52.4]), {
    t0: 17,
    t1: 21,
    end: 23.6,
    color: '#e0843c',
    width: 380,
  });
  arrow('midwayChart', path([187, 32.4], [185.6, 32.4], [184.6, 31.9]), {
    t0: 26,
    t1: 31,
    end: 33.6,
    color: BLUE,
    width: 330,
  });
  arrow('midwayChart', path([177.2, 33.4], [178.8, 32], [180, 30.6]), { t0: 27.4, t1: 32.4, end: 33.6, width: 330 });

  // 索敵線（利根4号機ほか）
  for (const [latitude, longitude, t0] of [
    [30.9, 185.6, 98.6],
    [29.7, 185.8, 99],
    [32.1, 185.2, 99.4],
    [28.4, 184.6, 99.8],
  ]) {
    arrow(
      'midwayChart',
      path([180.5, 30.5], [(180.5 + longitude) / 2, (30.5 + latitude) / 2, 2100], [longitude, latitude]),
      { t0, t1: t0 + 3.4, end: 105.6, color: '#c9a24a', width: 210 },
    );
  }
  arrow('midwayChart', path([183.6, 31.9], [182.7, 31.6, 2300], [181.4, 30.7]), {
    t0: 152.8,
    t1: 156,
    end: 159.6,
    color: BLUE,
    width: 380,
  });
  arrow('midwayChart', path([184, 31.1], [182.9, 30.8, 2300], [181.5, 30.4]), {
    t0: 154.4,
    t1: 157.4,
    end: 159.6,
    color: BLUE,
    width: 380,
  });
  arrow('midwayChart', path([183.4, 32], [181.8, 32.1, 2300], [180, 32]), {
    t0: 153.4,
    t1: 157,
    end: 159.6,
    color: '#6d95b4',
    width: 260,
  });
  arrow('midwayChart', path([181.1, 30.9], [182.1, 31.2, 2200], [183.2, 31]), {
    t0: 230.6,
    t1: 232.8,
    end: 233.8,
    width: 380,
  });
  arrow('midwayChart', path([180.5, 30.9], [178.8, 31.4], [177, 32]), { t0: 374, t1: 378, end: 383.6, width: 320 });
  arrow('midwayChart', path([182.6, 31.6], [183.8, 31.8], [185.4, 31.4]), {
    t0: 375,
    t1: 379,
    end: 383.6,
    color: BLUE,
    width: 320,
  });
  arrow('chart', path([177, 33.4], [166, 34], [152, 33], [142, 32.4]), { t0: 385, t1: 390, end: 395.6, width: 420 });
  arrow('chart', path([176, 29.4], [166, 27], [152, 21]), {
    t0: 385.6,
    t1: 390.4,
    end: 395.6,
    color: '#e0843c',
    width: 340,
  });

  addSmoke(stages.midwayChart, fromLonLat(180.72, 30.5, 60, 'midwayChart'), 202, 500, 8, {
    count: 80,
    rise: 1900,
    life: 14,
    wind: [-170, 0, 120],
    heat: 0.5,
  });
  addSmoke(stages.midwayChart, fromLonLat(183.48, 30.8, 60, 'midwayChart'), 246, 276, 6, {
    count: 60,
    rise: 1500,
    life: 13,
    wind: [-150, 0, 100],
    heat: 0.4,
  });
  addSmoke(stages.midwayChart, fromLonLat(179.7, 31.65, 60, 'midwayChart'), 283, 500, 7, {
    count: 70,
    rise: 1700,
    life: 14,
    wind: [-160, 0, 110],
    heat: 0.4,
  });
  addSmoke(stages.midwayChart, fromLonLat(182.62, 28.21, 40, 'midwayChart'), 82, 150, 5, {
    count: 60,
    rise: 1300,
    life: 13,
    wind: [-130, 0, 90],
    heat: 0.4,
  });
}
