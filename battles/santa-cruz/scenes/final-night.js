/* 日本艦隊が見つけた、燃えるホーネットと、その最期 */
import { explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addSkyClouds } from '../attack-parts.js';
import { addSailingShip } from '../ships.js';
import { addWounds } from './tow.js';

const HITS = [
  [466.6, 40],
  [467.5, -20],
  [468.5, -74],
];

export function buildFinalNight() {
  const stage = stages.finalNight;
  const hornet = addShip(stage, 'HO6', 'york0', {
    name: '空母 ホーネット',
    side: 'us',
    sizeOf: 'yorktown',
    labelHeight: 60,
    length: 247,
    heading: 75,
    fate: '沈没',
    fateAt: 474,
    poses: poses(
      [438, 17, 5, -0.4],
      [466.6, 18, 5.4, -0.6],
      [470, 25, 8, 1.6],
      [472.8, 34, 17, 6],
      [475.6, 48, 50, 17],
      [478, 56, 120, 28],
    ),
  });
  addWounds(hornet);

  const blaze = [
    [-84, 1.5],
    [-40, 2],
    [6, 2.2],
    [58, 1.7],
    [96, 1.1],
  ];
  for (const [forward, size] of blaze)
    burnShip(hornet, {
      t0: 430,
      t1: 480,
      until: forward < 0 ? 470.6 : 472.2,
      at: [forward, 2, 16],
      smoke: size,
      fire: size * 1.15,
      count: 260,
      heat: 1,
    });

  const approach = (id, model, name, forward, starboard, heading, distance, period = [438, 480]) => {
    const point = positionOn(hornet, 0, forward, starboard);
    return addSailingShip(stage, id, model, straightPath(point.x, -point.z, heading, distance), period, { name });
  };
  const akigumo = approach('AKG', 'jpdd', '駆逐艦 秋雲', -560, 900, 62, 420);
  const makigumo = approach('MKG', 'jpdd', '駆逐艦 巻雲', -900, 1120, 62, 420);
  approach('AT6', 'atago', '重巡 愛宕', -1500, 2100, 50, 420);
  approach(null, 'nagara', null, -2300, 1500, 50, 420);
  approach(null, 'jpdd', null, 900, 1900, 70, 360);

  HITS.forEach(([time, offset], i) => {
    const ship = i % 2 ? makigumo : akigumo;
    launchTorpedo(stage, positionOn(ship, time - 7), hornet, offset, time, 7, { halfBeam: 13, splashHeight: 140 });
  });
  launchTorpedo(stage, positionOn(makigumo, 460), hornet, 210, 467.2, 7, { miss: true });
  explode(stage, positionOn(hornet, 0, -30, 6, 16), 469.2, 3);
  addSmoke(stage, positionOn(hornet, 0, 10, 0, 2), 473.4, 486, 1.6, { heat: 0.1, count: 160 });
  addSkyClouds(stage, [-2600, 4200], { colA: '#3a475e', colB: '#3a475e', opacity: 0.5 });
}
