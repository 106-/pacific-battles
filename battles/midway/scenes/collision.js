/* 最上と三隈の衝突 */
import { explode } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { addShip, nearestProgress, path, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addSailingShip, american, japanese } from '../ships.js';

export function buildCollision() {
  const stage = stages.collision;
  const period = [324, 346];

  const mikuma = addSailingShip(
    stage,
    'MIN',
    'mikuma',
    path([-200, 0], [120, 0], [340, 60], [480, 220]),
    period,
    japanese({ name: '重巡 三隈', labelHeight: 44, fate: '燃料漏れ', fateAt: 336 }),
  );

  // 最上の艦首が三隈の艦橋の左舷側に当たるように、最上の航路を逆算する
  const COLLISION = 334.4;
  const impact = positionOn(mikuma, COLLISION, -52, -8, 8);
  const contact = positionOn(mikuma, COLLISION, -52, -10);
  const cx = contact.x - 0.36 * 96;
  const cy = -contact.z - 0.933 * 96;
  const course = [
    [cx - 230, cy - 330],
    [cx - 90, cy - 190],
    [cx, cy],
    [cx + 36, cy + 26],
    [cx + 120, cy + 16],
    [cx + 210, cy + 30],
  ];
  const collisionAt = nearestProgress(course, [cx, cy]);
  const pace = (progress) => {
    const u = (COLLISION - period[0]) / (period[1] - period[0]);
    if (progress < u) return (progress / u) * collisionAt;
    return collisionAt + (1 - Math.exp(-(progress - u) * 4)) * (1 - collisionAt) * 0.7;
  };

  const mogami = addSailingShip(
    stage,
    'MON',
    'mikuma',
    course,
    period,
    japanese({
      name: '重巡 最上',
      labelHeight: 44,
      fate: '艦首圧壊',
      fateAt: 335.4,
      pace,
      turn: 0,
      visibleDuring: [0, 334.6],
    }),
  );
  addSailingShip(
    stage,
    'MO2',
    'mogB',
    course,
    period,
    japanese({
      name: '重巡 最上',
      labelHeight: 44,
      sizeOf: 'mikuma',
      fate: '艦首圧壊',
      fateAt: 335.4,
      pace,
      turn: 0,
      visibleDuring: [334.6, 999],
      poses: poses([334, 0, 0, 0], [336, 0, 0.9, -0.6]),
    }),
  );
  addSailingShip(
    stage,
    null,
    'mikuma',
    path([900, 120], [1160, 260], [1300, 520]),
    period,
    japanese({ name: '重巡 鈴谷', labelHeight: 44 }),
  );
  addSailingShip(
    stage,
    null,
    'mikuma',
    path([1500, 300], [1700, 520], [1760, 820]),
    period,
    japanese({ name: '重巡 熊野', labelHeight: 44 }),
  );
  addShip(
    stage,
    'TAM',
    'submarine',
    american({ name: '潜水艦タンバー', at: [600, -900], heading: 120, length: 93, labelHeight: 16 }),
  );

  explode(stage, impact, COLLISION, 1.7);
  addSplash(stage, impact.clone().setY(0), COLLISION, 60, 1);

  burnShip(mogami, { t0: 334.6, t1: 350, at: [86, 0, 8], smoke: 0.8, fire: 0.8, heat: 0.8 });

  fireGlows.push({
    stage,
    t0: 334.4,
    t1: 341,
    positionAt: (time) => positionOn(mogami, time, 80, 0, 30),
    intensity: 3200,
  });
}
