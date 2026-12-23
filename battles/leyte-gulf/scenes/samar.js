/* サマール沖 */
import { DEG, pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  explode,
  launchTorpedo,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import {
  offsetFrom,
  path,
  poseAt,
  poses,
  positionOn,
  shipById,
  straightPath,
  slowToStop,
} from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addSquall } from '../../../shared/world/effects/squall.js';
import { addOilSlick, addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import { addShellSplash, fireSalvo } from '../gunfire.js';
import { addSailingShip, american, japanese } from '../ships.js';

const DYES = ['red', 'yellow', 'green', 'purple', 'blue'];
export function buildSamar() {
  buildSamarContact();
  buildSamarCharge();
  buildGambierBay();
}

function buildSamarContact() {
  const stage = stages.samarContact;
  const period = [230, 252];

  const carriers = [
    ['GBA', 'ガンビア・ベイ', -420, 330],
    ['KBA', null, 60, 470],
    ['FBA', '旗艦ファンショー・ベイ', 420, 170],
    ['STA', 'セント・ロー', 330, -290],
    ['WPA', 'ホワイト・プレーンズ', -140, -430],
    ['KAA', null, -520, -110],
  ].map(([id, n, x, y]) =>
    addSailingShip(
      stage,
      id,
      'cve',
      straightPath(x - 260, y, 4, 620),
      period,
      american({ name: n ? (n.startsWith('旗') ? n : '護衛空母' + n) : null, labelHeight: 36 }),
    ),
  );
  [
    ['JOA', 'fletcher', -800, 560],
    ['HOA', 'fletcher', -700, -560],
    ['SBA', 'de', 60, 900],
    ['HEA', 'fletcher', 760, -460],
    [null, 'de', 800, 430],
    [null, 'de', -1050, 60],
  ].forEach(([id, model, x, y]) => {
    const s = addSailingShip(stage, id, model, straightPath(x - 280, y, 4, 620), period, american({}));

    addSmoke(
      stage,
      Array.from({ length: 8 }, (_, j) => positionOn(s, 240 + j * 1.6, -46, 0, 8)),
      240,
      252,
      0.8,
      {
        pathTime: [240, 251.2],
        heat: 0,
        colA: '#c9cfcf',
        colB: '#9aa5a8',
        count: 260,
        rise: 34,
        life: 12,
        sizeTo: 80,
        opacity: 0.62,
      },
    );
  });

  const jx = -2500;
  const jy = 2350;

  const yamato = addSailingShip(
    stage,
    'YMA',
    'yamato',
    straightPath(jx, jy, -42, 340),
    period,
    japanese({ name: '戦艦 大和', labelHeight: 52 }),
  );
  const kongo = addSailingShip(
    stage,
    'KGA',
    'kongo',
    straightPath(jx + 900, jy + 900, -40, 360),
    period,
    japanese({ name: '戦艦 金剛' }),
  );
  const haruna = addSailingShip(
    stage,
    'HRA',
    'kongo',
    straightPath(jx - 300, jy - 800, -36, 360),
    period,
    japanese({ name: '戦艦 榛名' }),
  );
  addSailingShip(
    stage,
    'NGA',
    'nagato',
    straightPath(jx - 420, jy + 520, -42, 340),
    period,
    japanese({ name: '戦艦 長門' }),
  );
  [
    [900, -200],
    [1300, 300],
    [300, -760],
  ].forEach(([x, y], i) =>
    addSailingShip(
      stage,
      'CSA' + i,
      i % 2 ? 'tone' : 'myoko',
      straightPath(jx + x, jy + y, -38, 420),
      period,
      japanese({ name: i ? null : '重巡戦隊' }),
    ),
  );

  let i = 0;

  for (let t = 237.2; t < 251; t += 0.62) {
    const s = carriers[(i * 5) % 6];
    const e = positionOn(s, t, ((i * 71) % 360) - 180, (i % 2 ? 1 : -1) * (60 + ((i * 37) % 130)));

    for (const k of [0, 1])
      addShellSplash(
        stage,
        e.clone().add(new THREE.Vector3(k * 34 - 17, 0, (i % 3) * 16 - 16)),
        t + k * 0.08,
        DYES[i % 5],
        95 + (i % 3) * 22,
        1.2,
      );

    i++;
  }
  for (let j = 0; j < 8; j++) {
    const t = 235.4 + j * 2.1;

    fireSalvo(stage, yamato, positionOn(carriers[j % 6], t + 2.4, 80, -70), t, {
      shells: 9,
      flightTime: 2.4,
      apex: 420,
      flashSize: 210,
      gunHeight: 20,
      gunLength: 32,
      scatter: 60,
      turrets: [74, 50],
      strength: 1.4,
    });
    if (j < 7) {
      fireSalvo(stage, kongo, positionOn(carriers[(j + 2) % 6], t + 3, -60, 80), t + 0.8, {
        shells: 8,
        flightTime: 2.2,
        apex: 360,
        flashSize: 140,
        scatter: 80,
        strength: 0.6,
      });
      fireSalvo(stage, haruna, positionOn(carriers[(j + 4) % 6], t + 3, -60, -80), t + 1.3, {
        shells: 8,
        flightTime: 2.2,
        apex: 360,
        flashSize: 140,
        scatter: 80,
        strength: 0.6,
      });
    }
  }

  carriers.forEach((carrier, k) => {
    for (let j = 0; j < 2; j++) {
      const t = 241.4 + k * 0.5 + j * 2.6;
      const pose = poseAt(carrier, t);
      const at = (forward, starboard, height) => offsetFrom(pose, forward, starboard, height);

      addFlight(
        stage,
        k % 2 ? 'f6f' : 'tbfN',
        [at(-40, 0, 18.8), at(20, 0, 18.8), at(80, 0, 19.5), at(180, 8, 30), at(460, 60, 90), at(1000, 300, 230)],
        t,
        t + 8,
        { scale: 1.35, ease: 1.6 },
      );
    }
  });

  addSquall(stage, pos(2300, 300), 950, 1000);
  addClouds(stage, [2300, 300, 960], {
    area: [950, 70, 950],
    count: 44,
    sizeFrom: 500,
    sizeTo: 1100,
    opacity: 0.92,
    colA: '#6d777c',
    colB: '#6d777c',
  });
  addClouds(stage, [0, 0, 1250], {
    area: [8000, 130, 7000],
    count: 130,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.8,
    colA: '#b4b9b8',
    colB: '#b4b9b8',
  });
}

function buildSamarCharge() {
  const stage = stages.samarCharge;
  const period = [244, 276];

  const johnston = addSailingShip(
    stage,
    'JOH',
    'fletcher',
    path([900, -900], [420, -420], [-60, -40], [-330, 220], [-300, 560], [120, 560], [420, 200], [560, -160]),
    period,
    american({
      name: '駆逐艦ジョンストン',
      labelHeight: 26,
      fate: '大破',
      fateAt: 260,
      pace: (progress) => (progress < 0.72 ? progress * 1.12 : 0.806 + (progress - 0.72) * 0.6),
      poses: poses([258.6, 0, 0, 0], [262, 4, 0.6, 0.2], [270, -6, 1.4, 0.4], [276, -9, 2, 0.6]),
    }),
  );
  const kumano = addSailingShip(
    stage,
    'KUM',
    'atago',
    straightPath(-1300, 820, -32, 520),
    period,
    japanese({
      name: '重巡 熊野',
      labelHeight: 46,
      fate: '艦首切断',
      fateAt: 258.4,
      pace: slowToStop(0.42, 0.1, 6),
      poses: poses([257, 0, 0, 0], [259, 1, 1.4, -1.4]),
    }),
  );
  addSailingShip(stage, 'SUZ', 'atago', straightPath(-1800, 1150, -32, 620), period, japanese({ name: '重巡 鈴谷' }));

  [
    [257, 84, 0],
    [257.3, 150, 1],
    [257.7, -130, 1],
    [258.2, 20, 1],
    [256.7, 240, 1],
  ].forEach(([time, offset, miss]) =>
    launchTorpedo(stage, positionOn(johnston, 251.4), kumano, offset, time, 5.2, {
      halfBeam: 10,
      miss,
      splashHeight: 125,
    }),
  );
  explode(stage, positionOn(kumano, 257.1, 86, 0, 8), 257.1, 2.4);

  burnShip(kumano, { t0: 257.2, t1: 276, at: [84, 0, 10], smoke: 1.4, fire: 1.6, count: 220 });

  const hoel = addSailingShip(
    stage,
    'HOE',
    'fletcher',
    path([1500, -300], [1150, 60], [880, 420], [1000, 820], [1280, 900]),
    period,
    american({
      name: '駆逐艦ホーエル',
      fate: '沈没',
      fateAt: 270,
      pace: slowToStop(0.6, 0.12, 5, 1.2),
      poses: poses([262, 0, 0, 0], [268, -9, 1.6, 0.4], [274, -24, 5, 2]),
    }),
  );
  const samuelRoberts = addSailingShip(
    stage,
    'SBR',
    'de',
    path([1800, -650], [1500, -250], [1240, 160], [1120, 520], [1300, 760]),
    period,
    american({ name: '護衛駆逐艦サミュエル・B・ロバーツ', labelHeight: 26 }),
  );
  const kongo = addSailingShip(
    stage,
    'KGB',
    'kongo',
    straightPath(300, 2100, -28, 620),
    period,
    japanese({ name: '戦艦 金剛' }),
  );
  const chikuma = addSailingShip(
    stage,
    'CKB',
    'tone',
    straightPath(900, 1700, -34, 600),
    period,
    japanese({ name: '重巡 筑摩' }),
  );
  addSailingShip(stage, 'HGB', 'myoko', straightPath(1500, 1950, -40, 560), period, japanese({ name: '重巡 羽黒' }));
  const yamato = addSailingShip(
    stage,
    'YMB',
    'yamato',
    path([-900, 2700], [-560, 2560], [-420, 2700], [-430, 3000], [-450, 3450]),
    period,
    japanese({ name: '戦艦 大和', labelHeight: 52 }),
  );
  addSailingShip(
    stage,
    'NGB',
    'nagato',
    path([-1500, 2900], [-1160, 2760], [-1000, 2900], [-1010, 3200], [-1030, 3650]),
    period,
    japanese({ name: '戦艦 長門' }),
  ); // 大和の両舷を並んで走る魚雷。大和は避けて北へ向かう
  for (const [starboard, t0, t1] of [
    [-62, 258.6, 272],
    [-96, 259, 272.8],
    [66, 258.4, 272.3],
    [104, 259.2, 273.2],
  ]) {
    const pose = poseAt(yamato, 266);
    const from = offsetFrom(pose, -900, starboard * 1.1);
    const to = offsetFrom(pose, 900, starboard);
    addTorpedoTrack(stage, from, to, t0, t1, 6, 14);
  }
  let i = 0;
  const underFire = [
    [johnston, 248.4, 257],
    [johnston, 257.4, 271.5],
    [hoel, 258, 271.5],
    [samuelRoberts, 258, 271.5],
  ];

  for (const [ship, t0, t1] of underFire)
    for (let t = t0; t < t1; t += 0.95 + (i % 3) * 0.12) {
      addShellSplash(
        stage,
        positionOn(ship, t, ((i * 53) % 220) - 110, (i % 2 ? 1 : -1) * (34 + ((i * 29) % 60))),
        t,
        DYES[i % 5],
        70 + (i % 3) * 18,
        0.95,
      );

      i++;
    }
  for (const [ship, time, forward] of [
    [johnston, 258.6, -10],
    [johnston, 260.2, 30],
    [johnston, 266, -30],
    [hoel, 261.8, 10],
    [hoel, 264, -26],
    [hoel, 267, 30],
    [samuelRoberts, 267.6, 0],
    [samuelRoberts, 269.4, -24],
  ])
    explode(stage, positionOn(ship, time, forward, 0, 8), time, 1.1);

  burnShip(johnston, { t0: 258.7, t1: 276, at: [-14, 0, 9], smoke: 0.9, fire: 1 });
  burnShip(hoel, { t0: 262, t1: 276, at: [6, 0, 9], smoke: 1.2, fire: 1.3 });
  burnShip(samuelRoberts, { t0: 267.8, t1: 276, at: [-6, 0, 8], smoke: 1, fire: 1.1 });

  for (let t = 248.5; t < 271; t += 1.35) {
    fireSalvo(stage, t < 257 ? kumano : kongo, positionOn(t < 258 ? johnston : hoel, t + 1.7, 0, 30), t, {
      shells: 6,
      flightTime: 1.7,
      apex: 120,
      flashSize: 110,
      strength: 0.5,
    });
    fireSalvo(stage, chikuma, positionOn(t < 260 ? johnston : samuelRoberts, t + 2, 0, -30), t + 0.5, {
      shells: 6,
      flightTime: 1.6,
      apex: 100,
      flashSize: 80,
      turrets: [60],
      strength: 0.35,
    });
    if (t < 268)
      fireSalvo(stage, johnston, positionOn(t < 258 ? kumano : chikuma, t + 1.5, 0, 0, 14), t + 0.3, {
        shells: 3,
        flightTime: 1.4,
        apex: 70,
        flashSize: 38,
        turrets: [36],
        gunHeight: 8,
        gunLength: 6,
        strength: 0.2,
      });
    if (t > 258 && t < 267.6)
      fireSalvo(stage, samuelRoberts, positionOn(chikuma, t + 1.4, 0, 0, 14), t + 0.7, {
        shells: 2,
        flightTime: 1.3,
        apex: 60,
        flashSize: 34,
        turrets: [30],
        gunHeight: 8,
        gunLength: 6,
        strength: 0.2,
      });
  }

  for (const s of [johnston, hoel, samuelRoberts])
    addSmoke(
      stage,
      Array.from({ length: 8 }, (_, j) => positionOn(s, 246 + j * 3.2, -44, 0, 7)),
      246,
      268.4,
      0.7,
      {
        pathTime: [246, 268.4],
        heat: 0,
        colA: '#aab2b3',
        colB: '#7d888b',
        count: 300,
        rise: 28,
        life: 11,
        sizeTo: 74,
        opacity: 0.55,
      },
    );

  for (let j = 0; j < 3; j++)
    addFlight(
      stage,
      j % 2 ? 'f6f' : 'tbfN',
      [
        pos(3000, -1800 + j * 500, 900),
        pos(1200, 300 + j * 400, 500),
        pos(-400, 1500 + j * 300, 320),
        pos(-2400, 2600, 900),
      ],
      250 + j * 6.5,
      266 + j * 6.5,
      { scale: 2.1, formation: vFormation(4, 46, 3) },
    );

  addClouds(stage, [0, 0, 1250], {
    area: [8000, 130, 7000],
    count: 130,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.8,
    colA: '#b4b9b8',
    colB: '#b4b9b8',
  });
}

function buildGambierBay() {
  const stage = stages.gambierBay;
  const period = [268, 298];

  const gambierBay = addSailingShip(
    stage,
    'GBC',
    'cve',
    straightPath(-160, 0, -120, 260),
    period,
    american({
      name: '護衛空母ガンビア・ベイ',
      labelHeight: 36,
      fate: '沈没',
      fateAt: 280.6,
      pace: slowToStop(0.24, 0.16, 6, 1.6),
      poses: poses([274, 0, 0, 0], [277, -6, 1.6, 0.4], [279.6, -20, 4, 1], [281.4, -78, 8, 2], [283.6, -150, 22, 8]),
    }),
    282,
  );
  [
    [-700, -760],
    [-1100, -500],
    [-900, -1100],
  ].forEach(([x, y], i) => addSailingShip(stage, null, 'cve', straightPath(x, y, -120, 520), period, american({})));
  const chikuma = addSailingShip(
    stage,
    'CKC',
    'tone',
    path([1300, 900], [1150, 560], [900, 200], [820, -200]),
    period,
    japanese({ name: '重巡 筑摩', fate: 'のち沈没', fateAt: 287 }),
  );
  const chokai = addSailingShip(
    stage,
    'CHC',
    'atago',
    path([1700, 1500], [1560, 1100], [1380, 700], [1420, 420], [1560, 330]),
    period,
    japanese({
      name: '重巡 鳥海',
      fate: '大破',
      fateAt: 286,
      pace: (progress) => (progress < 0.55 ? progress * 1.25 : 0.69 + (1 - Math.exp(-(progress - 0.55) * 6)) * 0.12),
      poses: poses([284.4, 0, 0, 0], [287, -7, 1.4, 0.8]),
    }),
  );
  addSailingShip(
    stage,
    'HGC',
    'myoko',
    path([600, 1500], [420, 1150], [160, 900], [-100, 700]),
    period,
    japanese({ name: '重巡 羽黒' }),
  );

  let i = 0;

  for (let t = 272.4; t < 279; t += 0.5) {
    addShellSplash(
      stage,
      positionOn(gambierBay, t, ((i * 47) % 240) - 120, (i % 2 ? 1 : -1) * (40 + ((i * 31) % 50))),
      t,
      DYES[i % 5],
      80 + (i % 3) * 16,
    );

    i++;
  }
  for (const [time, forward, starboard] of [
    [274, -30, 0],
    [275.2, 30, -6],
    [276.3, -6, 4],
    [277.4, 50, 0],
    [278.5, -50, 0],
  ])
    explode(stage, positionOn(gambierBay, time, forward, starboard, 12), time, 1.3);
  for (let t = 272.2; t < 280; t += 1.1) {
    fireSalvo(stage, chikuma, positionOn(gambierBay, t + 1.5, 0, 0, 8), t, {
      shells: 8,
      flightTime: 1.5,
      apex: 110,
      flashSize: 85,
      turrets: [62],
      strength: 0.4,
    });
    fireSalvo(stage, shipById.HGC, positionOn(gambierBay, t + 1.8, 0, 0, 8), t + 0.5, {
      shells: 6,
      flightTime: 1.6,
      apex: 120,
      flashSize: 80,
      turrets: [55],
      strength: 0.35,
    });
  }

  burnShip(gambierBay, { t0: 274.2, t1: 284, until: 281.8, at: [-30, 0, 17], smoke: 1.2, fire: 1.3, count: 220 });
  burnShip(gambierBay, { t0: 276.4, t1: 284, until: 281.6, at: [20, 0, 16], smoke: 1.6, fire: 1.6, count: 240 });
  addSmoke(stage, positionOn(gambierBay, 282, 0, 0, 4), 281, 300, 1.4, { heat: 0.5 });
  addOilSlick(stage, positionOn(gambierBay, 282), 220, 277, 900, 8);

  [
    [283.4, 40, -40, 1],
    [284.6, -50, 2],
    [285.6, 30, 4],
    [286.4, -10, 46, 1],
  ].forEach(([time, forward, starboard, miss], k) =>
    diveBomb(stage, 'tbf', positionOn(chokai, time, forward, starboard, miss ? 0 : 12), time, 200 + k * 24, {
      miss,
      lane: k - 1.5,
      strength: 1.5,
      altitude: 1500,
    }),
  );
  explode(stage, positionOn(chokai, 285, -60, 0, 10), 285, 2.6);

  burnShip(chokai, { t0: 284.8, t1: 298, at: [-56, 0, 12], smoke: 1.6, fire: 1.7, count: 240 });

  torpedoAttack(stage, 'tbf', chikuma, -90, poseAt(chikuma, 286.6).yaw / DEG + 80, 286.6, { halfBeam: 10 });

  const yamato = addSailingShip(
    stage,
    'YMC',
    'yamato',
    path([-1700, 2500], [-1250, 2150], [-900, 2150], [-760, 2450], [-780, 2950]),
    period,
    japanese({ name: '戦艦 大和', labelHeight: 52 }),
  );
  addSailingShip(
    stage,
    'NGC',
    'nagato',
    path([-2300, 2650], [-1850, 2320], [-1450, 2320], [-1300, 2620], [-1320, 3100]),
    period,
    japanese({ name: '戦艦 長門' }),
  );
  addSailingShip(
    stage,
    'HRC',
    'kongo',
    path([-700, 1500], [-350, 1350], [-80, 1500], [-100, 1850], [-160, 2350]),
    period,
    japanese({ name: '戦艦 榛名' }),
  );

  for (let k = 0; k < 4; k++)
    addFlight(
      stage,
      k % 2 ? 'tbfN' : 'f6f',
      [
        pos(-2600, -600 + k * 200, 1000),
        pos(-900, 900 + k * 160, 560),
        pos(-300, 1900 + k * 120, 420),
        pos(900, 3000, 900),
      ],
      284 + k * 2.2,
      298 + k * 2.2,
      { scale: 2.1, formation: vFormation(4, 46, 3) },
    );

  addAntiAirGuns(stage, [
    [yamato, 284, 294, 40],
    [shipById.HRC, 284, 294, 34],
    [chokai, 282, 287, 16],
  ]);
  addFlak(stage, [-600, 2100, 420], { t0: 283, t1: 294, count: 120, area: [1200, 220, 900] });

  addClouds(stage, [0, 0, 1300], {
    area: [9000, 130, 8000],
    count: 120,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.75,
    colA: '#b9bebd',
    colB: '#b9bebd',
  });
}
