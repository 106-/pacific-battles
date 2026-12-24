/* 傾く大和：涼月とのすれ違い、左舷に集まる魚雷、右舷への注水 */
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses, positionOn, slowToStop } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addLowClouds, bombShip, strafe, torpedoShip } from '../attack-parts.js';
import { addSailingShip } from '../ships.js';

export function buildSecondWave() {
  buildSuzutsukiHit();
  buildListing();
}

function buildSuzutsukiHit() {
  const stage = stages.suzutsuki;
  const hitAt = 225.4;
  const period = [218, 240];
  const yamato = addSailingShip(
    stage,
    'YMH',
    'yamato',
    path([-60, 420], [-40, 220], [20, 20], [130, -150], [300, -270]),
    period,
    { name: '戦艦 大和', fate: '被弾', fateAt: 0, poses: poses([218, -3, 1.2, -0.4], [240, -4, 1.5, -0.5]) },
  );
  const suzutsuki = addSailingShip(
    stage,
    'SZH',
    'akizuki',
    path([-330, 260], [-230, 160], [-120, 60], [-50, -70], [-60, -220], [-170, -330]),
    period,
    {
      name: '駆逐艦 涼月',
      fate: '大破',
      fateAt: hitAt + 0.4,
      poses: poses([hitAt, 0, 0, 0], [228, 1, 0.7, -1.1], [240, 2, 1.3, -1.9]),
    },
  );
  trackedFlights.suzutsukiBomber = bombShip(stage, suzutsuki, [
    [hitAt - 1.4, -20, 38, 1],
    [hitAt, 34, 0],
  ])[1];
  explode(stage, positionOn(suzutsuki, hitAt + 1.6, 36, 0, 9), hitAt + 1.6, 1.5);
  burnShip(suzutsuki, { t0: hitAt, t1: 240, at: [32, 0, 10], smoke: 1.5, fire: 1.7, count: 260, heat: 0.9 });
  burnShip(suzutsuki, { t0: hitAt + 1.6, t1: 240, at: [46, 0, 7], smoke: 0.9, fire: 1.3 });
  burnShip(yamato, { t0: 206, t1: 240, at: [-66, 0, 15], smoke: 1.2, fire: 1 });
  addAntiAirGuns(stage, [
    [yamato, 219, 236, 70],
    [suzutsuki, 219, 225.6, 20],
  ]);
  addFlak(stage, [0, 0, 640], { t0: 216, t1: 236, count: 260, area: [1300, 280, 1200] });
  addLowClouds(stage);
}

function buildListing() {
  const stage = stages.listing;
  const period = [230, 268];
  const yamato = addSailingShip(
    stage,
    'YMI',
    'yamato',
    path([0, 360], [-10, 160], [20, -60], [110, -260], [250, -400]),
    period,
    {
      name: '戦艦 大和',
      fate: '左へ傾く',
      fateAt: 239,
      pace: slowToStop(0.42, 0.46, 1.7, 1),
      wakeStrength: (time) => Math.max(0.35, 1 - Math.max(0, time - 244) * 0.034),
      poses: poses(
        [237, -4, 1.4, -0.4],
        [240, -7, 2.4, -0.7],
        [244.4, -13, 3.4, -0.9],
        [247, -13, 3.6, -0.9],
        [254.6, -5, 5.2, -1],
        [264.4, -7, 6.2, -1.2],
      ),
    },
  );
  const flights = torpedoShip(
    stage,
    yamato,
    [
      [237.6, 40, 92],
      [238.8, -14, 86],
      [240.2, 70, 95],
      [241.8, 200, 90, { miss: true }],
      [242.6, -58, 90],
      [249.6, 30, -90],
      [258.6, -210, 94, { miss: true }],
    ],
    { halfBeam: 20, splashHeight: 135 },
  );
  trackedFlights.portAttacker = flights[0];
  trackedFlights.secondPortAttacker = flights[4];
  bombShip(stage, yamato, [
    [236.4, 30, -54, 1],
    [239.4, -20, 2],
    [241, 100, 50, 1],
    [246.8, -110, 52, 1],
    [251.4, 20, 3],
    [256.6, 130, -48, 1],
    [260.8, -20, 56, 1],
  ]);
  strafe(stage, 'f6f', yamato, 243.6, 70);
  strafe(stage, 'f4u', yamato, 253, -80);
  for (const [t0, forward, smoke, fire] of [
    [206, -66, 1.5, 1.3],
    [239.4, -20, 1.6, 1.2],
    [251.4, 20, 0.9, 0.7],
  ])
    burnShip(yamato, { t0, t1: 268, at: [forward, 0, 16], smoke, fire, count: 230 });

  const escort = (id, model, name, points) => addSailingShip(stage, id, model, path(...points), period, { name });
  const fuyutsuki = escort('FTI', 'akizuki', '駆逐艦 冬月', [
    [-520, 520],
    [-480, 200],
    [-420, -120],
    [-260, -420],
  ]);
  const yukikaze = escort('YKI', 'jpdd', '駆逐艦 雪風', [
    [420, 700],
    [560, 380],
    [600, 60],
    [700, -260],
  ]);
  escort('HSI', 'jpdd', '駆逐艦 初霜', [
    [-160, -420],
    [-60, -640],
    [120, -820],
    [380, -900],
  ]);
  addAntiAirGuns(stage, [
    [yamato, 231, 248, 80],
    [yamato, 248, 264, 50],
    [fuyutsuki, 231, 264, 24],
    [yukikaze, 231, 264, 20],
  ]);
  addFlak(stage, [40, 60, 660], { t0: 228, t1: 246, count: 300, area: [1400, 280, 1300] });
  addFlak(stage, [80, -120, 660], { t0: 246, t1: 264, count: 230, area: [1400, 280, 1300] });
  addLowClouds(stage);
}
