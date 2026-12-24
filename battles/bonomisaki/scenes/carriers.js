/* 米空母の発進と、待ち構える戦艦部隊、雲の上を行く攻撃隊 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { deckRows, parkPlanes, takeOff } from '../../../shared/show/carriers.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFormation, addSailingShip } from '../ships.js';

export function buildCarriers() {
  buildLaunch();
  buildBattleships();
  buildStrikeForce();
}

function buildLaunch() {
  const stage = stages.launch;
  const period = [120, 142];
  const heading = 35;
  const addCarrier = (id, model, name, x, y) =>
    addSailingShip(stage, id, model, straightPath(x, y, heading, 330), period, { name });
  const bunkerHill = addCarrier('BNK', 'essex', '旗艦 バンカーヒル', 0, 0);
  const essex = addCarrier('ESX', 'essex', '空母 エセックス', -620, 760);
  const bataan = addCarrier('BTN', 'cvl', '軽空母 バターン', 780, -620);

  for (let i = 0; i < 9; i++) {
    const plane = takeOff(bunkerHill, i < 5 ? 'f4u' : 'sb2c', 125.4 + i * 1.6, { drift: i % 2 ? 60 : -70 });
    if (i === 4) trackedFlights.departing = plane;
    takeOff(essex, i < 4 ? 'f6f' : 'tbf', 126 + i * 1.6, { drift: i % 2 ? 70 : -60 });
    takeOff(bataan, i < 4 ? 'f6f' : 'tbf', 126.4 + i * 1.6, { drift: i % 2 ? 60 : -60 });
  }
  parkPlanes(
    bunkerHill,
    'f4u',
    deckRows(5, -34),
    Array.from({ length: 5 }, (_, i) => 125.2 + i * 1.6),
  );
  parkPlanes(bunkerHill, 'sb2c', deckRows(8, -66), [133.2, 134.8, 136.4, 138]);
  parkPlanes(essex, 'tbf', deckRows(8, -60));
  parkPlanes(bataan, 'tbf', deckRows(5, -44));

  addFormation(stage, { origin: [0, 0], heading, distance: 330, period }, [
    [null, 'neworleans', 380, 560],
    [null, 'fletcher', 820, -120],
    [null, 'fletcher', -760, 420],
    [null, 'fletcher', 260, -640],
    [null, 'fletcher', 120, 1250],
  ]);
  addClouds(stage, [1500, 4600, 1500], {
    area: [15000, 240, 9000],
    count: 110,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.7,
  });
}

function buildBattleships() {
  const stage = stages.battleships;
  addFormation(stage, { origin: [0, 0], heading: 15, distance: 330, period: [130, 150] }, [
    ['TEN', 'tn44', 0, 0, '戦艦 テネシー'],
    ['WVA', 'wv44', -520, 30, '戦艦 ウェストバージニア'],
    [null, 'wv44', -1040, 0],
    [null, 'tn44', -1540, 40],
    [null, 'brooklyn', 300, -560],
    [null, 'neworleans', -260, -600],
    [null, 'fletcher', 620, 120],
    [null, 'fletcher', 420, 520],
    [null, 'fletcher', -520, 560],
  ]);
  addClouds(stage, [2000, 4600, 1500], {
    area: [15000, 240, 9000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.65,
  });
}

function buildStrikeForce() {
  const stage = stages.strikeForce;
  [
    ['f4u', 11, 0, 0, 1560],
    ['sb2c', 11, -330, 160, 1450],
    ['tbf', 13, -700, -120, 1380],
    ['f6f', 11, -180, -520, 1620],
    ['sb2c', 9, -900, 460, 1500],
  ].forEach(([type, count, x, y, height], i) => {
    const flight = addFlight(
      stage,
      type,
      [
        pos(x + 700, y - 2300, height),
        pos(x + 250, y - 900, height + 20),
        pos(x - 150, y + 500, height),
        pos(x - 650, y + 2300, height - 20),
      ],
      140,
      158,
      { scale: 2, formation: vFormation(count, 38, 3) },
    );
    if (i === 1) trackedFlights.strike = flight;
  });
  addClouds(stage, [0, 1500, 980], {
    area: [9000, 130, 9000],
    count: 260,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.72,
    colA: '#c4c8c6',
    colB: '#c4c8c6',
  });
}
