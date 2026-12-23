/* アリゾナの弾薬庫の爆発と、そのあとの火災 */
import { pos } from '../../../shared/math.js';
import { addBlast, explode } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addRipple } from '../../../shared/world/effects/water-surface.js';
import { fromFordIsland } from '../geography.js';

export function buildArizona() {
  const stage = stages.harbor;
  const magazine = pos(...fromFordIsland(797, -600, 6));
  explode(stage, magazine, 172, 1.3);

  addParticles(stage, magazine, {
    motion: MOTION.burst,
    t0: 172.35,
    t1: 172.35,
    duration: 0.5,
    life: 9,
    rise: 330,
    spread: 125,
    sizeFrom: 58,
    sizeTo: 225,
    count: 380,
    heat: 3.4,
    glow: 3.6,
    opacity: 0.95,
    colA: '#2b2622',
    colB: '#120e0c',
    growth: 0.5,
  });
  addParticles(stage, magazine, {
    motion: MOTION.debris,
    t0: 172.4,
    t1: 172.4,
    duration: 0.3,
    life: 5.5,
    spread: 150,
    sizeFrom: 5,
    sizeTo: 2,
    count: 220,
    heat: 2,
    glow: 5,
    opacity: 1,
    colA: '#161311',
  });
  addParticles(stage, magazine, {
    motion: MOTION.debris,
    t0: 172.4,
    t1: 172.4,
    duration: 0.4,
    life: 6,
    spread: 120,
    sizeFrom: 6,
    sizeTo: 26,
    count: 140,
    heat: 0,
    glow: 4,
    opacity: 0.8,
    colA: '#3a342e',
    colB: '#1c1815',
  });

  addRipple(stage, magazine, 172.4, 420);
  addBlast(stage, magazine, 172.4, 6);

  // 沈んだあとも燃え続ける艦と、水面の重油
  addSmoke(stage, magazine, 173.4, 300, 2.7, {
    count: 420,
    life: 24,
    rise: 760,
    sizeFrom: 30,
    sizeTo: 430,
    spread: 105,
    heat: 1.5,
    glow: 2.6,
    opacity: 0.9,
    area: [24, 2, 24],
    wind: [-17, 0, 10],
  });
  addFire(stage, magazine, 173, 300, 2.5, { count: 90, area: [30, 1, 24] });
  addFire(stage, pos(...fromFordIsland(880, -600, 6)), 175, 300, 1.8, { count: 60, area: [26, 1, 14] });
  addSmoke(stage, pos(...fromFordIsland(720, -655, 2)), 177, 300, 1.5, {
    count: 150,
    area: [60, 1, 26],
    wind: [-14, 0, 8],
  });
  addFire(stage, pos(...fromFordIsland(710, -658, 1)), 177, 300, 1.6, { count: 110, area: [80, 0.5, 26] });
  addOilSlick(stage, pos(...fromFordIsland(760, -660)), 420, 174, 900, 60);
  // カリフォルニア
  addSmoke(stage, pos(...fromFordIsland(-90, -622, 8)), 166, 300, 1.2, { wind: [-13, 0, 8] });
  addFire(stage, pos(...fromFordIsland(-60, -634, 1)), 168, 300, 1.4, { area: [50, 0.5, 12], count: 70 });
  addOilSlick(stage, pos(...fromFordIsland(-40, -680)), 240, 150, 900, 50);
}
