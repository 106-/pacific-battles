/* ツラギ泊地 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, diveBomb, torpedoAttack } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, path, poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { japanese } from '../ships.js';

/** 泊地の艦。静かな水面なのでほとんど揺れない */
const anchored = (options) => japanese({ calm: true, ...options });
export function buildTulagi() {
  const stage = stages.tulagi;

  const destroyer = addShip(
    stage,
    'KIK',
    'jpdd',
    anchored({
      name: '駆逐艦 菊月',
      at: [-650, 1880],
      heading: 150,
      length: 118,
      labelHeight: 28,
      fate: '座礁・全損',
      fateAt: 47,
      path: path([-650, 1880], [-560, 1930], [-440, 1945]),
      pathTime: [41, 50],
      turn: 0,
      poses: poses([41.2, 0, 0, 0], [43.5, -9, 1.4, -1], [50, -13, 2.2, -1.4]),
    }),
  );
  const minelayer = addShip(
    stage,
    'OKI',
    'jpmine',
    anchored({ name: '敷設艦 沖島', at: [-1000, 2200], heading: 200, length: 124, labelHeight: 34 }),
  );
  const transport = addShip(
    stage,
    'KOE',
    'jpcargo',
    anchored({ name: '輸送船 高栄丸', at: [-150, 2350], heading: 215, length: 128, labelHeight: 34 }),
  );
  addShip(
    stage,
    'YUZ',
    'jpdd',
    anchored({ name: '駆逐艦 夕月', at: [-820, 2000], heading: 152, length: 118, labelHeight: 28 }),
  );
  const minesweeper = addShip(
    stage,
    'WA1',
    'jpmine',
    anchored({
      name: '特設掃海艇',
      at: [620, 1650],
      heading: 250,
      length: 50,
      labelHeight: 24,
      fate: '沈没',
      fateAt: 47,
      poses: poses([44.2, 0, 0, 0], [46, 16, 3, 3], [51, 38, 9, 7]),
    }),
  );

  minesweeper.body.scale.setScalar(0.5);

  const secondMinesweeper = addShip(
    stage,
    'WA2',
    'jpmine',
    anchored({
      at: [1050, 1240],
      heading: 270,
      length: 50,
      poses: poses([46.4, 0, 0, 0], [48, -20, 3, -3], [53, -44, 10, -7]),
    }),
  );

  secondMinesweeper.body.scale.setScalar(0.5);

  [
    [37.2, pos(-150 + 60, 2350 + 70, 0), 1],
    [38.4, positionOn(transport, 0, -20, 34), 1],
    [39.6, pos(-1010, 2290, 0), 1],
    [40.4, pos(-700, 1830, 0), 1],
    [41.4, positionOn(destroyer, 41.4, -20, 0, 8), 0],
    [42.6, positionOn(destroyer, 42.6, 46, 30), 1],
    [43.4, pos(-880, 2060, 0), 1],
    [44.2, positionOn(minesweeper, 0, 0, 0, 5), 0],
    [46.4, positionOn(secondMinesweeper, 0, 0, 0, 5), 0],
  ].forEach(([time, target, miss], i) =>
    diveBomb(stage, 'sbd', target, time, 205 + (i % 4) * 14, {
      miss,
      lane: (i % 3) - 1,
      strength: 0.8,
      altitude: 2300,
    }),
  );

  addFlight(
    stage,
    'sbd',
    [
      pos(-5200, -3800, 2500),
      pos(-3400, -1900, 2400),
      pos(-1900, 300, 2350),
      pos(200, 2600, 2300),
      pos(2600, 4200, 2300),
    ],
    28,
    44,
    { scale: 2.4, formation: vFormation(9, 46, 3) },
  );

  for (let i = 0; i < 4; i++)
    torpedoAttack(
      stage,
      'tbd',
      [minelayer, transport, minelayer, transport][i],
      [-10, 20, -30, -25][i],
      -62 + i * 7,
      48.4 + i * 0.8,
      { miss: i !== 3, lane: i - 1.5, halfBeam: 9, splashHeight: 80, distance: 560 },
    );

  burnShip(destroyer, { t0: 41.5, t1: 50, at: [-20, 0, 8], smoke: 0.95, fire: 1.1, wind: [-9, 0, -5] });
  addSmoke(stage, pos(620, 1650, 4), 44.3, 56, 0.6, { wind: [-9, 0, -5] });
  addSmoke(stage, pos(1050, 1240, 4), 46.5, 58, 0.6, { wind: [-9, 0, -5] });
  addOilSlick(stage, pos(620, 1650), 130, 45, 900, 12);

  addAntiAirGuns(stage, [
    [destroyer, 34, 41, 8],
    [minelayer, 34, 54, 14],
    [transport, 35, 54, 8],
  ]);
  addFlak(stage, [-500, 2100, 500], { t0: 35, t1: 54, count: 90, area: [1300, 220, 900] });

  addClouds(stage, [1500, 6000, 2200], {
    area: [16000, 260, 9000],
    count: 70,
    sizeFrom: 900,
    sizeTo: 2200,
    opacity: 0.55,
  });
}
