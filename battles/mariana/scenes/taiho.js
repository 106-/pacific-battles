/* 大鳳の爆発と沈没 */
import { clamp } from '../../../shared/math.js';
import { addClouds, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addSailingShip, japanese } from '../ships.js';

const BLAST_AT = 284;

export function buildTaiho() {
  const stage = stages.taiho;
  const period = [266, 304];
  const heading = 25;

  const taiho = addSailingShip(
    stage,
    'TH2',
    ['taiho', 'taihoB'],
    straightPath(-300, -140, heading, 640),
    period,
    japanese({
      name: '旗艦 大鳳',
      fate: '沈没',
      fateAt: 299,
      pace: slowToStop(0.48, 0.07, 9),
      poses: poses(
        [BLAST_AT, 0, 0.6, -0.4],
        [286, -2, 1.2, -0.5],
        [290.9, -4, 2.4, -0.6],
        [291.1, -10, 5, -0.9],
        [296, -17, 9, -1.4],
        [299.4, -36, 22, -2.4],
        [302.2, -64, 74, -4],
      ),
      wakeStrength: (time) => clamp((287 - time) / 4),
      onUpdate: (time) => {
        taiho.parts[0].visible = time < BLAST_AT + 0.12;
        taiho.parts[1].visible = !taiho.parts[0].visible;
      },
    }),
    287,
  );
  const onTaiho = (time, forward, starboard, height) => positionOn(taiho, time, forward, starboard, height);

  // 換気で外へ流れ出すガソリンの蒸気
  for (const [forward, side] of [
    [72, 0],
    [-72, 0],
    [36, -15],
    [-20, 15],
  ])
    addParticles(
      stage,
      Array.from({ length: 8 }, (_, i) => onTaiho(268 + (i / 7) * 16, forward, side, 14)),
      {
        motion: MOTION.smoke,
        t0: 268,
        t1: BLAST_AT,
        pathTime: [268, BLAST_AT],
        life: 7,
        rise: 16,
        sizeFrom: 8,
        sizeTo: 46,
        spread: 16,
        count: 110,
        opacity: 0.045,
        area: [6, 1, 6],
        colA: '#dfe3df',
        colB: '#e8ebe6',
      },
    );

  explode(stage, onTaiho(BLAST_AT, 12, 0, 16), BLAST_AT, 5, { life: 4 });
  explode(stage, onTaiho(BLAST_AT + 0.2, -34, 0, 15), BLAST_AT + 0.2, 3.2, { life: 3.6 });
  explode(stage, onTaiho(BLAST_AT + 0.35, 62, 0, 15), BLAST_AT + 0.35, 2.4, { life: 3.4 });
  for (const side of [-1, 1])
    for (const forward of [30, -20])
      explode(stage, onTaiho(BLAST_AT + 0.15, forward, side * 17, 6), BLAST_AT + 0.15, 1.7);
  addSplash(stage, onTaiho(BLAST_AT, 10, -26, 0), BLAST_AT + 0.3, 70, 1.6);
  addSplash(stage, onTaiho(BLAST_AT, 0, 26, 0), BLAST_AT + 0.3, 70, 1.6);
  explode(stage, onTaiho(289.6, -60, 0, 15), 289.6, 2);
  explode(stage, onTaiho(295.4, -40, -6, 14), 295.4, 2.4);

  // 中央の盛り上がった甲板が見えるよう、火は後ろ寄りに置く
  for (const { from, until, forward, smoke, fire, count } of [
    { from: 0.4, until: 300.6, forward: -26, smoke: 2.6, fire: 2.1, count: 360 },
    { from: 1, until: 300.6, forward: -62, smoke: 2.2, fire: 2, count: 300 },
    { from: 2, until: 299, forward: 82, smoke: 0.9, fire: 1, count: 180 },
  ])
    burnShip(taiho, { t0: BLAST_AT + from, t1: 292, until, at: [forward, 0, 14], smoke, fire, count });
  addSmoke(stage, onTaiho(302, 0, 0, 2), 300, 306, 1.6, { count: 140, heat: 0.2, life: 9 });
  addOilSlick(stage, onTaiho(292), 300, 286, 400, 16);

  // 司令部を移した若月が、左舷に寄せて離れる
  const wakatsuki = addSailingShip(
    stage,
    'WAK',
    'jpdd',
    path([-760, 330], [-420, 250], [-150, 130], [20, 130], [300, 330]),
    [272, 304],
    japanese({ name: '駆逐艦 若月', labelHeight: 28 }),
  );
  wakatsuki.wakeStrength = (time) => (time > 286 && time < 294 ? 0.4 : 1);
  addEscorts(stage, period, heading, 420, [
    ['myoko', 300, -900, '羽黒', 'HGR'],
    ['jpdd', -700, -500, '磯風'],
    ['jpdd', 900, 450],
  ]);
  addSailingShip(
    stage,
    'ZK2',
    'shokaku0',
    straightPath(-900, 1500, heading, 420),
    period,
    japanese({ name: '瑞鶴', sizeOf: 'shokaku' }),
  );
  addClouds(stage, [0, 4200, 1700], {
    area: [15000, 240, 10000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.65,
  });
}
