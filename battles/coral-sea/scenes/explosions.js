/* 艦内爆発 */
import { clamp, easeInOut } from '../../../shared/math.js';
import { addClouds, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, addWakeAndTrail, path, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { american } from '../ships.js';

export function buildExplosions() {
  const stage = stages.explosions;
  const period = [246, 268];

  const lexington = addShip(
    stage,
    'LX2',
    'lexington',
    american({
      name: 'レキシントン',
      length: 270,
      labelHeight: 60,
      path: path([-260, 0], [0, 20], [190, 40], [300, 50]),
      pathTime: period,
      pace: easeInOut,
      poses: poses([250, -0.5, 1.2, -0.5], [256, -2, 1.6, -0.6], [264, -4.5, 2.6, -0.8]),
      wakeStrength: (time) => clamp((262 - time) / 8, 0.05, 1),
    }),
  );
  addWakeAndTrail(lexington, 270, 32, 246, 262);
  [
    ['neworleans', -300, 430],
    ['ddus', 240, -420],
    ['ddus', -520, -360],
    ['ddus2', 480, 340],
    ['yorktown', -1300, 1500],
  ].forEach(([model, x, y]) => {
    const beam = model === 'yorktown' ? 25.4 : model === 'neworleans' ? 18.8 : 10.9;
    const length = model === 'yorktown' ? 247 : model === 'neworleans' ? 179 : 105;

    addWakeAndTrail(
      addShip(
        stage,
        model === 'yorktown' ? 'YK2' : null,
        model,
        american({
          name: model === 'yorktown' ? 'ヨークタウン' : null,
          length,
          labelHeight: 54,
          path: path([x - 300, y], [x, y + 15], [x + 280, y + 20]),
          pathTime: period,
        }),
      ),
      length,
      beam,
      246,
      266,
    );
  });

  burnShip(lexington, { t0: 246, t1: 268, at: [86, -10, 17], smoke: 0.4, fire: 0.4 });
  const e1 = positionOn(lexington, 254, 40, -14, 8);
  explode(stage, e1, 254, 1.7);
  explode(stage, positionOn(lexington, 254.2, 60, 8, 20), 254.25, 1);

  burnShip(lexington, { t0: 254.2, t1: 268, at: [44, -6, 18], smoke: 1.5, fire: 1.4 });

  explode(stage, positionOn(lexington, 257.5, -10, -15, 8), 257.5, 1.8);

  burnShip(lexington, { t0: 257.6, t1: 268, at: [-14, -4, 18], smoke: 1.9, fire: 2, count: 260 });

  explode(stage, positionOn(lexington, 260.6, 14, 0, 20), 260.6, 2.6);
  explode(stage, positionOn(lexington, 260.8, -30, -14, 10), 260.9, 1.6);

  burnShip(lexington, {
    t0: 260.7,
    t1: 268,
    at: [16, 0, 19],
    smoke: 2.6,
    fire: 2.6,
    count: 340,
    life: 18,
    rise: 360,
    sizeTo: 240,
    spread: 70,
  });

  addClouds(stage, [0, 4000, 2400], { area: [14000, 200, 6000], count: 50, sizeFrom: 700, sizeTo: 1700, opacity: 0.5 });
}
