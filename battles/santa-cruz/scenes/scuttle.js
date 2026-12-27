/* 米駆逐艦による処分。魚雷と砲弾を撃ち込んでも沈まない */
import { launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSkyClouds } from '../attack-parts.js';
import { fireSalvo } from '../gunfire.js';
import { addSailingShip } from '../ships.js';
import { addWounds } from './tow.js';

const PERIOD = [424, 443];

export function buildScuttle() {
  const stage = stages.scuttle;
  const hornet = addShip(stage, 'HO5', 'york0', {
    name: '空母 ホーネット',
    side: 'us',
    sizeOf: 'yorktown',
    labelHeight: 60,
    length: 247,
    heading: 75,
    poses: poses([424, 14, 4, -0.2], [443, 16, 4.8, -0.3]),
  });
  addWounds(hornet);
  const mustin = destroyer(stage, hornet, 'MUS', '駆逐艦 マスティン', 160, 900);
  const anderson = destroyer(stage, hornet, 'AND', '駆逐艦 アンダーソン', -200, 1050);

  // 魚雷は半分近くが外れるか、爆発しなかった
  [
    [430.4, mustin, 40],
    [431.8, mustin, -30],
    [433.4, anderson, -80],
  ].forEach(([time, ship, offset]) =>
    launchTorpedo(stage, positionOn(ship, time - 6), hornet, offset, time, 6, { halfBeam: 13, splashHeight: 120 }),
  );
  [
    [431, mustin, 190],
    [432.6, anderson, -200],
  ].forEach(([time, ship, offset]) =>
    launchTorpedo(stage, positionOn(ship, time - 6), hornet, offset, time, 6, { miss: true }),
  );
  for (let i = 0; i < 12; i++) {
    const time = 428.4 + i * 0.95;
    const target = positionOn(hornet, time, -80 + ((i * 53) % 170), 6, 9);
    fireSalvo(stage, i % 2 ? mustin : anderson, target, time);
  }
  const blaze = [
    [430.6, 40, 0.9],
    [433.6, -70, 1.6],
    [435, 0, 1.9],
    [436, 60, 1.3],
  ];
  for (const [t0, forward, size] of blaze)
    burnShip(hornet, { t0, t1: 443, at: [forward, 2, 17], smoke: size, fire: size * 1.1, count: 280, heat: 0.9 });
  addSkyClouds(stage, [-3000, 4200], { colA: '#a8776a', colB: '#a8776a' });
}

function destroyer(stage, hornet, id, name, forward, starboard) {
  const point = positionOn(hornet, 0, forward, starboard);
  return addSailingShip(stage, id, 'ddus', straightPath(point.x, -point.z, 60, 190), PERIOD, { name });
}
