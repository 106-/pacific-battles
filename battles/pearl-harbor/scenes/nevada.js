/* 外海をめざすネバダと、そこへの急降下爆撃 */
import { mix } from '../../../shared/math.js';
import { addBlast, explode } from '../../../shared/show/attacks.js';
import { positionOn, shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { fromFordIsland } from '../geography.js';
import { addHarborArrow, diveOn } from './attack-parts.js';

/** [時刻, 艦の中心から前方, 右舷側]。艦の幅から外れたものは水柱になる */
const BOMBS = [
  [213.8, 30, 36],
  [214.6, 54, 0],
  [215.6, -70, -44],
  [216.6, 10, 0],
  [217.6, 44, -3],
  [218.5, -30, 48],
  [219.4, 60, 4],
  [220.6, -10, -40],
];
const HALF_BEAM = 12;

export function buildNevada() {
  const stage = stages.harbor;
  const nevada = shipById.NV;

  /** 艦と一緒に動く煙や火の通り道 */
  const trail = (t0, t1, forward, height) =>
    Array.from({ length: 8 }, (_, i) => positionOn(nevada, mix(t0, t1, i / 7), forward, 0, height));
  addSmoke(stage, trail(214.6, 226, 52, 12), 214.6, 300, 1.35, { pathTime: [214.6, 226], count: 240, opacity: 0.75 });
  addFire(stage, trail(214.6, 226, 50, 11), 214.6, 300, 1.7, { pathTime: [214.6, 226], count: 60 });
  addSmoke(stage, trail(217, 226, 0, 20), 217, 300, 0.8, { pathTime: [217, 226] });
  addFire(stage, trail(217, 226, 6, 14), 217, 300, 1.1, { pathTime: [217, 226] });

  BOMBS.forEach(([time, forward, starboard], i) => {
    const target = positionOn(nevada, time, forward, starboard);
    if (Math.abs(starboard) > HALF_BEAM) {
      addSplash(stage, target, time, 115, 1.3);
      addBlast(stage, target, time, 1, true);
    } else explode(stage, target.clone().setY(11), time, 1);
    const course = [
      [2600 + i * 120, 1500, 2500],
      [1300, 900 + i * 40, 2350],
      [620, 420, 1450],
      [110, 80, 330],
      [-160, -90, 120],
      [-900, -500, 140],
      [-2600, -1100 - i * 90, 520],
    ];
    diveOn([target.x, -target.z], time, course, { releaseFrom: [104, 76, 320], height: 8 });
  });

  addHarborArrow(
    [
      fromFordIsland(1010, -690),
      fromFordIsland(612, -772),
      fromFordIsland(381, -768),
      fromFordIsland(-100, -765),
      [130, -890],
      [-170, -1115],
      [-420, -1330],
      [-560, -1430],
    ].map(([x, y]) => [x, y, 14]),
    { t0: 203, t1: 208.5, end: 213.5, width: 30, color: '#2f78b8' },
  );
}
