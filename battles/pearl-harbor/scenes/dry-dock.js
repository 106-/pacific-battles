/* 乾ドックへの爆撃と、ショーの爆発 */
import { pos } from '../../../shared/math.js';
import { addBlast, explode } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addRipple } from '../../../shared/world/effects/water-surface.js';
import { FLOATING_DOCK, inDryDock } from '../geography.js';
import { diveOn } from './attack-parts.js';

const DIVE_COURSE = [
  [2500, 2300, 2600],
  [1200, 1300, 2400],
  [560, 640, 1450],
  [100, 120, 340],
  [-150, -170, 130],
  [-800, -1000, 160],
  [-2100, -2500, 560],
];

export function buildDryDock() {
  const stage = stages.harbor;
  /** 乾ドックの入口から inward、横 side の位置への急降下爆撃 */
  const bombDock = (time, inward, side, strength) => {
    const [x, y] = inDryDock(inward, side);
    explode(stage, pos(x, y, 4), time, strength);
    diveOn([x, y], time, DIVE_COURSE, { releaseFrom: [94, 112, 320], height: 4 });
  };

  bombDock(229.4, 60, 9, 0.8);
  bombDock(230.6, 240, -3, 1);
  bombDock(231.6, 270, 6, 1);
  bombDock(233, 230, 30, 1);
  bombDock(236.4, 300, -40, 1.1);

  // カッシンとダウンズ
  const [destroyersX, destroyersY] = inDryDock(255, 0);
  addSmoke(stage, pos(destroyersX, destroyersY, 0), 230.6, 300, 1.35, { count: 220, heat: 1.3 });
  addFire(stage, pos(destroyersX, destroyersY, -1), 230.6, 300, 1.7, { count: 90, area: [30, 2, 30] });

  for (let i = 0; i < 3; i++)
    explode(stage, pos(destroyersX + i * 8 - 8, destroyersY + i * 9 - 9, 2), 234.4 + i * 1.7, 0.8 + 0.2 * i);

  // 浮きドックのショー
  const shawX = FLOATING_DOCK[0] + 0.36 * 38;
  const shawY = FLOATING_DOCK[1] - 0.933 * 38;
  bombDock(232.4, -330, 30, 0.1);
  explode(stage, pos(shawX - 6, shawY + 30, 12), 232.4, 0.9);

  addSmoke(stage, pos(shawX - 6, shawY + 20, 12), 232.4, 300, 1.1, { count: 190, heat: 1.2 });
  addFire(stage, pos(shawX - 6, shawY + 20, 12), 232.4, 300, 1.9, { count: 80, area: [14, 1, 26] });

  // ショーの弾薬庫の爆発
  const magazine = pos(shawX, shawY, 12);

  addParticles(stage, magazine, {
    motion: MOTION.burst,
    t0: 240,
    t1: 240,
    duration: 0.3,
    life: 6.5,
    rise: 170,
    spread: 92,
    sizeFrom: 42,
    sizeTo: 140,
    count: 340,
    heat: 3.6,
    glow: 4,
    opacity: 0.92,
    colA: '#4a433b',
    colB: '#1e1916',
    growth: 0.5,
  });
  addParticles(stage, magazine, {
    motion: MOTION.debris,
    t0: 240,
    t1: 240,
    duration: 0.15,
    life: 5.5,
    spread: 175,
    sizeFrom: 4.5,
    sizeTo: 2,
    count: 200,
    heat: 2.6,
    glow: 7,
    opacity: 1,
  });
  addParticles(stage, magazine, {
    motion: MOTION.debris,
    t0: 240,
    t1: 240,
    duration: 0.5,
    life: 5.5,
    spread: 135,
    sizeFrom: 4,
    sizeTo: 15,
    count: 220,
    heat: 0,
    glow: 4,
    opacity: 0.8,
    colA: '#d8d2c4',
    colB: '#a49c8e',
  });

  addRipple(stage, magazine, 240.1, 260);
  addBlast(stage, magazine, 240, 4.5);
}
