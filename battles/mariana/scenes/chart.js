/* 立体地図 */
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { showDuring } from '../../../shared/world/effects/timed.js';
import { fromLonLat, UNITS_PER_KILOMETER } from '../geography.js';
import { AMERICAN_RANGE } from '../labels.js';

const BLUE = '#2f78b8';
const ORANGE = '#e0843c';
const GOLD = '#c8912e';

export function buildChart() {
  const arrow = (points, options) =>
    addArrow(
      stages.chart,
      points.map(([longitude, latitude]) => fromLonLat(longitude, latitude, 900)),
      { width: 400, overTerrain: true, ...options },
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

  // 日本本土へ向かう線と、島々への空襲
  arrow(path([145.6, 15.8], [145.2, 19.6], [143.6, 26.6]), { t0: 14, t1: 18, end: 20.9, color: GOLD, width: 460 });
  arrow(path([147, 14.6], [146.6, 15.1], [146, 15.25]), { t0: 22, t1: 25, end: 32.6, color: BLUE, width: 260 });
  arrow(path([146.8, 14], [146, 13.6], [145.15, 13.5]), { t0: 22.6, t1: 25.6, end: 32.6, color: BLUE, width: 260 });
  const strike = [
    [147.3, 14.2, 2100],
    [146.6, 14.9, 2500],
    [145.7, 15.4, 2300],
    [144.6, 16, 2900],
  ];
  fly('f6f', strike, 23, 31, 7);
  fly(
    'sb2c',
    strike.map(([longitude, latitude, height]) => [longitude + 0.2, latitude - 1.5, height + 200]),
    23.8,
    32,
    7,
  );
  smoke(145.75, 15.2, 6, 26, 66);
  smoke(145.62, 14.95, 5, 26.6, 66);
  smoke(144.8, 13.5, 6, 27, 66);

  // あ号作戦
  arrow(path([124.6, 12.7], [130, 11.3], [136, 12.6], [141.4, 14.2]), { t0: 58, t1: 63, end: 65.6 });
  arrow(path([127.6, 0.4], [129, 5], [130.4, 9.6]), { t0: 59.6, t1: 63.6, end: 65.6, color: ORANGE, width: 330 });

  // アウトレンジ
  addRange(AMERICAN_RANGE, '#7cc6f2', 98.4, 113.9);
  arrow(path([143.2, 14.4], [142, 14.1], [140.7, 13.7]), { t0: 101, t1: 104, end: 113.8, color: BLUE });
  arrow(path([137, 13.1], [139.6, 14.2], [143, 14.7]), { t0: 107.6, t1: 111.4, end: 113.8, width: 460 });

  // 第一波と第二波がレーダーに映る
  addRange({ longitude: 143.9, latitude: 14.4, kilometers: 240 }, '#8fe0a8', 181.9, 187.5);
  arrow(path([139.5, 13], [141.2, 13.5], [143.2, 14.1]), { t0: 182.4, t1: 187, end: 187.5, width: 330 });
  arrow(path([137.3, 12.5], [139.4, 12.4], [141.6, 13]), { t0: 183.6, t1: 187.4, end: 187.5, width: 330 });
  const raid = [
    [139.4, 13.1, 1900],
    [141.4, 13.65, 2300],
    [143.6, 14.2, 2100],
  ];
  fly('zeroB', raid, 181.9, 188.5, 9);

  // 午後の攻撃隊。敵を見ずに引き返す線と、グアム島へ向かう線
  arrow(path([137.6, 12.6], [139.8, 14.6], [141.4, 16.6], [140, 17.6]), { t0: 303, t1: 307, end: 312.9, width: 300 });
  arrow(path([137.8, 12], [140.6, 10.8], [142.6, 11], [141.6, 9.8]), { t0: 303.6, t1: 307.6, end: 312.9, width: 300 });
  arrow(path([138, 12.3], [141.2, 12.4], [144.4, 13.3]), { t0: 305.4, t1: 309.4, end: 312.9, width: 360 });
  fly(
    'judy',
    [
      [139.4, 12.4, 1900],
      [142, 12.7, 2200],
      [144.9, 13.6, 900],
    ],
    305,
    313,
    7,
  );
  fly(
    'f6f',
    [
      [146.6, 15, 4200],
      [145.4, 14, 2600],
      [144.2, 13, 1700],
      [142.6, 12.6, 2600],
    ],
    308,
    313,
    7,
  );
  smoke(144.6, 13.35, 4, 310.4, 330);

  // 追撃
  arrow(path([142.6, 14], [140.4, 14.2], [138.9, 14.4]), { t0: 322, t1: 327, end: 330.9, color: BLUE });
  arrow(path([137, 13.8], [135.6, 14.9], [134.3, 15.8]), { t0: 322.8, t1: 327.4, end: 330.9 });

  // 海戦のあと：空母が沈んだ場所と、引き揚げる艦隊
  smoke(137.05, 12.4, 7, 315, 470);
  smoke(137.7, 11.7, 7, 315, 470);
  smoke(132.55, 16.35, 7, 400, 470);
  arrow(path([133, 17.4], [130.8, 20.6], [128.4, 25]), { t0: 412.6, t1: 418, end: 423.4 });

  // レイテ沖へ
  arrow(path([128.4, 24.6], [128.6, 20.6], [127.2, 16.4]), { t0: 444, t1: 448.6, end: 452.4, width: 460 });
}

/** 海の上に描く円。中を薄く塗り、縁を濃くする */
function addRange({ longitude, latitude, kilometers }, color, t0, t1) {
  const radius = kilometers * UNITS_PER_KILOMETER;
  const center = fromLonLat(longitude, latitude, 260);
  const addMesh = (geometry, opacity) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(geometry.rotateX(-Math.PI / 2), material);
    mesh.position.copy(center);
    showDuring(mesh, t0, t1, center);
    stages.chart.add(mesh);
  };
  addMesh(new THREE.CircleGeometry(radius, 96), 0.16);
  addMesh(new THREE.RingGeometry(radius - 170, radius + 170, 128), 0.85);
}
