/* 赤城の処分 */
import { pos } from '../../../shared/math.js';
import { addClouds, launchTorpedo } from '../../../shared/show/attacks.js';
import { fireGlows } from '../../../shared/show/fires.js';
import { addShip, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { japanese } from '../ships.js';

export function buildAkagi() {
  const stage = stages.akagi;

  const akagi = addShip(
    stage,
    'AKG',
    'akagi0',
    japanese({
      name: '赤城',
      heading: -10,
      length: 260,
      labelHeight: 58,
      fate: '雷撃処分',
      fateAt: 318,
      turn: 0,
      poses: poses([312, 2, 2.4, -0.5], [316.6, 2, 2.6, -0.5], [318, 8, 8, 2], [320, 20, 28, 9], [322, 30, 80, 20]),
    }),
  );
  [
    [-430, -430, 40, '駆逐艦 嵐'],
    [-150, -620, 60, '駆逐艦 野分'],
    [520, 420, 190],
  ].forEach(([x, y, heading, name]) =>
    addShip(stage, null, 'jpdd', japanese({ name: name || null, at: [x, y], heading, length: 118, labelHeight: 28 })),
  );

  for (const [forward, size] of [
    [-60, 1.1],
    [10, 1.4],
    [60, 0.7],
  ]) {
    addSmoke(stage, positionOn(akagi, 0, forward, 0, 17), 280, 319, size, {
      count: 230,
      life: 19,
      rise: 260,
      heat: 0.7,
    });
    addFire(stage, positionOn(akagi, 0, forward, 0, 17), 280, 319, size, { count: 60, glow: 1.6, area: [14, 1.4, 7] });
  }

  fireGlows.push({ stage, t0: 310, t1: 319.6, positionAt: () => positionOn(akagi, 0, 0, 0, 44), intensity: 7e3 });

  [
    [316.4, -60, pos(-330, -520)],
    [316.9, -10, pos(-260, -560)],
    [317.5, 40, pos(-60, -640)],
  ].forEach(([time, forward, from]) =>
    launchTorpedo(stage, from, akagi, forward, time, 4, { halfBeam: 16, splashHeight: 125 }),
  );

  addOilSlick(stage, positionOn(akagi, 0), 380, 280, 900, 20);

  addClouds(stage, [-2000, 1500, 1500], {
    area: [10000, 240, 9000],
    count: 70,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.8,
    colA: '#5f5062',
    colB: '#5f5062',
  });
}
