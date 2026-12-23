/* 夕暮れの空襲と飛鷹の沈没 */
import { clamp, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  explode,
  shootDown,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addSailingShip, japanese } from '../ships.js';

const PERIOD = [334, 377];
const HEADING = 130;
const SECOND_BLAST_AT = 368.8;

export function buildHiyo() {
  const stage = stages.hiyo;
  const hiyo = addSailingShip(
    stage,
    'HYO',
    'hiyo',
    straightPath(200, -240, HEADING, 560),
    PERIOD,
    japanese({
      name: '空母飛鷹',
      fate: '沈没',
      fateAt: 369.4,
      pace: slowToStop(0.52, 0.09, 8),
      poses: poses(
        [356.2, 0, 0, 0],
        [359, 4, 1, 0.5],
        [365.2, 5, 1.8, 0.9],
        [368.8, 6, 3, 1.4],
        [371.4, 8, 10, 6],
        [373.6, 9, 32, 19],
        [376, 9, 110, 42],
      ),
      wakeStrength: (time) => clamp((361 - time) / 4),
    }),
    361,
  );
  const junyo = addSailingShip(
    stage,
    'JNY',
    'hiyo',
    straightPath(-620, 900, HEADING, 600),
    PERIOD,
    japanese({ name: '空母隼鷹' }),
  );
  const [ryuho, nagato, mogami, ...destroyers] = addEscorts(stage, PERIOD, HEADING, 600, [
    ['shoho', 1150, 700, '龍鳳', 'RYH'],
    ['nagato', 200, 1500, '長門', 'NGT'],
    ['mogami', 900, -500, '最上', 'MGM'],
    ['jpdd', -300, -650],
    ['jpdd', 700, 250],
    ['jpdd', -1150, 300],
    ['jpdd', -200, 1900],
    ['jpdd', 1500, 1300],
  ]);

  buildAttackOnHiyo(stage, hiyo);
  buildOtherTargets(stage, junyo);
  buildNightSinking(stage, hiyo);

  addFlak(stage, [200, 500, 780], { t0: 343.6, t1: 365, count: 400, area: [2700, 480, 2400] });
  addAntiAirGuns(stage, [
    [hiyo, 345, 357, 70],
    [junyo, 345, 365, 70],
    [ryuho, 346, 364, 40],
    [nagato, 345, 365, 70],
    [mogami, 346, 364, 50],
    ...destroyers.map((ship) => [ship, 346.4, 363, 22]),
  ]);
  addClouds(stage, [0, 2600, 1900], {
    area: [16000, 280, 13000],
    count: 130,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.62,
    colA: '#b98474',
    colB: '#b98474',
  });
}

function buildAttackOnHiyo(stage, hiyo) {
  // 高空から迫る攻撃隊
  const approach = (north, height) => [
    pos(5200, north - 1700, 3000 + height),
    pos(3000, north - 900, 2950 + height),
    pos(900, north - 200, 2850 + height),
    pos(-1600, north + 500, 2700 + height),
  ];
  trackedFlights.duskStrike = addFlight(stage, 'sb2c', approach(0, 0), 337, 359, {
    scale: 2.2,
    formation: vFormation(9, 50, 5),
  });
  addFlight(stage, 'sb2c', approach(900, 80), 337.6, 359.6, { scale: 2.2, formation: vFormation(9, 50, 5) });
  addFlight(stage, 'f6f', approach(450, 420), 336.8, 358.4, { scale: 2.2, formation: vFormation(8, 56, 5) });
  addFlight(
    stage,
    'zero52N',
    [pos(-2600, 1900, 2300), pos(-600, 900, 3000), pos(1300, 0, 3250), pos(3400, -900, 2900)],
    341,
    350,
    { scale: 2.2, formation: vFormation(5, 80, -6) },
  );
  shootDown(
    stage,
    'zero52N',
    [pos(500, -300, 2700), pos(-300, 200, 2300), pos(-900, 900, 1100), pos(-1300, 1500, 0)],
    343.4,
    352.6,
    { burnFrom: 0.2 },
  );
  shootDown(
    stage,
    'sb2cN',
    [pos(2600, 1500, 2100), pos(1500, 1100, 1500), pos(500, 800, 700), pos(-100, 600, 0)],
    349.4,
    357.6,
    { burnFrom: 0.35 },
  );

  // 爆弾は後部のマストに当たり、魚雷は右舷の後部機械室に命中した
  diveBomb(stage, 'sb2c', positionOn(hiyo, 352.4, 60, -50, 0), 352.4, 10, { miss: true, lane: 1 });
  diveBomb(stage, 'tbf', positionOn(hiyo, 354.3, -46, 6, 24), 354.3, 350, { strength: 1.5, altitude: 2000 });
  diveBomb(stage, 'sb2c', positionOn(hiyo, 355.3, -70, 52, 0), 355.3, 20, { miss: true, lane: -1 });
  trackedFlights.torpedoBomber = torpedoAttack(stage, 'tbf', hiyo, -62, 40, 356.4, {
    distance: 700,
    halfBeam: 13,
    splashHeight: 130,
  });
  torpedoAttack(stage, 'tbf', hiyo, 170, 52, 357.2, { distance: 720, miss: true, lane: 1 });
  torpedoAttack(stage, 'tbf', hiyo, -200, 26, 358, { distance: 720, miss: true, lane: -1 });
  burnShip(hiyo, { t0: 354.4, t1: 364, until: 366, at: [-46, 4, 18], smoke: 1.3, fire: 1.3, count: 240 });
  addOilSlick(stage, positionOn(hiyo, 362), 200, 358, 400, 14);
}

/** 隼鷹、別の海面にいた瑞鶴、給油艦 */
function buildOtherTargets(stage, junyo) {
  diveBomb(stage, 'sb2c', positionOn(junyo, 359.4, 4, 10, 26), 359.4, 30, { strength: 1.5 });
  diveBomb(stage, 'sb2c', positionOn(junyo, 360, -18, 6, 20), 360, 20, { strength: 1.2, lane: 1 });
  diveBomb(stage, 'sb2c', positionOn(junyo, 358.8, 70, -44, 0), 358.8, 40, { miss: true, lane: -1 });
  burnShip(junyo, { t0: 359.4, t1: 366, until: 366, at: [0, 9, 26], smoke: 1.2, fire: 1.2 });

  const zuikaku = addSailingShip(
    stage,
    'ZKH',
    'shokaku0',
    straightPath(-5600, 3400, 70, 600),
    PERIOD,
    japanese({ name: '空母瑞鶴', sizeOf: 'shokaku' }),
  );
  diveBomb(stage, 'sb2c', positionOn(zuikaku, 361.8, 6, 6, 21), 361.8, 60, { strength: 1.6 });
  diveBomb(stage, 'sb2c', positionOn(zuikaku, 361.2, 80, 44, 0), 361.2, 70, { miss: true, lane: 1 });
  diveBomb(stage, 'sb2c', positionOn(zuikaku, 362.5, -70, -46, 0), 362.5, 50, { miss: true, lane: -1 });
  burnShip(zuikaku, { t0: 361.8, t1: 366, until: 366, at: [4, 5, 20], smoke: 1.1, fire: 1.2 });

  const oiler = addSailingShip(
    stage,
    'OIL',
    'jpcargo',
    straightPath(5600, -3600, 100, 260),
    PERIOD,
    japanese({ name: '給油艦 玄洋丸', labelHeight: 30, fate: '沈没', fateAt: 364.2 }),
  );
  oiler.poses = poses([363.4, 0, 0, 0], [366, -6, 2, 1.2]);
  explode(stage, positionOn(oiler, 363.7, -20, 0, 12), 363.7, 2.4);
  burnShip(oiler, { t0: 361.6, t1: 366, until: 366, at: [-24, 0, 10], smoke: 1.9, fire: 2.2, count: 280 });
  burnShip(oiler, { t0: 363.7, t1: 366, until: 366, at: [24, 0, 10], smoke: 1.5, fire: 1.8, count: 220 });
  addSailingShip(stage, null, 'jpcargo', straightPath(5000, -3000, 100, 380), PERIOD, japanese({ labelHeight: 30 }));
}

function buildNightSinking(stage, hiyo) {
  explode(stage, positionOn(hiyo, SECOND_BLAST_AT, -30, 0, 18), SECOND_BLAST_AT, 3.8);
  explode(stage, positionOn(hiyo, SECOND_BLAST_AT + 0.3, 20, 0, 18), SECOND_BLAST_AT + 0.3, 2.6);
  burnShip(hiyo, { t0: 365.3, t1: 368, until: 372.6, at: [-50, 0, 18], smoke: 1.2, fire: 1.4, count: 220 });
  burnShip(hiyo, { t0: SECOND_BLAST_AT, t1: 371, until: 374, at: [-10, 0, 18], smoke: 2.3, fire: 2.6, count: 320 });
  burnShip(hiyo, { t0: SECOND_BLAST_AT + 0.4, t1: 371, until: 375, at: [42, 0, 18], smoke: 1.7, fire: 2, count: 260 });
  addSmoke(stage, positionOn(hiyo, 374, 20, 0, 2), 373, 380, 1.4, { count: 120, heat: 0.4, life: 8 });
}
