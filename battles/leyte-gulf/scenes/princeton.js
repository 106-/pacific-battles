/* プリンストン */
import { clamp, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, path, poses, positionOn, shipById, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addSailingShip, american } from '../ships.js';

export function buildPrinceton() {
  const stage = stages.princeton;
  const period = [84, 110];

  const princeton = addSailingShip(
    stage,
    'PRI',
    'cvl',
    path([-300, 0], [-40, 20], [60, 24], [80, 25]),
    period,
    american({
      name: '軽空母プリンストン',
      labelHeight: 36,
      fate: '処分',
      fateAt: 104.8,
      poses: poses([93, 0, 0, 0], [99.4, 2, 0.6, 0.3], [104.6, 3, 1, 0.6], [105.4, 8, 16, 4], [106.4, 14, 50, 9]),
      wakeStrength: (time) => clamp((97 - time) / 3),
    }),
    100,
  );
  const birmingham = addSailingShip(
    stage,
    'BIR',
    'brooklyn',
    path([-1100, -520], [-500, -420], [-60, -90], [64, -23]),
    [84, 98.2],
    american({
      name: '軽巡バーミンガム',
      fate: '233人死亡',
      fateAt: 99.8,
      wakeStrength: (time) => clamp(98 - time),
      visibleDuring: [-1, 102],
    }),
  );
  addShip(
    stage,
    'BI2',
    'brooklyn',
    american({ at: [-900, -380], heading: 150, length: 185, visibleDuring: [102, 999] }),
  );
  addSailingShip(
    stage,
    'ESX',
    'essex',
    straightPath(-900, 900, 2, 700),
    period,
    american({ name: '空母エセックス', labelHeight: 52 }),
  );
  addSailingShip(stage, null, 'essex', straightPath(-300, 1900, 2, 700), period, american({}));
  [
    [500, 520],
    [-700, -900],
    [700, -700],
    [-1500, 300],
    [300, 1350],
  ].forEach(([x, y]) =>
    addSailingShip(stage, null, 'fletcher', straightPath(x - 300, y, 2, 560), period, american({})),
  );

  trackedFlights.judy = diveBomb(stage, 'judy', positionOn(princeton, 93, -10, 1, 16), 93, 40, {
    strength: 1.2,
    scale: 2.2,
    altitude: 1500,
  });

  burnShip(princeton, { t0: 93.1, t1: 98, until: 104.9, at: [-20, 0, 16], smoke: 1.3, fire: 1.4, count: 240 });

  explode(stage, positionOn(princeton, 95.4, -40, 0, 16), 95.4, 1.6);
  explode(stage, positionOn(princeton, 99.4, -62, 0, 14), 99.4, 3);

  addParticles(stage, positionOn(princeton, 99.4, -62, 0, 14), {
    motion: MOTION.debris,
    t0: 99.4,
    t1: 99.4,
    duration: 0.3,
    life: 5,
    spread: 120,
    sizeFrom: 4,
    sizeTo: 12,
    count: 200,
    heat: 1.5,
    glow: 3,
    opacity: 0.8,
    colA: '#4a443e',
    colB: '#1c1815',
  });
  burnShip(princeton, { t0: 99.4, t1: 106, until: 105, at: [-62, 0, 14], smoke: 2, fire: 2, count: 260 });

  for (const [time, offset] of [
    [104.4, 20],
    [104.7, -30],
  ])
    launchTorpedo(stage, pos(520, -820), princeton, offset, time, 3.6, { halfBeam: 11, splashHeight: 120 });
  explode(stage, positionOn(princeton, 104.9, 10, 0, 12), 104.9, 4);

  addParticles(stage, positionOn(princeton, 105, 10, 0, 20), {
    motion: MOTION.burst,
    t0: 104.95,
    t1: 104.95,
    duration: 0.4,
    life: 7,
    rise: 220,
    spread: 80,
    sizeFrom: 34,
    sizeTo: 150,
    count: 260,
    heat: 3,
    glow: 3.2,
    opacity: 0.92,
    colA: '#4a443e',
    colB: '#1c1815',
  });

  addAntiAirGuns(stage, [
    [princeton, 89, 94, 18],
    [shipById.ESX, 89, 94, 30],
    [birmingham, 89, 94, 20],
  ]);
  addFlak(stage, [0, 300, 700], { t0: 89, t1: 95, count: 90, area: [1200, 280, 1000] });

  addFlight(
    stage,
    'f6f',
    [pos(-2200, 1500, 900), pos(-400, 700, 700), pos(900, -200, 900), pos(2400, -1200, 1300)],
    88,
    100,
    { scale: 2.1, formation: vFormation(4, 46, 4) },
  );

  addClouds(stage, [0, 1600, 1350], {
    area: [9000, 260, 7000],
    count: 100,
    sizeFrom: 600,
    sizeTo: 1600,
    opacity: 0.75,
  });
}
