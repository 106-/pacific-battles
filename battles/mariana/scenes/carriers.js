/* 米空母：戦闘機の全力発艦と、抜けてきた数機の攻撃 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  shootDown,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, american, takeOff } from '../ships.js';

export function buildCarriers() {
  const stage = stages.carriers;
  const period = [184, 238];
  const heading = 85;
  const distance = 760;
  const addCarrier = (id, model, name, x, y) =>
    addSailingShip(stage, id, model, straightPath(x, y, heading, distance), period, american({ name }));

  const bunkerHill = addCarrier('BNK', 'essex', '空母バンカーヒル', 0, 0);
  const wasp = addCarrier('WSP', 'essex', '空母ワスプ', 720, -380);
  const monterey = addCarrier('MTR', 'cvl', '軽空母モンテレー', -700, -300);
  const escorts = addEscorts(stage, period, heading, distance, [
    ['brooklyn', 380, 420, 'モービル'],
    ['brooklyn', -420, 480],
    ['fletcher', 1150, 300],
    ['fletcher', -1100, 350],
    ['fletcher', 200, -900],
    ['fletcher', -500, -1100],
    ['fletcher', 100, 1050],
  ]);

  for (let i = 0; i < 6; i++) {
    const plane = takeOff(bunkerHill, 'f6f', 185.4 + i * 1.15, { drift: i % 2 ? 60 : -70 });
    if (i === 2) trackedFlights.scramble = plane;
    takeOff(wasp, 'f6f', 185.9 + i * 1.2, { drift: i % 2 ? 70 : -60 });
    takeOff(monterey, 'f6f', 186.2 + i * 1.3, { drift: i % 2 ? 60 : -60 });
  }
  [0, 1].forEach((i) =>
    addFlight(
      stage,
      'f6f',
      [
        pos(2200, -900 + i * 700, 300),
        pos(700, 500 + i * 700, 700),
        pos(-1400, 1100 + i * 700, 1250),
        pos(-3800, 1400, 1900),
      ],
      184.6 + i,
      195 + i,
      { scale: 2, formation: vFormation(8, 42, 4) },
    ),
  );

  trackedFlights.lastJudy = diveBomb(stage, 'judy', positionOn(bunkerHill, 226.6, -20, 34, 0), 226.6, 230, {
    miss: true,
    splashHeight: 125,
  });
  diveBomb(stage, 'judy', positionOn(wasp, 229.4, 30, -40, 0), 229.4, 215, { miss: true, lane: 1, splashHeight: 120 });
  diveBomb(stage, 'judy', positionOn(bunkerHill, 231.2, 90, -46, 0), 231.2, 240, {
    miss: true,
    lane: -1,
    splashHeight: 110,
  });
  torpedoAttack(stage, 'jillT', monterey, 60, 200, 232.6, { miss: true });
  [
    [225, -1500, 500, 'jillN'],
    [228.2, -900, -900, 'judy'],
    [230.4, -300, 800, 'judy'],
    [233, 900, 700, 'jillN'],
  ].forEach(([time, x, y, type]) =>
    shootDown(
      stage,
      type,
      [pos(x - 2300, y - 100, 820), pos(x - 1200, y - 60, 560), pos(x - 420, y - 20, 270), pos(x, y + 400, 0)],
      time - 6.6,
      time,
      { burnFrom: 0.4 },
    ),
  );
  addFlak(stage, [0, 200, 760], { t0: 221.6, t1: 235, count: 330, area: [2400, 420, 1900] });
  addAntiAirGuns(stage, [
    [bunkerHill, 222, 234, 90],
    [wasp, 222.6, 234, 80],
    [monterey, 223, 234, 50],
    ...escorts.map((ship) => [ship, 222.4, 233, 24]),
  ]);
  addClouds(stage, [1000, 4200, 2100], {
    area: [15000, 260, 11000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.6,
  });
}
