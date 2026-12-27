/* 翔鶴の被弾 */
import { mix, pos } from '../../../shared/math.js';
import { addFlight, planePose, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, bombShip, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addDeckWound, addSkyClouds, shootFromFormation } from '../attack-parts.js';
import { addFighterGuns } from '../gunfire.js';
import { addFleet, DECK_HEIGHTS, MAIN_BODY } from '../ships.js';

const HITS = [255.6, 256.5, 257.5];

export function buildShokaku() {
  const stage = stages.shokaku;
  const { SK: shokaku, ...escorts } = addFleet(stage, '4', MAIN_BODY, {
    at: [-300, -300],
    heading: 45,
    distance: 760,
    period: [234, 279],
    without: ['ZK', 'ZH'],
    options: {
      SK: { fate: '後部大破', fateAt: 259, poses: poses([255.6, 0, 0, 0], [262, 1.2, 0.5, 0.4]) },
    },
  });

  buildInterception(stage);
  const dives = bombShip(
    stage,
    'sbd',
    shokaku,
    [
      [254.6, 40, 54, 1],
      [HITS[0], -52, 2],
      [HITS[1], -84, -3],
      [HITS[2], -28, 4],
      [258.6, -150, -44, 1],
      [259.6, 90, -58, 1],
    ],
    { height: DECK_HEIGHTS.shokaku + 1, from: 60, strength: 1.8, splashHeight: 125 },
  );
  trackedFlights.shokakuBomber = dives[1];
  addDeckWound(shokaku, -54, [30, 20], HITS[0] + 0.2, 4);
  addDeckWound(shokaku, -86, [28, 18], HITS[1] + 0.2, 9);
  addDeckWound(shokaku, -26, [20, 16], HITS[2] + 0.2, 12);
  burnShip(shokaku, { t0: HITS[0], t1: 279, at: [-54, 2, 20], smoke: 1.9, fire: 2, count: 320 });
  burnShip(shokaku, { t0: HITS[1], t1: 279, at: [-86, -2, 19], smoke: 1.5, fire: 1.6, count: 260 });
  burnShip(shokaku, { t0: HITS[2], t1: 279, at: [-26, 3, 20], smoke: 1.1, fire: 1.3 });
  explode(stage, positionOn(shokaku, 260.6, -66, 0, 22), 260.6, 1.6);

  addAntiAirGuns(stage, [[shokaku, 250.6, 261, 90], ...Object.values(escorts).map((ship) => [ship, 251, 261, 24])]);
  addFlak(stage, [200, 100, 900], { t0: 250, t1: 260, count: 240, area: [1500, 420, 1400] });
  addSkyClouds(stage, [1500, 4800]);
}

/** 高空の迎撃。ドーントレスの編隊に、上から零戦が降ってくる */
function buildInterception(stage) {
  const height = 2300;
  const slots = vFormation(13, 50, 4);
  const losses = [
    [245.4, 4, [900, -1100, 500]],
    [247.6, 7, [1000, -1100, -400]],
  ];
  const course = [0, 0.33, 0.67, 1].map((t) =>
    pos(mix(3600, -600, t), mix(-3000, 500, t), height + Math.sin(t * 4) * 20),
  );
  const flight = addFlight(stage, 'sbd', course, 236, 253, { scale: 2.2, formation: slots });
  const whole = { ...flight };
  flight.formation = slots.filter((_, slot) => !losses.some(([, lost]) => lost === slot));
  trackedFlights.widhelm = flight;

  const guns = [];
  losses.concat([[249.2, 2, null]]).forEach(([time, slot, drift], i) => {
    const target = drift ? shootFromFormation(stage, 'sbd', whole, slot, time, drift) : flight;
    const at = planePose(whole, time, slot).position;
    const side = i % 2 ? 1 : -1;
    const near = (east, north, up) => at.clone().add(pos(east, north, up));
    const zeros = addFlight(
      stage,
      'zero',
      [
        near(-1500, side * 700 + 900, 1000),
        near(-760, side * 300 + 480, 500),
        near(-210, side * 60 + 130, 110),
        near(380, side * -130 - 260, -170),
        near(1200, side * -560 - 800, -80),
        near(2000, side * -1000 - 1200, 420),
      ],
      time - 4.4,
      time + 5,
      {
        scale: 2.2,
        formation: [
          [0, 0, 0],
          [-84, 6, side * 56],
        ],
        bank: 1.8,
      },
    );
    trackedFlights['shokakuZeros' + i] = zeros;
    guns.push([zeros, 0, target, 0, time - 0.95, time + 0.05]);
  });
  addFighterGuns(stage, guns);
}
