/* 米艦隊の戦艦部隊と、サウスダコタへの命中 */
import { pos } from '../../../shared/math.js';
import { trackedFlights } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  shootDown,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, american } from '../ships.js';

const HIT_AT = 207.2;

export function buildBattleLine() {
  const stage = stages.battleLine;
  const period = [194, 216];
  const heading = 170;
  const addBattleship = (id, name, x, y) =>
    addSailingShip(stage, id, 'sodak', straightPath(x, y, heading, 310), period, american({ name, labelHeight: 62 }));

  const southDakota = addBattleship('SDK', '戦艦サウスダコタ', 0, 0);
  const indiana = addBattleship('IND', 'インディアナ', 900, 620);
  const alabama = addBattleship('ALA', 'アラバマ', -900, 760);
  const escorts = addEscorts(stage, period, heading, 310, [
    ['neworleans', -950, -350, 'ミネアポリス'],
    ['neworleans', 1050, -350, 'ウィチタ'],
    ['fletcher', -1700, 200],
    ['fletcher', -1500, -900],
    ['fletcher', -200, -950],
    ['fletcher', 1200, 1500],
    ['fletcher', -400, 1500],
  ]);

  trackedFlights.southDakotaBomber = diveBomb(
    stage,
    'zeroB',
    positionOn(southDakota, HIT_AT, -4, -7, 20),
    HIT_AT,
    200,
    { scale: 2, strength: 1.3 },
  );
  diveBomb(stage, 'zeroB', positionOn(southDakota, 205, 40, 70, 0), 205, 215, { miss: true, lane: 1 });
  diveBomb(stage, 'zeroB', positionOn(indiana, 209.6, -30, -60, 0), 209.6, 190, { miss: true, lane: -1 });
  torpedoAttack(stage, 'jillT', alabama, 40, 185, 210.4, { miss: true });
  burnShip(southDakota, { t0: HIT_AT, t1: 216, until: 216, at: [-4, -7, 20], smoke: 0.55, fire: 0.6 });

  [
    [201.6, -1500, -500, 'zeroB'],
    [203.3, -800, 900, 'jillN'],
    [204.8, -500, -620, 'zeroB'],
    [206.4, 900, -700, 'zero52'],
    [209, -1100, 300, 'zeroB'],
    [210.8, 500, 1000, 'zeroB'],
  ].forEach(([time, x, y, type]) =>
    shootDown(
      stage,
      type,
      [pos(x - 2200, y - 300, 900), pos(x - 1100, y - 130, 640), pos(x - 380, y - 30, 300), pos(x, y, 0)],
      time - 6.4,
      time,
      { burnFrom: 0.42 },
    ),
  );
  addFlak(stage, [-700, 100, 720], { t0: 198.6, t1: 213, count: 330, area: [2600, 420, 2000] });
  addAntiAirGuns(stage, [
    [southDakota, 199, 212, 90],
    [indiana, 200, 212, 60],
    [alabama, 199.6, 212, 60],
    ...escorts.slice(0, 5).map((ship) => [ship, 199.4, 211, 26]),
  ]);
  addClouds(stage, [-1500, 3500, 2200], {
    area: [15000, 260, 11000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.6,
  });
}
