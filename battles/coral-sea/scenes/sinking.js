/* 最期 */
import { createRandom, pos, smoothstep } from '../../../shared/math.js';
import { attachRotated, ModelBuilder, points } from '../../../shared/models/geometry.js';
import { fireLight } from '../../../shared/player/renderer.js';
import { addBlast, addClouds, explode, torpedoHit } from '../../../shared/show/attacks.js';
import { addShip, poses, positionOn } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addRipple, addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { uniforms } from '../../../shared/world/uniforms.js';
import { american } from '../ships.js';

export function buildSinking() {
  const stage = stages.sinking;

  const lexington = addShip(
    stage,
    'LX3',
    'lexington',
    american({
      name: 'レキシントン',
      heading: 8,
      length: 270,
      labelHeight: 58,
      poses: poses(
        [264, -5, 2.6, -0.9],
        [276, -6, 4, -1.1],
        [279.2, -8, 10, -1.9],
        [281.4, -10, 20, -3.2],
        [284, -14, 70, -8],
      ),
    }),
  );

  // 乗員を救助して離れていく護衛艦：駆逐艦モリス、重巡ミネアポリス、駆逐艦アンダーソンほか
  for (const [model, x, y, heading] of [
    ['ddus2', 10, -95, 8],
    ['neworleans', -260, 330, -20],
    ['ddus', 290, 190, 60],
    ['ddus', -420, -260, 30],
  ]) {
    const escort = addShip(stage, null, model, american({ at: [x, y], heading, length: 105 }));
    const side = y > 0 ? 1 : -1;
    const course = new THREE.CatmullRomCurve3(
      [pos(x, y), pos(x + (y > 0 ? 90 : 120), y * 1.35), pos(x + 260, y * 1.9 + side * 60)],
      false,
      'centripetal',
    );
    escort.onUpdate = (time) => {
      const { x, z } = course.getPointAt(smoothstep(269, 283, time));
      escort.node.position.x = x;
      escort.node.position.z = z;
    };
  }
  const destroyer = addShip(
    stage,
    'PHE',
    'ddus',
    american({ name: '駆逐艦 フェルプス', at: [820, -1150], heading: 140, length: 105, labelHeight: 26 }),
  );
  const boats = createLifeboats();
  stage.add(boats);
  onStageFrame(stage, (time) => {
    boats.visible = time < 278;

    // 艦の火災の照り返し。沈むと消える
    const clock = uniforms.clock.value;
    const glow = 2.2 + Math.sin(clock * 9) * 0.35 + Math.sin(clock * 23) * 0.2;
    if (time >= 282 || glow * 4.5e3 <= fireLight.intensity) return;
    fireLight.intensity = glow * 5.5e3 * smoothstep(282, 279, time);
    fireLight.position.set(0, 62, 0);
  });

  addSmoke(stage, positionOn(lexington, 0, 20, 0, 19), 240, 280.6, 2.9, {
    count: 400,
    life: 22,
    rise: 520,
    sizeTo: 320,
    spread: 90,
    heat: 1,
    glow: 2.2,
    wind: [-13, 0, 8],
  });
  addFire(stage, positionOn(lexington, 0, 20, 0, 18), 240, 281, 3, { count: 110, glow: 1.5, area: [34, 2, 9] });
  addFire(stage, positionOn(lexington, 0, -70, 0, 18), 240, 280.8, 2.4, { count: 80, glow: 1.5, area: [34, 2, 10] });
  addSmoke(stage, positionOn(lexington, 0, -70, 0, 19), 240, 280.2, 1.7, { count: 220, life: 16, rise: 300 });

  explode(stage, positionOn(lexington, 0, -40, 0, 20), 268.4, 2.6);
  for (const [forward, t] of [
    [40, 276],
    [-30, 276.8],
  ]) {
    const a = positionOn(lexington, 0, forward, 16);
    const b = positionOn(destroyer, 0, 20, 0);
    addTorpedoTrack(stage, b, a, 272.6 + (t - 276), t, 6, 7);
    torpedoHit(stage, positionOn(lexington, 0, forward, 20), t, 120);
  }
  for (const f of [-60, 0, 55]) addSplash(stage, positionOn(lexington, 0, f, 0), 281.8 + Math.abs(f) * 0.006, 46, 1.5);
  addRipple(stage, positionOn(lexington, 0), 281.6, 420);
  addBlast(stage, positionOn(lexington, 0), 281.8, 4, true);

  addOilSlick(stage, positionOn(lexington, 0), 320, 262, 900, 16);

  addClouds(stage, [-3000, 1500, 1700], {
    area: [9000, 260, 8000],
    count: 70,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.8,
    colA: '#a5807a',
    colB: '#a5807a',
  });
}

/** 乗員を乗せて艦のまわりに浮かぶ短艇 */
function createLifeboats() {
  const g = new ModelBuilder();
  const random = createRandom(77);
  for (let i = 0; i < 26; i++) {
    const x = -150 + random() * 330;
    const z = (i % 3 ? -1 : 1) * (34 + random() * 150);
    attachRotated(g, addLifeboat, x, 0.1, z, random() * 6);
  }
  return new THREE.Mesh(g.build().solid, shipMaterial);
}

function addLifeboat(g) {
  const outline = points([4.5, 0], [3, 1.2], [-3.6, 1.2], [-4.2, 0], [-3.6, -1.2], [3, -1.2]);
  g.extrude(outline, -0.2, 1, '#8a949a', { taper: 1.15, topColor: '#4a4438' });
  for (let i = 0; i < 4; i++) g.box(-2 + i * 1.3, 1, 0, 0.5, 0.8, 0.6, '#c9c2b0');
}
