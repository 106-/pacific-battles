/* 隊列の崩れた撃ち合い。比叡に体当たり寸前まで迫るラフィーと、艦橋を撃ち抜かれるサンフランシスコ */
import { explode } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { nearestProgress, path, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { pos } from '../../../shared/math.js';
import { addStarShell, bombard, every, strafe, trackWithSearchlight } from '../gunfire.js';
import { addSailingShip, frame } from '../ships.js';

const PERIOD = [142, 189];
/** ラフィーが比叡の艦首をかすめる時刻 */
const NEAR_MISS_AT = 162.4;
/** すれ違うカットが終わる時刻 */
const PASSED_AT = 167.8;
/** ラフィーが航路を走りきる秒数 */
const LAFFEY_TRAVEL_TIME = 38;

export function buildMelee() {
  const stage = stages.melee;
  const at = frame([-4200, 3200], 0);
  const sail = (id, model, name, points, options) =>
    addSailingShip(stage, id, model, path(...points.map(([x, y]) => at(x, -y))), PERIOD, { name, ...options });

  const hiei = addSailingShip(stage, 'HIC', 'kongo', straightPath(...at(-180, -220), -48, 460), PERIOD, {
    name: '戦艦 比叡',
    pace: slowToStop(0.8, 0.12, 5),
  });
  const kirishima = sail('KRC', 'kongo', '戦艦 霧島', [
    [-760, 860],
    [-520, 640],
    [-300, 520],
  ]);
  const laffey = buildLaffey(stage, hiei);
  const sanFrancisco = sail('SFD', 'neworleans', '重巡 サンフランシスコ', [
    [980, -900],
    [900, -620],
    [760, -380],
    [600, -180],
  ]);
  const others = [
    sail('STD', 'ddus', '駆逐艦 ステレット', [
      [-900, -300],
      [-700, -160],
      [-420, 0],
      [-260, 120],
    ]),
    sail('OBD', 'fletcher', '駆逐艦 オバノン', [
      [-500, -760],
      [-460, -520],
      [-520, -260],
      [-600, -20],
    ]),
    sail(
      'CUD',
      'ddus2',
      '駆逐艦 カッシング',
      [
        [-60, 640],
        [40, 760],
        [100, 900],
      ],
      { pace: slowToStop(0.5, 0.1, 6) },
    ),
    sail('NGD', 'nagara', '軽巡 長良', [
      [420, 860],
      [660, 560],
      [980, 340],
    ]),
    sail('IKD', 'jpdd', '駆逐艦 雷', [
      [-1160, 420],
      [-900, 160],
      [-760, -160],
    ]),
    sail('IND', 'jpdd', '駆逐艦 電', [
      [-1360, 640],
      [-1120, 360],
      [-980, 40],
    ]),
    sail('YKD', 'jpdd', '駆逐艦 雪風', [
      [1160, 820],
      [900, 620],
      [560, 500],
    ]),
    sail('POD', 'neworleans', '重巡 ポートランド', [
      [1240, -1200],
      [1140, -880],
      [1000, -620],
    ]),
    sail('HED', 'brooklyn', '軽巡 ヘレナ', [
      [1420, -1580],
      [1330, -1220],
      [1200, -900],
    ]),
  ];
  const [sterett, obannon, cushing, nagara, ikazuchi, inazuma, yukikaze, portland, helena] = others;

  // 敵味方が入り混じった撃ち合い
  for (const [attacker, target, from, interval, count, options] of [
    [sterett, hiei, 144.6, 1.5, 24, { hits: 3 }],
    [obannon, hiei, 145, 1.35, 22, { hits: 4 }],
    [obannon, ikazuchi, 146, 2.6, 8, { hits: 3 }],
    [ikazuchi, sterett, 145.4, 1.7, 14, { hits: 4 }],
    [inazuma, obannon, 144.4, 1.9, 12, { hits: 4 }],
    [nagara, cushing, 144.8, 1.6, 12, { hits: 2, guns: 'cruiser' }],
    [cushing, hiei, 145.2, 1.8, 6, { hits: 3 }],
    [yukikaze, cushing, 145.6, 2, 9, { hits: 3 }],
    [portland, nagara, 146.4, 2.2, 14, { hits: 4, guns: 'cruiser', splash: 80 }],
    [helena, yukikaze, 147, 1.5, 20, { hits: 5, guns: 'cruiser', splash: 70 }],
    [hiei, cushing, 146.4, 3.1, 4, { hits: 2, guns: 'battleship', splash: 120, blast: 1 }],
    [kirishima, portland, 147.4, 4.2, 6, { hits: 0, guns: 'battleship', splash: 130 }],
  ])
    bombard(attacker, target, every(from, interval, count), options);

  trackWithSearchlight(hiei, cushing, 143.9, 152.6, { width: 54, glow: 4200 });
  trackWithSearchlight(nagara, sterett, 146.8, 151, { mount: [10, 0, 26], width: 46, glow: 0 });
  addStarShell(stage, pos(...at(200, -500), 420), 145.6, 158, { glow: 1800 });
  addStarShell(stage, pos(...at(-700, 400), 380), 151, 164, { glow: 1500 });

  burnShip(cushing, { t0: 146.4, t1: 189, at: [10, 0, 9], smoke: 1, fire: 1.3, heat: 1 });
  buildHieiFires(stage, hiei, laffey);
  buildSanFranciscoDuel(stage, sanFrancisco, hiei, kirishima);
}

/** 比叡の進路を横切り、艦首のすぐ前を抜けて左舷側へ出る */
function buildLaffey(stage, hiei) {
  const across = (seconds, forward, starboard) => {
    const point = positionOn(hiei, NEAR_MISS_AT + seconds, forward, starboard);
    return [point.x, -point.z];
  };
  const crossing = across(0, 160, 0);
  const course = path(
    across(-16, 330, 430),
    across(-8, 235, 220),
    crossing,
    across(6, 100, -125),
    across(16, -60, -250),
  );
  // 艦首の前に着く時刻を合わせる。遅れると、進んでくる比叡の船体に重なる
  const start = NEAR_MISS_AT - nearestProgress(course, crossing) * LAFFEY_TRAVEL_TIME;
  const laffey = addSailingShip(stage, 'LAD', 'ddus2', course, [start, start + LAFFEY_TRAVEL_TIME], {
    name: '駆逐艦 ラフィー',
  });
  // 比叡が航跡の上へ進むと、ラフィーが船体を突き抜けた跡に見えるので、すれ違うカットのあとは消す
  onStageFrame(stage, (time) => (laffey.trail.visible = time < PASSED_AT));
  return laffey;
}

function buildHieiFires(stage, hiei, laffey) {
  const bridge = (time) => positionOn(hiei, time, 24, 0, 27);
  for (const mount of [34, 6, -30])
    strafe(stage, (time) => positionOn(laffey, time, mount, 0, 11), bridge, 158.6, 170.4, {
      interval: 0.07,
      spread: 13,
      color: [4.4, 2.2, 0.7],
    });
  // 比叡の副砲と機銃の撃ち返し
  strafe(
    stage,
    (time) => positionOn(hiei, time, 10, 14, 14),
    (time) => positionOn(laffey, time, 0, 0, 8),
    160,
    171,
    {
      interval: 0.08,
      spread: 22,
      color: [1.3, 3.6, 1.5],
    },
  );
  bombard(laffey, hiei, every(158.4, 0.95, 12), { hits: 1, at: [12, 34], flightTime: 0.35, apex: 6, blast: 0.45 });
  explode(stage, positionOn(hiei, 164.4, 24, 0, 28), 164.4, 1.3);
  explode(stage, positionOn(hiei, 169.4, 18, 0, 24), 169.4, 1.1);

  burnShip(hiei, { t0: 161, t1: 189, at: [24, 0, 27], smoke: 1.1, fire: 1.5, count: 240, heat: 1.1 });
  burnShip(hiei, { t0: 164.6, t1: 189, at: [10, 0, 20], smoke: 0.9, fire: 1.3, heat: 1 });
  burnShip(hiei, { t0: 172, t1: 189, at: [-36, 0, 14], smoke: 0.8, fire: 1.1, heat: 1 });
  fireGlows.push({
    stage,
    t0: 161.4,
    t1: 189,
    positionAt: (time) => positionOn(hiei, time, 30, 0, 54),
    intensity: 1.1e4,
  });
}

/** 比叡と霧島の弾がサンフランシスコの艦橋に当たり、撃ち返しが比叡の舵を壊す */
function buildSanFranciscoDuel(stage, sanFrancisco, hiei, kirishima) {
  bombard(hiei, sanFrancisco, [176.4, 178.2, 180.6], { guns: 'battleship', hits: 1, at: [20, 30], blast: 1.5 });
  bombard(kirishima, sanFrancisco, [177.6, 180, 182.4], { guns: 'battleship', hits: 1, at: [-20, 26], blast: 1.4 });
  bombard(sanFrancisco, hiei, every(175.8, 1.55, 6), { guns: 'cruiser', hits: 1, at: [-104, -60], blast: 1 });
  explode(stage, positionOn(hiei, 184.3, -104, 0, 8), 184.3, 1.8);
  burnShip(sanFrancisco, { t0: 178.6, t1: 189, at: [26, 0, 22], smoke: 1, fire: 1.4, heat: 1 });
  burnShip(sanFrancisco, { t0: 180.9, t1: 189, at: [-16, 0, 14], smoke: 0.8, fire: 1, heat: 1 });
  burnShip(hiei, { t0: 184.4, t1: 189, at: [-100, 0, 9], smoke: 0.8, fire: 1, heat: 1 });
}
