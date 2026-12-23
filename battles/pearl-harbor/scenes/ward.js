/* 湾口で駆逐艦ウォードが特殊潜航艇を沈める */
import { pos } from '../../../shared/math.js';
import { addBlast, explode } from '../../../shared/show/attacks.js';
import { addShip, addWake, path, poses } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addExplosion, addSplash } from '../../../shared/world/effects/smoke-and-water.js';

export function buildWard() {
  const stage = stages.ward;
  const ward = addShip(stage, 'ward', 'fourstack', {
    name: '駆逐艦ウォード',
    at: [-260, -30],
    heading: 8,
    side: 'us',
    length: 96,
    labelHeight: 26,
    path: path([-260, -60], [-60, -30], [160, 10], [420, 20]),
    pathTime: [29, 42],
    steady: true,
  });
  addWake(ward, 96, 9.4);
  addShip(stage, 'midget1', 'midget', {
    name: '特殊潜航艇',
    at: [210, 85],
    heading: 14,
    side: 'jp',
    length: 24,
    labelHeight: 9,
    poses: poses([34.4, 0, 0.6, 0], [36.4, 16, 6, -14]),
    lift: 0.6,
  });

  explode(stage, pos(-70, -14, 8), 33.2, 0.16);
  explode(stage, pos(-20, -10, 8), 34.2, 0.16);
  addSplash(stage, pos(236, 104, 0), 33.7, 26, 0.45);

  addExplosion(stage, pos(211, 86, 3), 34.5, 0.22);

  addSplash(stage, pos(206, 82, 0), 34.5, 18, 0.4);
  // 爆雷
  [36.4, 37, 37.7].forEach((time, i) => {
    addSplash(stage, pos(190 + i * 22, 70 + (i % 2) * 26, 0), time, 46, 0.8);
    addBlast(stage, pos(200, 80), time, 0.7, true);
  });
}
