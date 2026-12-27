/* 火だるまになったスミスと、サウスダコタの艦尾の波 */
import { pos } from '../../../shared/math.js';
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, explode, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSkyClouds, crashInto } from '../attack-parts.js';
import { addSailingShip } from '../ships.js';

const CRASH_AT = 345.4;
const PERIOD = [338, 366];
const WHITE = { colA: '#eef3f4', colB: '#d5dee0', heat: 0 };

export function buildSmith() {
  const stage = stages.smith;
  const southDakota = addSailingShip(stage, 'SDS', 'sodak', straightPath(0, 0, 0, 520), PERIOD, {
    name: '戦艦 サウスダコタ',
  });
  // はじめは右舷側を並んで走り、やがて戦艦の後ろへ回る
  const smith = addSailingShip(
    stage,
    'SMI',
    'ddus',
    path([-130, -430], [0, -425], [80, -260], [150, -30], [312, 0]),
    PERIOD,
    {
      name: '駆逐艦 スミス',
      fate: '炎上',
      fateAt: 346.4,
      poses: poses([CRASH_AT, 0, 0, 0], [349, 1.5, 0.3, -0.5]),
    },
  );
  addSailingShip(stage, 'ENS', 'york0', straightPath(420, 700, 0, 520), PERIOD, { name: '空母 エンタープライズ' });
  addSailingShip(stage, null, 'neworleans', straightPath(1100, -500, 0, 520), PERIOD);
  addSailingShip(stage, null, 'ddus2', straightPath(-700, 620, 0, 520), PERIOD);

  buildCrash(stage, smith);
  buildQuenching(southDakota, smith);

  addAntiAirGuns(stage, [
    [southDakota, 338.4, 352, 70],
    [smith, 338.4, 345.4, 40],
    [smith, 359.5, 364, 14],
  ]);
  addFlak(stage, [200, -100, 260], { t0: 337, t1: 350, count: 200, area: [1500, 130, 1200] });
  shootDown(
    stage,
    'kateT',
    [pos(-1600, -1500, 220), pos(-900, -1150, 90), pos(-300, -900, 40), pos(80, -760, 0)],
    343.6,
    350.4,
    { burnFrom: 0.5 },
  );
  addSkyClouds(stage, [2500, 4600]);
}

function buildCrash(stage, smith) {
  const at = (forward, starboard, height) => positionOn(smith, CRASH_AT, forward, starboard, height);
  trackedFlights.burningKate = crashInto(
    stage,
    'kateT',
    [at(-1150, 620, 250), at(-640, 330, 130), at(-220, 110, 58), at(36, 0, 11)],
    339.6,
    CRASH_AT,
    1.1,
  );
  // 抱えていた魚雷の爆発
  explode(stage, positionOn(smith, 348.2, 40, 2, 8), 348.2, 1.5);
  burnShip(smith, { t0: CRASH_AT, t1: 362, until: 360.6, at: [38, 0, 8], smoke: 0.9, fire: 1.2, count: 300 });
  burnShip(smith, { t0: 346, t1: 362, until: 359, at: [22, 0, 12], smoke: 0.7, fire: 1 });
  burnShip(smith, { t0: 348.2, t1: 362, until: 358.4, at: [8, 0, 10], smoke: 0.5, fire: 0.9 });
}

/** 戦艦の艦尾で盛り上がる波と、火が消えていく湯気 */
function buildQuenching(southDakota, smith) {
  const spray = {
    ...WHITE,
    fire: 0,
    life: 2.6,
    rise: 9,
    spread: 12,
    sizeFrom: 5,
    sizeTo: 17,
    count: 320,
    opacity: 0.5,
  };
  for (const starboard of [-9, 9])
    burnShip(southDakota, { ...spray, t0: 338, t1: 366, until: 366, at: [-104, starboard, 2], smoke: 1 });
  burnShip(smith, {
    ...WHITE,
    t0: 357.6,
    t1: 366,
    until: 366,
    at: [34, 0, 9],
    smoke: 0.75,
    fire: 0,
    count: 260,
    opacity: 0.6,
  });
}
