/* エンタープライズへの急降下爆撃と、続く雷撃 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, bombShip, shootDown, torpedoShip } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addDeckWound, addSkyClouds } from '../attack-parts.js';
import { addFleet, DECK_HEIGHTS, deckRows, ENTERPRISE_FORCE, parkPlanes } from '../ships.js';

export function buildEnterprise() {
  const stage = stages.enterprise;
  // 魚雷をかわす場面では、右へ左へと大きく曲がる
  const course = path([-420, -260], [-120, -200], [170, -120], [430, 40], [560, 250], [760, 380], [980, 330]);
  const { EN: enterprise, ...escorts } = addFleet(stage, '2', ENTERPRISE_FORCE, {
    course,
    heading: 15,
    period: [298, 345],
    options: { EN: { fate: '被弾', fateAt: 318 } },
  });
  const guns = Object.values(escorts);
  parkPlanes(enterprise, 'sbdN', deckRows(6, -56));

  buildDiveBombers(stage, enterprise);
  buildTorpedoBombers(stage, enterprise);

  addAntiAirGuns(stage, [
    [enterprise, 308, 323, 110],
    ...guns.map((ship) => [ship, 308.4, 322, 40]),
    [enterprise, 331, 342, 80],
    ...guns.map((ship) => [ship, 331, 342, 34]),
  ]);
  const { x, z } = positionOn(enterprise, 315);
  addFlak(stage, [x, -z, 950], { t0: 307, t1: 321, count: 420, area: [1700, 460, 1500] });
  const later = positionOn(enterprise, 336);
  addFlak(stage, [later.x, -later.z, 230], { t0: 329.8, t1: 341, count: 220, area: [1700, 130, 1500] });
  addSkyClouds(stage, [2000, 4800]);
}

function buildDiveBombers(stage, enterprise) {
  const above = positionOn(enterprise, 312);
  const at = (east, north, height) => pos(above.x + east, -above.z + north, height);
  trackedFlights.seki = addFlight(
    stage,
    'val',
    [at(-3400, 2700, 1900), at(-2100, 1700, 1880), at(-900, 700, 1840), at(600, -500, 1800)],
    300,
    313.6,
    { scale: 2.2, formation: vFormation(11, 46, 4) },
  );
  const dives = bombShip(
    stage,
    'val',
    enterprise,
    [
      [313.6, 40, 52, 1],
      [315.6, 96, 0],
      [317, 62, -3],
      [318.4, -34, 30, 1],
      [319.8, 150, -52, 1],
      [321.2, -150, 44, 1],
      [322.4, 40, -60, 1],
    ],
    { height: DECK_HEIGHTS.yorktown + 1, from: 110, strength: 1.6 },
  );
  trackedFlights.enterpriseBomber = dives[1];
  addDeckWound(enterprise, 97, [13, 10], 315.8, 21);
  addDeckWound(enterprise, 62, [12, 11], 317.2, 22);
  burnShip(enterprise, { t0: 315.6, t1: 345, until: 331, at: [96, 0, 15], smoke: 0.9, fire: 0.9 });
  burnShip(enterprise, { t0: 317, t1: 345, until: 338, at: [62, -3, 17], smoke: 1.3, fire: 1.1, count: 260 });

  [
    [312.6, -900, 700],
    [316.4, 700, 600],
    [320.4, -600, -700],
    [324, 900, -300],
  ].forEach(([time, east, north]) =>
    shootDown(
      stage,
      'val',
      [
        at(east - 1500, north + 900, 1400),
        at(east - 800, north + 460, 980),
        at(east - 300, north + 150, 440),
        at(east, north, 0),
      ],
      time - 7,
      time,
      { burnFrom: 0.35 },
    ),
  );
}

/** 魚雷はすべて外れる */
function buildTorpedoBombers(stage, enterprise) {
  const attacks = torpedoShip(
    stage,
    'kateT',
    enterprise,
    [
      [336.6, 215, -70],
      [337.4, 260, -84],
      [338.2, -205, -98],
      [337, -230, 82],
      [338, 230, 94],
      [339, -260, 108],
    ],
    { miss: true, distance: 700, run: 5.2 },
  );
  trackedFlights.enterpriseTorpedo = attacks[0];
  const target = positionOn(enterprise, 336);
  [
    [334.4, 900, -800],
    [336.6, -700, 900],
    [339.6, 1000, 700],
  ].forEach(([time, east, north]) =>
    shootDown(
      stage,
      'kateT',
      [2.4, 1.6, 1.15, 1].map((k, i) => pos(target.x + east * k, -target.z + north * k, [240, 110, 60, 0][i])),
      time - 6,
      time,
      { burnFrom: 0.55 },
    ),
  );
}
