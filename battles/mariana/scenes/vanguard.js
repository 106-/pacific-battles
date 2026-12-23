/* 前衛部隊の発艦。第一波64機は、3隻の軽空母から飛び立った */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, japanese, takeOff } from '../ships.js';

export function buildVanguard() {
  const stage = stages.vanguard;
  const period = [118, 134];
  const heading = 30;
  const addCarrier = (id, name, x, y) =>
    addSailingShip(stage, id, 'shoho', straightPath(x, y, heading, 230), period, japanese({ name, labelHeight: 36 }));

  const chitose = addCarrier('CHT', '千歳', 0, 0);
  const chiyoda = addCarrier('CHD', '千代田', -520, 760);
  const zuiho = addCarrier('ZHO', '瑞鳳', 700, -760);
  for (let i = 0; i < 7; i++) {
    const plane = takeOff(chitose, i % 3 === 2 ? 'zero52' : 'zeroB', 121.4 + i * 1.35, { drift: i % 2 ? 60 : -70 });
    if (i === 2) trackedFlights.firstRaider = plane;
    takeOff(chiyoda, 'zeroB', 121.9 + i * 1.4, { drift: i % 2 ? 70 : -60 });
    takeOff(zuiho, i % 2 ? 'jillT' : 'zeroB', 122.2 + i * 1.4, { drift: i % 2 ? 60 : -80 });
  }
  addFlight(
    stage,
    'zeroB',
    [pos(-2600, -400, 500), pos(-600, 500, 560), pos(1200, 1700, 640), pos(3400, 2900, 760)],
    120,
    134,
    { scale: 2, formation: vFormation(12, 38, 3) },
  );

  addEscorts(stage, period, heading, 230, [
    ['yamato', 1500, 500, '大和', 'YMV'],
    ['yamato', -1300, 1700, '武蔵', 'MSV'],
    ['kongo', 1500, -1600, '金剛'],
    ['atago', 900, 1100, '愛宕'],
    ['atago', -900, -400],
    ['jpdd', 480, 300],
    ['jpdd', -200, -620],
    ['jpdd', 1300, -500],
  ]);
  addClouds(stage, [1500, 4500, 1700], {
    area: [14000, 240, 10000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.65,
  });
}
