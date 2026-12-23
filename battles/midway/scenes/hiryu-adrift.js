/* 漂う飛龍 */
import { pos } from '../../../shared/math.js';
import { addFlight } from '../../../shared/show/aircraft.js';
import { addBlast, addClouds } from '../../../shared/show/attacks.js';
import { addShip, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addRipple } from '../../../shared/world/effects/water-surface.js';
import { japanese } from '../ships.js';

export function buildHiryuAdrift() {
  const stage = stages.hiryuAdrift;

  const hiryu = addShip(
    stage,
    'HID',
    'hiryuD',
    japanese({
      name: '飛龍',
      heading: 20,
      length: 227,
      labelHeight: 58,
      fate: '沈没',
      fateAt: 327,
      turn: 0,
      poses: poses([318, 3, 3, -0.8], [325, 5, 5, -1.8], [327, 8, 12, -6], [328.6, 14, 40, -16], [331, 20, 110, -34]),
    }),
  );

  addSmoke(stage, positionOn(hiryu, 0, 74, 0, 10), 290, 327.4, 1.2, { count: 230, life: 19, rise: 260, heat: 0.5 });
  addSmoke(stage, positionOn(hiryu, 0, -40, 0, 15), 290, 327.6, 0.7, {
    count: 170,
    life: 17,
    rise: 180,
    heat: 0.2,
    colA: '#5b5550',
    colB: '#3b3733',
  });
  addFire(stage, positionOn(hiryu, 0, 70, 0, 9), 290, 326.8, 0.8);
  addOilSlick(stage, positionOn(hiryu, 0), 420, 290, 900, 20);

  addFlight(
    stage,
    'kateN',
    [pos(2300, -900, 300), pos(900, -420, 170), pos(-100, -260, 150), pos(-1500, -700, 320)],
    319,
    330,
    { scale: 1.7 },
  );

  addRipple(stage, positionOn(hiryu, 0), 328.6, 320);
  addBlast(stage, positionOn(hiryu, 0), 328.4, 2, true);

  addClouds(stage, [1500, -1500, 1500], {
    area: [10000, 240, 9000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.8,
    colA: '#c39e92',
    colB: '#c39e92',
  });
}
