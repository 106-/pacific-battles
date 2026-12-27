/* 立体地図 */
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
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
      { width: 420, overTerrain: true, ...options },
    );
  /** 海図の上を飛ぶ大きな飛行機 */
  const fly = (type, points, t0, t1, count) =>
    addFlight(
      stages.chart,
      type,
      points.map(([longitude, latitude, height]) => fromLonLat(longitude, latitude, height)),
      t0,
      t1,
      { scale: 34, formation: vFormation(count, 800, 30) },
    );
  const smoke = (longitude, latitude, size, t0, t1) =>
    addSmoke(stages.chart, fromLonLat(longitude, latitude, 60), t0, t1, size, {
      count: 70,
      rise: 1700,
      life: 14,
      wind: [-170, 0, 120],
      heat: 0.5,
    });

  // 飛行場への総攻撃と、助けに来る米艦隊を待つ日本艦隊
  smoke(160.05, -9.45, 5, 0, 37);
  smoke(164.3, -10.57, 5, 15.2, 19.4);
  smoke(164.13, -12.42, 7, 17, 19.4);
  arrow(
    [
      [159.75, -9.72],
      [159.88, -9.62],
      [160.02, -9.48],
    ],
    { t0: 26.4, t1: 29, end: 36.3, width: 230 },
  );
  arrow(
    [
      [162.4, -4.6],
      [162.9, -5.8],
      [163.2, -7.2],
    ],
    { t0: 29.4, t1: 33.4, end: 36.3 },
  );
  arrow(
    [
      [167.4, -12.4],
      [166.8, -11.6],
      [165.6, -9.6],
    ],
    { t0: 30.6, t1: 34.6, end: 36.3, color: BLUE },
  );

  // 夜明けの索敵
  fly(
    'sbd',
    [
      [166.6, -8.9, 1900],
      [165.4, -8.1, 2200],
      [164, -7.3, 2100],
      [162.6, -6.5, 2300],
    ],
    96,
    105,
    2,
  );
  fly(
    'kateN',
    [
      [163.8, -7.2, 2500],
      [165, -8, 2300],
      [166.4, -8.9, 2400],
      [167.8, -9.8, 2300],
    ],
    96.4,
    105.4,
    2,
  );

  // エンタープライズの離脱
  arrow(
    [
      [167.5, -9.1],
      [168.1, -10.2],
      [168.6, -11.8],
    ],
    { t0: 397.6, t1: 401.4, end: 403, color: BLUE },
  );
  smoke(166.7, -8.64, 6, 396, 404);
  arrow(
    [
      [164.6, -7.8],
      [165.4, -8.1],
      [166.4, -8.5],
    ],
    { t0: 398.4, t1: 402, end: 403, color: ORANGE, width: 360 },
  );

  // 海戦のあと：ホーネットが沈んだ場所と、引き揚げる両軍
  smoke(166.7, -8.64, 6, 474, 531);
  arrow(
    [
      [163.6, -5.8],
      [162.6, -4.6],
      [161.4, -3.5],
    ],
    { t0: 477, t1: 482, end: 488.7 },
  );
  arrow(
    [
      [167.9, -10],
      [168.5, -11.6],
      [168.8, -13],
    ],
    { t0: 478, t1: 483, end: 488.7, color: BLUE },
  );

  // 第三次ソロモン海戦へ
  arrow(
    [
      [159.2, -6.6],
      [159.4, -7.8],
      [159.8, -9],
    ],
    { t0: 521, t1: 525, end: 531, width: 400 },
  );
  arrow(
    [
      [162.6, -11.8],
      [161.4, -10.9],
      [160.6, -9.9],
    ],
    { t0: 521.8, t1: 526, end: 531, color: BLUE, width: 400 },
  );
}
