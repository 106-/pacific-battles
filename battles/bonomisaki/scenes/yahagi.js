/* 止まった矢矧、浜風と朝霜の沈没、矢矧の最期 */
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, path, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addLowClouds, bombShip, strafe, torpedoShip } from '../attack-parts.js';
import { addFormation, addSailingShip, shipOptions } from '../ships.js';
import { addSwimmers } from '../swimmers.js';

export function buildYahagi() {
  buildYahagiHit();
  buildHamakaze();
  buildAsashimo();
  buildYahagiSinking();
}

/** 遠くを走り続ける大和と駆逐艦 */
const addDistantFleet = (stage, period, origin, heading = -80) =>
  addFormation(stage, { origin, heading, distance: 460, period }, [
    [null, 'yamato', 0, 0, '戦艦 大和'],
    [null, 'akizuki', 420, 480],
    [null, 'jpdd', 200, -520],
    [null, 'jpdd', -520, 160],
  ]);

function buildYahagiHit() {
  const stage = stages.yahagi;
  const hitAt = 202.2;
  const yahagi = addSailingShip(stage, 'YHG', 'agano', straightPath(0, -260, 82, 640), [192, 214], {
    name: '軽巡 矢矧',
    fate: '航行不能',
    fateAt: hitAt + 1,
    pace: slowToStop(0.46, 0.13, 5),
    wakeStrength: (time) => Math.max(0, Math.min(1, (209 - time) / 5)),
    poses: poses([hitAt, 0, 0, 0], [hitAt + 2.6, 4, 0.8, -0.3], [211, 5, 1.3, -0.4]),
  });
  trackedFlights.yahagiAttacker = torpedoShip(
    stage,
    yahagi,
    [
      [hitAt, -24, -92],
      [203.4, 120, -84, { miss: true }],
    ],
    { halfBeam: 9, splashHeight: 120 },
  )[0];
  bombShip(stage, yahagi, [
    [200.4, 60, 40, 1],
    [204.8, -76, 2],
    [207.6, -30, -40, 1],
  ]);
  explode(stage, positionOn(yahagi, hitAt, -20, 2, 12), hitAt + 0.4, 1.3);
  burnShip(yahagi, { t0: hitAt, t1: 212, at: [-22, 0, 11], smoke: 1.4, fire: 0.9, count: 230 });
  burnShip(yahagi, { t0: 204.8, t1: 212, at: [-74, 0, 8], smoke: 1, fire: 1.1 });
  addDistantFleet(stage, [192, 214], [-900, 500]);
  addAntiAirGuns(stage, [[yahagi, 194, 211, 44]]);
  addFlak(stage, [-100, 0, 620], { t0: 192, t1: 211, count: 260, area: [1400, 280, 1300] });
  addLowClouds(stage);
}

function buildHamakaze() {
  const stage = stages.hamakaze;
  const hamakaze = addSailingShip(stage, 'HMG', 'jpdd', straightPath(-40, 180, -98, 420), [204, 218], {
    name: '駆逐艦 浜風',
    fate: '沈没',
    fateAt: 215,
    pace: slowToStop(0.5, 0.16, 5),
    wakeStrength: (time) => Math.max(0, Math.min(1, (214 - time) / 3)),
    poses: poses([211.4, 0, 0, 0], [212.6, 3, 0.6, 1.4], [214.4, 14, 3.2, 8], [216.2, 30, 15, 24], [217.6, 34, 40, 34]),
  });
  trackedFlights.hamakazeBomber = bombShip(stage, hamakaze, [
    [210.9, 30, 34, 1],
    [211.4, -44, 0],
  ])[1];
  torpedoShip(stage, hamakaze, [[212.8, 6, 90]], { halfBeam: 6, splashHeight: 125 });
  explode(stage, positionOn(hamakaze, 213, -6, 0, 8), 213, 2);
  burnShip(hamakaze, { t0: 211.4, t1: 217, until: 215.6, at: [-40, 0, 9], smoke: 1.4, fire: 1.5, count: 220 });
  addOilSlick(stage, positionOn(hamakaze, 215), 170, 213, 240, 8);
  addDistantFleet(stage, [204, 220], [-700, -300], -70);
  addAntiAirGuns(stage, [[hamakaze, 205, 212.6, 26]]);
  addFlak(stage, [-200, -200, 600], { t0: 200, t1: 217, count: 220, area: [1400, 280, 1300] });
  addLowClouds(stage);
}

function buildAsashimo() {
  const stage = stages.asashimo;
  const asashimo = addSailingShip(stage, 'ASG', 'jpdd', straightPath(0, 0, 175, 90), [212, 226], {
    name: '駆逐艦 朝霜',
    fate: '沈没',
    fateAt: 221.8,
    wakeStrength: () => 0.3,
    poses: poses([219.2, 0, 0, 0], [220.4, 5, 1.2, -1.5], [222, 16, 5, -7], [223.6, 30, 16, -16], [225, 34, 40, -26]),
  });
  torpedoShip(
    stage,
    asashimo,
    [
      [219.2, 26, -88],
      [219.9, -14, -94, { lane: 1 }],
      [220.4, 130, -84, { miss: true }],
    ],
    { halfBeam: 6, splashHeight: 120 },
  );
  bombShip(stage, asashimo, [
    [217.4, 20, -34, 1],
    [218.4, -50, 32, 1],
  ]);
  explode(stage, positionOn(asashimo, 220.2, -10, 0, 8), 220.2, 2);
  burnShip(asashimo, { t0: 219.2, t1: 224, until: 223, at: [10, 0, 9], smoke: 1.3, fire: 1.5, count: 220 });
  burnShip(asashimo, { t0: 212, t1: 220, until: 221, at: [-8, 0, 14], smoke: 0.7, fire: 0, heat: 0, opacity: 0.45 });
  addAntiAirGuns(stage, [[asashimo, 213, 220, 30]]);
  addFlak(stage, [200, 100, 520], { t0: 210, t1: 221, count: 90, area: [900, 220, 900] });
  addLowClouds(stage);
}

function buildYahagiSinking() {
  const stage = stages.yahagiSinking;
  const heading = 78;
  const yahagi = addShip(
    stage,
    'YHJ',
    'agano',
    shipOptions('agano', {
      name: '軽巡 矢矧',
      heading,
      length: 174.5,
      fate: '沈没',
      fateAt: 285,
      poses: poses(
        [264, 5, 1.4, -0.4],
        [271, 6, 1.9, -0.6],
        [276, 10, 3.2, -1],
        [280.4, 18, 4.6, -2],
        [284, 40, 8, -5],
        [286, 60, 19, -8],
        [289, 80, 30, -13],
      ),
    }),
  );
  const isokaze = addSailingShip(
    stage,
    'ISJ',
    'jpdd',
    path([560, -640], [420, -360], [250, -120], [170, 120], [260, 360], [520, 520]),
    [258, 290],
    { name: '駆逐艦 磯風', fate: '損傷', fateAt: 269.6 },
  );
  bombShip(stage, isokaze, [
    [266.6, 40, 34, 1],
    [269.4, -46, -14, 1],
    [271.2, 90, -30, 1],
  ]);
  burnShip(isokaze, { t0: 269.4, t1: 290, at: [-34, 0, 9], smoke: 0.9, fire: 0.5 });

  trackedFlights.lastYahagiAttack = torpedoShip(
    stage,
    yahagi,
    [
      [273.4, 40, -90],
      [274.6, -30, -84],
      [276, 66, -96],
      [278.4, -56, -90],
    ],
    { halfBeam: 9, splashHeight: 118 },
  )[0];
  bombShip(stage, yahagi, [
    [267.8, 50, 40, 1],
    [270.2, 20, 0],
    [272.6, -56, 2],
    [275.2, 62, -2],
    [277.2, -10, -36, 1],
    [279, -30, 2],
  ]);
  strafe(stage, 'f4u', yahagi, 272, -60);
  explode(stage, positionOn(yahagi, 279, -40, 0, 9), 279.4, 2.1);
  for (const [time, forward, size] of [
    [255, -22, 1.4],
    [270.2, 20, 1.3],
    [272.6, -56, 1.4],
  ])
    burnShip(yahagi, {
      t0: time,
      t1: 300,
      until: 282,
      at: [forward, 0, 10],
      smoke: size,
      fire: time > 256 ? 1 : 1.2,
      count: 230,
    });
  addOilSlick(stage, positionOn(yahagi, 0), 330, 240, 400, 46);
  addSwimmers(stage, positionOn(yahagi, 0, 40, 104), 26, { count: 60, spread: 26, from: 278 });
  addDistantFleet(stage, [258, 292], [-1500, 500], -60);
  addAntiAirGuns(stage, [
    [yahagi, 260, 276, 24],
    [isokaze, 262, 280, 20],
  ]);
  addFlak(stage, [-100, 0, 560], { t0: 256, t1: 280, count: 200, area: [1300, 260, 1200] });
  addLowClouds(stage);
}
