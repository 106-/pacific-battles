/* 撃墜される艦爆と、カーティスの火災 */
import { pos } from '../../../shared/math.js';
import { addFlight } from '../../../shared/show/aircraft.js';
import { explode } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';

export function buildShotDown() {
  const stage = stages.harbor;
  const course = [
    [1500, 900, 1500],
    [900, 300, 1050],
    [300, -250, 560],
    [-60, -560, 170],
    [-170, -690, 0],
  ].map((point) => pos(...point));

  addFlight(stage, 'val', course, 208.5, 216.4, { scale: 2.4 });
  const curve = new THREE.CatmullRomCurve3(course, false, 'centripetal');

  addParticles(
    stage,
    Array.from({ length: 8 }, (_, i) => curve.getPointAt(i / 7)),
    {
      motion: MOTION.smoke,
      t0: 210,
      t1: 216.4,
      pathTime: [208.5, 216.4],
      life: 7,
      rise: 8,
      sizeFrom: 9,
      sizeTo: 44,
      spread: 5,
      count: 260,
      heat: 2.4,
      glow: 5,
      opacity: 0.7,
      area: [1, 1, 1],
    },
  );

  const end = course.at(-1);
  addSplash(stage, end, 216.4, 60, 0.9);
  explode(stage, end, 216.4, 0.7);

  // 体当たりを受けたカーティス
  addSmoke(stage, pos(-1450, 400, 14), 212, 300, 0.7);
  addFire(stage, pos(-1452, 410, 12), 212, 300, 1);
}
