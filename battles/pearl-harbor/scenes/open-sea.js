/* 機動部隊の発進（隊形は模式） */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addShip, addWake } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';

/** [形, 名前, 東, 北, 飛行甲板の高さ] */
const CARRIERS = [
  ['akagi', '赤城', 0, 0, 21],
  ['kaga', '加賀', -760, -60, 21.4],
  ['soryu', '蒼龍', 120, -900, 18],
  ['hiryu', '飛龍', -620, -980, 18.4],
  ['shokaku', '翔鶴', -1500, -420, 19.4],
  ['shokaku', '瑞鶴', -2150, -900, 19.4],
];
const DESTROYERS = [
  [700, 260],
  [720, -1300],
  [-300, 600],
  [-2700, -300],
];

export function buildOpenSea() {
  const stage = stages.openSea;
  CARRIERS.forEach(([model, name, x, y], i) => {
    const carrier = addShip(stage, 'cv' + i, model, { name, at: [x, y], side: 'jp', length: 250, labelHeight: 34 });
    addWake(carrier, 250, 31);
  });
  for (const at of DESTROYERS) addWake(addShip(stage, null, 'jpdd', { at }), 118, 11);

  CARRIERS.forEach((carrier, i) => {
    const isFlagship = i === 0;
    const count = isFlagship ? 8 : 4;
    const interval = isFlagship ? 3.1 : 6;
    for (let k = 0; k < count; k++) takeOff(stage, carrier, -7 + i * 0.7 + k * interval);
  });

  trackedFlights.carrierPass = addFlight(
    stage,
    'kateT',
    [pos(-120, -30, 140), pos(300, -20, 170), pos(900, 60, 215), pos(1700, 300, 300)],
    16.5,
    24.5,
    { scale: 1.2, formation: vFormation(3, 26, 2) },
  );
  const formations = Array.from({ length: 9 }, (_, i) => addFormation(stage, i));
  trackedFlights.secondFormation = formations[1];
}

/** 飛行甲板から1機が発艦する。時刻が進むほど、零戦、艦爆、艦攻の順に出る */
function takeOff(stage, [, , x, y, deck], t0) {
  const type = ['zero', 'zero', 'val', 'kateT'][Math.floor(Math.max(0, t0) / 4.5) % 4];
  const course = [
    pos(x - 45, y, deck + 1.9),
    pos(x + 30, y, deck + 1.9),
    pos(x + 118, y, deck + 2.6),
    pos(x + 230, y, deck + 12),
    pos(x + 520, y + 30, 70),
    pos(x + 1100, y + 260, 190),
    pos(x + 1500, y + 900, 330),
  ];
  addFlight(stage, type, course, t0, t0 + 11, { scale: 1.05, ease: 1.75 });
}

/** 上空を南へ向かう5機編隊 */
function addFormation(stage, row) {
  const lift = (row % 3) * 70;
  const course = [
    pos(-2600 - row * 70, -1500 + row * 330 - (row % 2) * 150, 560 + lift),
    pos(-row * 70, -900 + row * 230, 640 + lift),
    pos(3400 - row * 70, -500 + row * 200, 760 + lift),
  ];
  const type = ['kateT', 'kateB', 'val', 'kateT', 'zero'][row % 5];
  return addFlight(stage, type, course, 21, 38, { scale: 1.7, formation: vFormation(5, 34, 3) });
}
