/* 13日の昼から14日。比叡の最期、ジュノー、衣笠、輸送船団 */
import { DEG, pos } from '../../../shared/math.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  explode,
  launchTorpedo,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addFormation, addPeriscope, addSailingShip, frame } from '../ships.js';

export function buildDaylight() {
  buildHieiLastDay();
  buildJuneau();
  buildKinugasa();
  buildConvoy();
}

/** サボ島の北で円を描く比叡 */
function buildHieiLastDay() {
  const stage = stages.hieiDay;
  const [x, y] = [-12600, 16400];
  const circle = Array.from({ length: 10 }, (_, i) => {
    const angle = (150 - i * 14) * DEG;
    return [x + Math.cos(angle) * 330, y + Math.sin(angle) * 330];
  });
  const hiei = addSailingShip(stage, 'HIE', 'kongo', circle, [229, 262], {
    name: '戦艦 比叡',
    fate: '沈没',
    fateAt: 258.6,
    pace: slowToStop(0.6, 0.08, 6),
    poses: poses([232, 1, 0.4, 0.2], [249, 4, 1.4, 0.6], [254.6, 7, 2.6, 1.2], [257, 14, 6, 5], [260.4, 26, 22, 14]),
  });
  addFormation(stage, { origin: [x - 260, y + 760], heading: 20, distance: 300, period: [229, 262] }, [
    ['YKE', 'jpdd', 0, 0, '駆逐艦 雪風'],
    ['TZE', 'jpdd', -900, 420, '駆逐艦 照月'],
    ['SGE', 'jpdd', 880, 120, '駆逐艦 時雨'],
    ['SRE', 'jpdd', 700, 1150],
  ]);

  burnShip(hiei, { t0: 229, t1: 262, at: [22, 0, 24], smoke: 1.3, fire: 0.7 });
  burnShip(hiei, { t0: 229, t1: 262, at: [-100, 0, 8], smoke: 0.9, fire: 0.5 });
  burnShip(hiei, { t0: 244.6, t1: 262, at: [-20, 0, 16], smoke: 1.5, fire: 1 });
  addAntiAirGuns(stage, [[hiei, 239.6, 250, 34]]);
  addFlak(stage, [x, y, 620], { t0: 240, t1: 250, count: 80, area: [1500, 260, 1500] });

  trackedFlights.avenger = torpedoAttack(stage, 'tbf42', hiei, 30, 200, 248.6, { splashHeight: 130 });
  torpedoAttack(stage, 'tbf42', hiei, -60, 215, 249.7, { lane: 1, splashHeight: 125 });
  torpedoAttack(stage, 'tbf42', hiei, 110, 190, 249.2, { lane: -1, miss: true });
  diveBomb(stage, 'sbd', positionOn(hiei, 243.4, -14, 2, 18), 243.4, 330, { strength: 1.4 });
  diveBomb(stage, 'sbd', positionOn(hiei, 246, 60, 40, 0), 246, 345, { miss: true, lane: 1 });
  diveBomb(stage, 'sbd', positionOn(hiei, 247.2, 20, 0, 20), 247.2, 320, { lane: -1, strength: 1.2 });
  addFlight(
    stage,
    'f4f',
    [
      pos(x - 2600, y - 3400, 1300),
      pos(x - 700, y - 900, 900),
      pos(x + 900, y + 700, 800),
      pos(x + 3200, y + 2600, 1300),
    ],
    239,
    250,
    { scale: 2, formation: vFormation(4, 60, 4) },
  );
  fireGlows.push({
    stage,
    t0: 250.2,
    t1: 260.4,
    positionAt: (time) => positionOn(hiei, time, 20, 0, 50),
    intensity: 5200,
  });
  addOilSlick(stage, positionOn(hiei, 256), 330, 240, 900, 18);
  addClouds(stage, [x, y - 14000, 1900], { area: [26000, 240, 7000], count: 90, sizeFrom: 900, sizeTo: 2400 });
}

/** 魚雷1本で弾薬庫が爆発し、煙だけを残して消えるジュノー */
function buildJuneau() {
  const stage = stages.juneau;
  const HIT_AT = 266.2;
  const sailing = { origin: [0, 0], heading: 145, distance: 230, period: [259, 276] };
  const [juneau, sanFrancisco] = addFormation(stage, sailing, [
    [
      'JUN',
      'atlanta',
      0,
      0,
      '軽巡 ジュノー',
      {
        fate: '沈没',
        fateAt: 268,
        pace: slowToStop(0.43, 0.04, 8),
        poses: poses([HIT_AT, 0, 0, 0], [267, -8, 4, -6], [268.4, -20, 24, -16], [270, -30, 60, -24]),
        wakeStrength: (time) => (time < HIT_AT + 0.4 ? 1 : 0),
      },
    ],
    ['SFH', 'neworleans', 260, 620, '重巡 サンフランシスコ'],
    ['HEH', 'brooklyn', -620, 380, '軽巡 ヘレナ'],
    ['FLH', 'fletcher', 1100, -160, '駆逐艦 フレッチャー'],
    ['STH', 'ddus', 980, 900, '駆逐艦 ステレット'],
  ]);
  burnShip(sanFrancisco, { t0: 259, t1: 276, at: [20, 0, 20], smoke: 0.3, fire: 0 });

  const submarine = positionOn(juneau, HIT_AT, -260, -1300);
  addPeriscope(stage, submarine, 259, 264);
  launchTorpedo(stage, submarine, juneau, 10, HIT_AT, 5.4, { halfBeam: 8, splashHeight: 170 });
  launchTorpedo(stage, submarine, sanFrancisco, 170, HIT_AT + 1.2, 6.6, { miss: true, past: 900 });

  const center = positionOn(juneau, HIT_AT, 0, 0, 8);
  explode(stage, center, HIT_AT + 0.1, 4.6);
  for (const [delay, rise, spread, sizeTo, count] of [
    [0.1, 330, 90, 190, 300],
    [0.5, 210, 130, 170, 260],
  ])
    addParticles(stage, center, {
      motion: MOTION.burst,
      t0: HIT_AT + delay,
      t1: HIT_AT + delay,
      duration: 0.5,
      life: 5.5,
      rise,
      spread,
      sizeFrom: 34,
      sizeTo,
      count,
      heat: 2.6,
      glow: 3,
      opacity: 0.92,
      colA: '#4a4540',
      colB: '#26211d',
    });
  addSmoke(stage, center, HIT_AT + 0.3, HIT_AT + 9, 2, {
    count: 380,
    life: 9,
    rise: 620,
    sizeFrom: 60,
    sizeTo: 230,
    spread: 70,
    heat: 0.7,
    wind: [-10, 0, 6],
  });
  addOilSlick(stage, center, 300, HIT_AT + 0.6, 900, 7);
  addClouds(stage, [0, 9000, 1700], { area: [24000, 240, 8000], count: 90, sizeFrom: 900, sizeTo: 2300 });
}

function buildKinugasa() {
  const stage = stages.kinugasa;
  const sailing = { origin: [0, 0], heading: 150, distance: 170, period: [286, 295] };
  const [kinugasa] = addFormation(stage, sailing, [
    [
      'KNG',
      'aoba',
      0,
      0,
      '重巡 衣笠',
      {
        fate: '沈没',
        fateAt: 293,
        pace: slowToStop(0.5, 0.12, 6),
        poses: poses([289.4, 0, 0, 0], [291, 9, 1.4, -1], [293.2, 34, 6, -4], [295, 62, 14, -7]),
      },
    ],
    ['CKG', 'atago', 900, 460, '重巡 鳥海'],
    ['ISG', 'nagara', -780, -520, '軽巡 五十鈴'],
    ['ASG', 'jpdd', 260, -620],
  ]);
  trackedFlights.dauntless = diveBomb(stage, 'sbd', positionOn(kinugasa, 289.4, 42, 3, 12), 289.4, 40, {
    strength: 1.5,
  });
  diveBomb(stage, 'sbd', positionOn(kinugasa, 290.5, -8, 2, 13), 290.5, 55, { lane: 1, strength: 1.4 });
  diveBomb(stage, 'sbd', positionOn(kinugasa, 291.5, -50, 34, 0), 291.5, 30, { lane: -1, miss: true });
  addAntiAirGuns(stage, [[kinugasa, 286.5, 291, 24]]);
  addFlak(stage, [-60, 40, 700], { t0: 286.4, t1: 293, count: 50, area: [1300, 260, 1300] });
  burnShip(kinugasa, { t0: 289.5, t1: 295, at: [40, 0, 11], smoke: 1.3, fire: 1.4, heat: 0.8 });
  burnShip(kinugasa, { t0: 290.6, t1: 295, at: [-10, 0, 12], smoke: 1.4, fire: 1.3, heat: 0.8 });
  addClouds(stage, [0, -8000, 1500], { area: [20000, 240, 7000], count: 70, sizeFrom: 800, sizeTo: 2200 });
}

/** 2列で進む輸送船11隻。[id, 名前, 沈む時刻（なければ生き残る）] */
const TRANSPORTS = [
  ['TR0', '宏川丸'],
  ['TR1', 'かんべら丸', 298.2],
  ['TR2', '長良丸', 299.6],
  ['TR3', '山月丸'],
  ['TR4', '佐渡丸'],
  ['TR5', '鬼怒川丸'],
  ['TR6', 'ぶりすべん丸', 296.9],
  ['TR7', '信濃川丸', 301.8],
  ['TR8', 'ありぞな丸', 303],
  ['TR9', '山浦丸'],
  ['TRA', '那古丸', 304.2],
];

function buildConvoy() {
  const stage = stages.convoy;
  const heading = -40;
  const at = frame([0, 0], heading);
  const period = [292, 308];
  const transports = TRANSPORTS.map(([id, name, hitAt], i) => {
    const forward = 1300 - Math.floor(i / 2) * 560 - (i % 2) * 90;
    const course = straightPath(...at(forward, i % 2 ? 330 : -330), heading, 190);
    const lean = i % 3 ? 9 : -8;
    const ship = addSailingShip(stage, id, 'jpcargo', course, period, {
      name,
      labelHeight: 40,
      ...(hitAt && {
        fate: '沈没',
        fateAt: hitAt + 1,
        pace: slowToStop((hitAt - period[0]) / 16, 0.1, 6),
        poses: poses(
          [hitAt, 0, 0, 0],
          [hitAt + 4, lean, 3, i % 2 ? -4 : 4],
          [hitAt + 9, lean * 2.4, 8, i % 2 ? -9 : 9],
        ),
      }),
    });
    if (hitAt) sinkTransport(stage, ship, hitAt, i);
    return ship;
  });
  addFormation(stage, { origin: [0, 0], heading, distance: 240, period }, [
    ['HYC', 'jpdd', 2000, 0, '駆逐艦 早潮'],
    ['OYC', 'jpdd', 1300, -950],
    ['KGC', 'jpdd', 200, -1050],
    ['SZC', 'jpdd', -1100, -950],
    ['UMC', 'jpdd', 1300, 950],
    ['KWC', 'jpdd', 100, 1080],
    ['NGC', 'jpdd', -1200, 950],
  ]);

  const [survivor, , , , sado] = transports;
  diveBomb(stage, 'sbd', positionOn(survivor, 295.6, 20, -52, 0), 295.6, 20, { miss: true });
  diveBomb(stage, 'sbd', positionOn(sado, 300.6, -16, 0, 14), 300.6, 70, { strength: 1.2 });
  burnShip(sado, { t0: 300.6, t1: 308, at: [-16, 0, 12], smoke: 0.8, fire: 0.8 });
  addAntiAirGuns(
    stage,
    transports.map((ship, i) => [ship, 293 + (i % 4) * 0.5, 306, i % 2 ? 7 : 5]),
  );
  addFlak(stage, [0, 0, 760], { t0: 292, t1: 306, count: 130, area: [3200, 300, 3000] });
  trackedFlights.fortresses = addFlight(
    stage,
    'b17',
    [pos(3800, -4600, 2500), pos(1700, -1900, 2500), pos(-400, 700, 2500), pos(-2800, 3600, 2500)],
    292,
    309,
    { scale: 1.8, formation: vFormation(5, 90, 6) },
  );
  addClouds(stage, [0, 5000, 1700], { area: [24000, 240, 14000], count: 90, sizeFrom: 900, sizeTo: 2300 });
}

function sinkTransport(stage, ship, hitAt, i) {
  const from = 20 + ((i * 53) % 120);
  const bomb = diveBomb(stage, 'sbd', positionOn(ship, hitAt, 22, 0, 12), hitAt, from, { strength: 1.5 });
  if (i === 1) trackedFlights.convoyBomber = bomb;
  diveBomb(stage, 'sbd', positionOn(ship, hitAt + 0.9, -34, 0, 12), hitAt + 0.9, from + 14, { lane: 1, strength: 1.3 });
  if (i % 2 === 0) torpedoAttack(stage, 'tbf42', ship, -20, from + 60, hitAt + 0.4, { halfBeam: 10 });
  burnShip(ship, { t0: hitAt, t1: 308, at: [22, 0, 10], smoke: 1.5, fire: 1.5, heat: 0.8 });
  burnShip(ship, { t0: hitAt + 0.9, t1: 308, at: [-34, 0, 10], smoke: 1.3, fire: 1.3, heat: 0.8 });
}
