/* 夕方の米空母。帰りが夜になると知りながら攻撃隊を送り出す */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, american, takeOff } from '../ships.js';

export function buildPursuit() {
  const stage = stages.pursuit;
  const period = [326, 344];
  const heading = 20;
  const distance = 260;
  const addCarrier = (id, model, name, x, y) =>
    addSailingShip(stage, id, model, straightPath(x, y, heading, distance), period, american({ name }));

  const hornet = addCarrier('HOR', 'essex', '空母ホーネット', 0, 0);
  const yorktown = addCarrier('YTN', 'essex', '空母ヨークタウン', -560, 820);
  const belleauWood = addCarrier('BLW', 'cvl', '軽空母ベロー・ウッド', 820, -640);
  for (let i = 0; i < 7; i++) {
    const plane = takeOff(hornet, i < 2 ? 'f6f' : 'sb2c', 328.6 + i * 1.5, { drift: i % 2 ? 60 : -70 });
    if (i === 3) trackedFlights.departing = plane;
    takeOff(yorktown, i < 2 ? 'f6f' : 'sb2c', 329.1 + i * 1.5, { drift: i % 2 ? 70 : -60 });
    takeOff(belleauWood, i < 3 ? 'f6f' : 'tbf', 329.3 + i * 1.6, { drift: i % 2 ? 60 : -60 });
  }

  // 西へ向かう編隊
  [
    ['f6f', 12, 0],
    ['sb2c', 12, 1],
    ['sb2c', 12, 2],
    ['tbf', 9, 3],
    ['f6f', 12, 4],
  ].forEach(([type, count, i]) => {
    const flight = addFlight(
      stage,
      type,
      [
        pos(3300 - i * 240, -1100 + i * 420, 420 + i * 60),
        pos(900 - i * 200, -300 + i * 420, 620 + i * 60),
        pos(-1900 - i * 160, 200 + i * 420, 860 + i * 60),
        pos(-5200, 500 + i * 420, 1200 + i * 60),
      ],
      327 + i * 0.8,
      346 + i * 0.8,
      { scale: 2, formation: vFormation(count, 40, 3) },
    );
    if (i === 1) trackedFlights.westbound = flight;
  });
  addEscorts(stage, period, heading, distance, [
    ['brooklyn', 300, 620],
    ['neworleans', -300, -700],
    ['fletcher', 1000, 300],
    ['fletcher', -1100, 200],
    ['fletcher', 200, -1200],
    ['fletcher', 300, 1400],
  ]);
  addClouds(stage, [-2500, 3800, 1700], {
    area: [16000, 260, 11000],
    count: 110,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.7,
    colA: '#dcc3a8',
    colB: '#dcc3a8',
  });
}
