/* ネオショーとシムス */
import { clamp, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, addWakeAndTrail, path, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { american } from '../ships.js';

export function buildNeosho() {
  const stage = stages.neosho;

  const neosho = addShip(
    stage,
    'NEO',
    'neosho',
    american({
      name: '給油艦 ネオショー',
      length: 168,
      labelHeight: 34,
      path: path([-260, -40], [0, -10], [200, 30], [330, 90]),
      pathTime: [76, 102],
      poses: poses([96.6, 0, 0, 0], [101, 9, 0.8, -0.4], [106, 15, 1.6, -0.6]),
      wakeStrength: (time) => clamp((101 - time) / 8),
    }),
  );
  addWakeAndTrail(neosho, 168, 22.9, 76, 102);
  const course = [
    [150, 520],
    [380, 430],
    [560, 330],
    [660, 260],
  ];
  const addSims = (id, model, o) =>
    addShip(stage, id, model, american({ length: 106, labelHeight: 26, path: course, pathTime: [76, 94], ...o }));

  const sims = addSims('SIM', 'simsA', {
    name: '駆逐艦 シムス',
    fate: '沈没',
    fateAt: 93.4,
    poses: poses([90.6, 0, 0, 0], [92, 3, 0.5, 6], [94, 8, 6, 20], [97, 14, 26, 38]),
    wakeStrength: (time) => clamp((91 - time) / 2),
  });

  addWakeAndTrail(sims, 106, 10.9, 76, 91);
  addSims('SIMB', 'simsB', {
    poses: poses([90.6, 0, 0, 0], [92, -5, 0.6, -7], [94.4, -12, 7, -24], [98.5, -26, 34, -46]),
  });

  [
    [89.6, 36, 34, 1],
    [90.4, 0, 0],
    [90.9, -14, 2],
    [91.4, 18, -2],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(stage, 'val', positionOn(sims, time, forward, starboard, miss ? 0 : 7), time, 118 + i * 13, {
      miss,
      lane: i - 1.5,
      strength: 1,
    }),
  );

  addSmoke(stage, positionOn(sims, 92, 6, 0, 3), 90.6, 99, 1.1, { count: 170 });
  addFire(stage, positionOn(sims, 92, 6, 0, 3), 90.6, 96, 1.5);
  addOilSlick(stage, positionOn(sims, 94, 0, 0), 190, 92, 900, 12);

  [
    [95.2, -30, -40, 1],
    [96.6, -52, 2],
    [97.3, 20, -3],
    [97.9, 44, 34, 1],
    [98.5, -20, 4],
    [99.2, 58, 0],
    [99.9, -66, -32, 1],
    [100.4, 8, 0],
    [101.2, -40, -3],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(stage, 'val', positionOn(neosho, time, forward, starboard, miss ? 0 : 11), time, 60 + ((i * 47) % 130), {
      miss,
      lane: (i % 5) - 2,
      strength: 0.95,
    }),
  );

  {
    const e = positionOn(neosho, 99.4, -14, -12, 8);
    addFlight(stage, 'val', [pos(e.x - 900, -e.z + 700, 520), pos(e.x - 420, -e.z + 330, 250), e], 96.2, 99.4, {
      scale: 2.2,
    });

    addParticles(
      stage,
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
        new THREE.CatmullRomCurve3([pos(e.x - 900, -e.z + 700, 520), pos(e.x - 420, -e.z + 330, 250), e]).getPointAt(
          i / 7,
        ),
      ),
      {
        motion: MOTION.smoke,
        t0: 96.8,
        t1: 99.4,
        pathTime: [96.2, 99.4],
        life: 5,
        rise: 6,
        sizeFrom: 6,
        sizeTo: 30,
        spread: 4,
        count: 180,
        heat: 2.2,
        glow: 4,
        opacity: 0.7,
        area: [1, 1, 1],
      },
    );

    explode(stage, e, 99.4, 1.5);
  }

  burnShip(neosho, { t0: 96.7, t1: 102, at: [-52, 0, 14], smoke: 1.25, fire: 1.5 });
  burnShip(neosho, { t0: 97.4, t1: 102, at: [22, 0, 10], smoke: 0.8, fire: 1.1 });
  burnShip(neosho, { t0: 99.5, t1: 102, at: [-14, -6, 11], smoke: 1, fire: 1.5 });

  const bombers = [0, 1, 2].map((i) =>
    addFlight(
      stage,
      'val',
      [
        pos(-3800, 2600 + i * 170, 2250 + i * 30),
        pos(-1700, 1900 + i * 150, 2300),
        pos(600, 1500 + i * 120, 2300),
        pos(3200, 1700 + i * 90, 2350),
      ],
      80.5 + i * 0.5,
      93 + i * 0.5,
      { scale: 2.3, formation: vFormation(7, 46, 3) },
    ),
  );

  trackedFlights.neoshoBomber = bombers[1];

  addFlight(
    stage,
    'kateN',
    [pos(-900, -900, 1250), pos(-400, -300, 1230), pos(300, 200, 1210), pos(1300, 500, 1220)],
    76,
    88,
    { scale: 1.5 },
  );

  addAntiAirGuns(stage, [
    [neosho, 87, 101, 26],
    [sims, 87, 91, 20],
  ]);
  addFlak(stage, [150, 250, 620], { t0: 87.5, t1: 102, count: 110, area: [800, 260, 700] });

  addClouds(stage, [0, 900, 1700], { area: [9000, 160, 7000], count: 60, sizeFrom: 500, sizeTo: 1300, opacity: 0.6 });
}
