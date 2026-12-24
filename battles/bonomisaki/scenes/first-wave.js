/* 低い雲：最初の空襲。大和の後部に爆弾2発、左舷の前部に魚雷 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addLowClouds, bombShip, strafe, torpedoShip } from '../attack-parts.js';
import { addRing } from '../ships.js';

/** 爆弾と魚雷が大和に当たる時刻 */
const BOMBS_AT = 189.6;
const TORPEDO_AT = 194.4;

export function buildFirstWave() {
  const stage = stages.firstWave;
  const fleet = addRing(stage, 'F', {
    course: path([60, 640], [40, 420], [10, 200], [20, -20], [90, -230], [230, -400]),
    heading: -92,
    period: [146, 202],
    options: {
      YM: {
        fate: '被弾',
        fateAt: BOMBS_AT,
        poses: poses([BOMBS_AT, 0, 0, 0], [TORPEDO_AT, 0, 0.2, 0], [TORPEDO_AT + 3, -3, 1, -0.4], [202, -4, 1.4, -0.5]),
      },
    },
  });
  const { YM: yamato, YH: yahagi, IS: isokaze, FT: fuyutsuki, SZ: suzutsuki, KS: kasumi, YK: yukikaze } = fleet;

  addAttackers(stage);
  // 先に外側の艦が襲われる
  bombShip(stage, yahagi, [
    [163.4, 40, 44, 1],
    [166.2, -60, -40, 1],
    [171.8, 10, 50, 1],
  ]);
  bombShip(stage, isokaze, [
    [165, 20, -38, 1],
    [173.4, -30, 40, 1],
  ]);
  bombShip(stage, kasumi, [[169.2, 30, 42, 1]]);
  bombShip(stage, suzutsuki, [[178.2, -40, -44, 1]]);

  // 大和への同時攻撃
  bombShip(stage, yamato, [
    [168.4, 120, 58, 1],
    [170.4, -90, -56, 1],
    [177.6, 60, 52, 1],
    [180.4, -130, 48, 1],
    [182.6, 30, -54, 1],
    [185.2, 150, -30, 1],
  ]);
  trackedFlights.strafer = strafe(stage, 'f4u', yamato, 178.6, 76);
  strafe(stage, 'f4u', yamato, 179.5, 84, 1);
  strafe(stage, 'f6f', yamato, 183.4, -70, -1);
  strafe(stage, 'f6f', yahagi, 176, 60);
  torpedoShip(
    stage,
    yamato,
    [
      [181.4, 190, 84, { miss: true }],
      [184.2, -170, 96, { miss: true }],
      [TORPEDO_AT, 74, 92],
      [195.6, 215, 88, { miss: true }],
    ],
    { halfBeam: 20, splashHeight: 135 },
  ).forEach((flight, i) => {
    if (i === 0) trackedFlights.lowAttacker = flight;
    if (i === 2) trackedFlights.firstTorpedo = flight;
  });
  trackedFlights.firstBomber = bombShip(stage, yamato, [
    [BOMBS_AT, -62, 3],
    [BOMBS_AT + 0.9, -78, -4],
    [BOMBS_AT + 2.3, -40, 56, 1],
  ])[0];

  burnShip(yamato, { t0: BOMBS_AT, t1: 202, until: 210, at: [-66, 0, 15], smoke: 1.5, fire: 1.6, count: 240 });

  addAntiAirGuns(stage, [
    [yamato, 155, 171, 90],
    [yamato, 171, 186, 90],
    [yamato, 186, 199, 80],
    [yahagi, 156, 178, 36],
    [yahagi, 178, 199, 36],
    [isokaze, 156, 199, 22],
    [fuyutsuki, 156, 199, 26],
    [suzutsuki, 156, 199, 26],
    [kasumi, 156, 199, 18],
    [yukikaze, 156, 199, 18],
  ]);
  for (const [t0, t1, y] of [
    [155.4, 172, 380],
    [172, 186, 160],
    [186, 199, -120],
  ]) {
    addFlak(stage, [60, y, 720], { t0, t1, count: 420, area: [1150, 280, 1050] });
    addFlak(stage, [120, y, 420], { t0, t1, count: 220, area: [900, 200, 800], colA: '#5f5a66', colB: '#3a3440' });
  }

  shootDown(stage, 'tbf', [pos(1500, 700, 90), pos(980, 520, 60), pos(620, 400, 34), pos(420, 300, 0)], 172.6, 177.4);
  addLowClouds(stage);
}

/** 雲の切れ間から次々に降りてくる編隊 */
function addAttackers(stage) {
  [
    ['f6f', 9, 1700, 1500, 0],
    ['sb2c', 9, 2100, 700, 1.4],
    ['f4u', 9, 1200, 2300, 2.6],
    ['tbf', 7, 2500, -300, 4],
    ['sb2c', 7, 900, 2600, 6.4],
  ].forEach(([type, count, x, y, delay], i) => {
    const flight = addFlight(
      stage,
      type,
      [
        pos(x * 1.7, y * 1.5, 1300),
        pos(x * 1.15, y * 1.05, 1010),
        pos(x * 0.72, y * 0.78 - 100, 800),
        pos(x * 0.2 - 500, y * 0.4 - 500, 760),
        pos(-2600, -1300 + i * 160, 1000),
      ],
      150.6 + delay,
      169 + delay,
      { scale: 2.1, formation: vFormation(count, 40, 4) },
    );
    if (i === 0) trackedFlights.breakthrough = flight;
  });
}
