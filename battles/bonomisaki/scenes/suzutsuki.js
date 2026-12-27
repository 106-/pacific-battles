/* 涼月の帰還：後ろ向きの航海と佐世保、それに帰ってきた3隻 */
import { pos } from '../../../shared/math.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, path, poses, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addSailingShip, frame, SECOND_FLEET, shipOptions } from '../ships.js';

/** 前部が沈みこんだ涼月。艦首を下げ、艦尾を前にして進む */
const DAMAGED = {
  name: '駆逐艦 涼月',
  isAstern: true,
  turn: 0,
  poses: poses([0, 2.5, 2.3, -5], [999, 2.5, 2.3, -5]),
};

export function buildSuzutsuki() {
  buildAstern();
  buildSasebo();
  buildRemnants();
}

function buildAstern() {
  const stage = stages.astern;
  const ship = addSailingShip(stage, 'SZP', 'akizuki', straightPath(-60, -60, 58, 190), [360, 380], DAMAGED);
  burnShip(ship, {
    t0: 354,
    t1: 380,
    at: [34, 0, 8],
    smoke: 0.55,
    fire: 0,
    heat: 0,
    count: 150,
    opacity: 0.3,
    colA: '#6d6a66',
    colB: '#45423f',
  });
  addClouds(stage, [3000, 4200, 1500], {
    area: [16000, 240, 9000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.6,
    colA: '#c9a596',
    colB: '#c9a596',
  });
}

function buildSasebo() {
  const stage = stages.sasebo;
  const ship = addSailingShip(
    stage,
    'SZQ',
    'akizuki',
    path([4650, 1180], [4860, 1420], [5060, 1680], [5230, 1960]),
    [370, 402],
    { ...DAMAGED, calm: true, wakeStrength: () => 0.35 },
  );
  burnShip(ship, {
    t0: 366,
    t1: 402,
    at: [34, 0, 8],
    smoke: 0.35,
    fire: 0,
    heat: 0,
    count: 90,
    opacity: 0.2,
    colA: '#8a8884',
    colB: '#5d5b58',
  });
  // 出迎える曳船
  addSailingShip(stage, null, 'lcvp', path([5260, 2060], [5160, 1900], [5120, 1800]), [372, 398], {
    side: 'jp',
    calm: true,
    turn: 0,
    labelHeight: 6,
  }).node.scale.setScalar(1.8);
  addClouds(stage, [6000, 14000, 2100], { area: [22000, 260, 7000], count: 70, sizeFrom: 900, sizeTo: 2400 });
}

/** 佐世保に帰り着いた冬月、雪風、初霜 */
function buildRemnants() {
  const stage = stages.remnants;
  const heading = 208;
  const at = frame([5000, 1500], heading);
  for (const [key, forward, starboard] of [
    ['YK', 0, 0],
    ['FT', 30, 150],
    ['HS', -40, -140],
  ]) {
    const [model, name] = SECOND_FLEET[key];
    addShip(
      stage,
      key + 'R',
      model,
      shipOptions(model, { name, at: at(forward, starboard), heading, length: 120, calm: true }),
    );
  }
  const [x, y] = at(4, 0);
  addSmoke(stage, pos(x, y, 16), 392, 420, 0.4, {
    heat: 0,
    opacity: 0.13,
    count: 80,
    colA: '#8a8884',
    colB: '#5d5b58',
  });
  addClouds(stage, [6000, 14000, 2100], {
    area: [22000, 260, 7000],
    count: 70,
    sizeFrom: 900,
    sizeTo: 2400,
    opacity: 0.6,
    colA: '#c08a76',
    colB: '#c08a76',
  });
}
