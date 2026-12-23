/* 翔鶴の沈没 */
import { addClouds, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addPeriscope, addSailingShip, deckRows, japanese, parkPlanes } from '../ships.js';

export function buildShokaku() {
  const stage = stages.shokaku;
  const period = [238, 272];
  const heading = 60;

  const shokaku = addSailingShip(
    stage,
    'SKK',
    'shokaku0',
    straightPath(-200, -340, heading, 480),
    period,
    japanese({
      name: '空母翔鶴',
      sizeOf: 'shokaku',
      fate: '沈没',
      fateAt: 266.6,
      pace: slowToStop(0.42, 0.1, 7),
      poses: poses(
        [252, 0, 0, 0],
        [256, 3, 1.2, -0.6],
        [260.2, 5, 2.4, -1.4],
        [260.35, 7, 8, -4.6],
        [264.6, 8, 13, -9],
        [267.8, 9, 34, -22],
        [270.2, 9, 96, -40],
      ),
    }),
    257,
  );
  shokaku.wakeStrength = (time) => Math.max(0, Math.min(1, (258 - time) / 4));
  parkPlanes(shokaku, 'zero52', deckRows(6, 4), [260.3, 260.3, 260.3, 260.3, 260.3, 260.3]);
  parkPlanes(shokaku, 'jillN', deckRows(8, -46), Array(8).fill(260.3));

  const cavalla = positionOn(shokaku, 252.4, 180, 1000);
  addPeriscope(stage, cavalla, 240, 262);
  addShip(stage, 'CAV', 'submarine', {
    name: '潜水艦カヴァラ',
    side: 'us',
    at: [cavalla.x + 4, -cavalla.z],
    heading: 200,
    length: 95,
    calm: true,
    labelHeight: 16,
    lift: -17,
    visibleDuring: [240, 262],
  });
  [
    [252.2, 78],
    [252.7, 40],
    [253.3, -14],
  ].forEach(([time, offset]) =>
    launchTorpedo(stage, cavalla, shokaku, offset, time, 6.4, { halfBeam: 13, splashHeight: 130 }),
  );
  launchTorpedo(stage, cavalla, shokaku, 190, 252.4, 6.4, { miss: true, past: 1100 });
  launchTorpedo(stage, cavalla, shokaku, -180, 253.4, 6.4, { miss: true, past: 1100 });

  explode(stage, positionOn(shokaku, 255.4, 48, 0, 21), 255.4, 2.2);
  explode(stage, positionOn(shokaku, 257.8, 6, 2, 21), 257.8, 1.8);
  burnShip(shokaku, { t0: 253, t1: 262, until: 267.4, at: [44, 0, 20], smoke: 2, fire: 2.2, count: 300 });
  burnShip(shokaku, { t0: 256, t1: 262, until: 268.4, at: [-10, 0, 20], smoke: 1.7, fire: 1.9, count: 260 });
  burnShip(shokaku, { t0: 260.3, t1: 266, until: 269, at: [-62, 0, 20], smoke: 1.5, fire: 1.5, count: 240 });
  explode(stage, positionOn(shokaku, 263.6, -20, 0, 18), 263.6, 2.6);
  addOilSlick(stage, positionOn(shokaku, 262), 280, 254, 400, 18);
  addSplash(stage, positionOn(shokaku, 268.6, 60, 0, 0), 268.4, 60, 2);

  const [urakaze] = addEscorts(stage, period, heading, 460, [
    ['jpdd', 700, -300, '浦風', 'URA'],
    ['jpdd', -700, 380],
    ['nagara', -900, -700, '矢矧'],
    ['jpdd', 300, 900],
  ]);
  for (let i = 0; i < 12; i++)
    addSplash(
      stage,
      positionOn(urakaze, 255 + i * 0.5, -160 - (i % 3) * 20, ((i % 3) - 1) * 50),
      255.4 + i * 0.5,
      52,
      0.95,
    );
  addClouds(stage, [0, 3800, 1700], {
    area: [14000, 240, 10000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.65,
  });
}
