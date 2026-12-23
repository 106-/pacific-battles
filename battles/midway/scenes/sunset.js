/* 蒼龍と加賀の沈没 */
import { pos } from '../../../shared/math.js';
import { addBlast, addClouds, launchTorpedo } from '../../../shared/show/attacks.js';
import { fireGlows } from '../../../shared/show/fires.js';
import { addShip, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addRipple } from '../../../shared/world/effects/water-surface.js';
import { japanese } from '../ships.js';

export function buildSunset() {
  const stage = stages.sunset;

  const soryu = addShip(
    stage,
    'SOD',
    'soryu0',
    japanese({
      name: '蒼龍',
      at: [900, 1000],
      heading: 60,
      length: 227,
      labelHeight: 56,
      fate: '沈没',
      fateAt: 304,
      turn: 0,
      poses: poses([299, 4, 3, 1], [302.6, 7, 6, 3], [304.4, 12, 15, 9], [306, 20, 55, 24], [308, 24, 120, 38]),
    }),
  );
  const kaga = addShip(
    stage,
    'KGD',
    'kaga0',
    japanese({
      name: '加賀',
      heading: 14,
      length: 247,
      labelHeight: 58,
      fate: '沈没',
      fateAt: 309.6,
      turn: 0,
      poses: poses(
        [298, -3, 2.4, -0.6],
        [306, -6, 5, -1.6],
        [308.4, -10, 10, -3.6],
        [310.4, -17, 30, -9],
        [312.6, -24, 90, -20],
      ),
    }),
  );
  [
    [-420, -330, 30],
    [360, 330, -160],
    [420, 820, 200],
    [1330, 1420, 90],
  ].forEach(([x, y, heading]) =>
    addShip(stage, null, 'jpdd', japanese({ at: [x, y], heading, length: 118, labelHeight: 28 })),
  );

  for (const [ship, forward, smoke, fire, until] of [
    [kaga, -50, 1.8, 1.8, 310.4],
    [kaga, 40, 2.2, 2, 310],
    [kaga, -90, 1, 1.1, 310.2],
    [soryu, -30, 1.6, 1.6, 305],
    [soryu, 50, 1.3, 1.4, 304.6],
  ]) {
    const position = positionOn(ship, 0, forward, 0, ship === soryu ? 15 : 18);
    addSmoke(stage, position, 270, until, smoke, { count: 280, life: 19, rise: 300, heat: 0.9 });
    addFire(stage, position, 270, until, fire, { count: 80, glow: 1.7, area: [16, 1.4, 7] });
  }

  fireGlows.push({ stage, t0: 298, t1: 310.6, positionAt: () => positionOn(kaga, 0, 20, 0, 46), intensity: 9e3 });
  for (const [time, offset] of [
    [307.6, -50],
    [308.2, 10],
  ])
    launchTorpedo(stage, pos(520, -640), kaga, offset, time, 4.4, { halfBeam: 16, splashHeight: 120 });
  for (const [ship, t] of [
    [soryu, 305.2],
    [kaga, 311],
  ]) {
    addRipple(stage, positionOn(ship, 0), t, 340);
    addBlast(stage, positionOn(ship, 0), t, 2.4, true);
  }

  addOilSlick(stage, positionOn(kaga, 0), 420, 240, 900, 20);
  addOilSlick(stage, positionOn(soryu, 0), 360, 240, 900, 20);

  addClouds(stage, [-3000, 1500, 1800], {
    area: [10000, 260, 9000],
    count: 80,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.8,
    colA: '#a5807a',
    colB: '#a5807a',
  });
}
