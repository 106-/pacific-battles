/* 12日の昼。ルンガ沖の輸送船団を一式陸攻が襲う */
import { mix, pos } from '../../../shared/math.js';
import { addFlight, planePose, trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, explode, launchTorpedo, shootDown } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addFormation } from '../ships.js';

const CRASH_AT = 50.4;
const PERIOD = [34, 58];

export function buildAirRaid() {
  const stage = stages.airRaid;
  const ships = addFormation(stage, { origin: [5000, 3300], heading: 15, distance: 260, period: PERIOD }, [
    ['SFA', 'neworleans', 0, 0, '重巡 サンフランシスコ'],
    ['TPA', 'cargo', -700, 420, '米輸送船団'],
    ['TPB', 'cargo', -120, 560],
    ['TPC', 'cargo', 480, 520],
    ['TPD', 'cargo', -420, 960],
    ['TPE', 'cargo', 260, 1020],
    ['HLA', 'brooklyn', 900, 60, '軽巡 ヘレナ'],
    ['DGA', 'fletcher', 620, -420],
    ['DGB', 'ddus2', -760, -260],
    ['DGC', 'ddus', 1500, 480],
    ['DGD', 'ddus2', -1300, 500],
  ]);
  const [sanFrancisco, first, second, third] = ships;

  addAntiAirGuns(
    stage,
    ships.map((ship, i) => [ship, 36 + (i % 3) * 0.4, 54.5, i < 7 ? 16 : 11]),
  );
  addFlak(stage, [6300, 4600, 190], { t0: 36, t1: 53, count: 150, area: [1700, 130, 1500], sizeTo: 30 });

  // 低空で並んで迫る編隊
  const fromEast = (distance, side, height) => pos(5200 + distance, 3900 + side + distance * 0.42, height);
  trackedFlights.betty = addFlight(
    stage,
    'betty',
    [
      fromEast(4600, 0, 120),
      fromEast(2700, 0, 48),
      fromEast(1300, 0, 26),
      fromEast(300, -60, 32),
      fromEast(-1500, -260, 60),
    ],
    37,
    52.5,
    { scale: 1.7, bank: 1 },
  );
  [
    [260, 38, 53.2],
    [-280, 37.6, 52.8],
    [560, 38.8, 54],
  ].forEach(([side, t0, t1]) =>
    addFlight(
      stage,
      'betty',
      [
        fromEast(4700, side, 130),
        fromEast(2500, side, 44),
        fromEast(1100, side, 28),
        fromEast(-300, side, 36),
        fromEast(-2300, side - 200, 80),
      ],
      t0,
      t1,
      { scale: 1.7, bank: 1 },
    ),
  );
  [
    [-520, 38.4, 45.2, 700],
    [420, 37.8, 43.8, 1250],
    [120, 41.4, 48.6, 500],
    [-160, 42.6, 51.6, 260],
  ].forEach(([side, t0, t1, end]) =>
    shootDown(
      stage,
      'betty',
      [
        fromEast(4600, side, 130),
        fromEast(2900, side, 50),
        fromEast(mix(end, 2900, 0.4), side, 40),
        fromEast(end, side + 40, 0),
      ],
      t0,
      t1,
      { scale: 1.7, burnFrom: 0.62 },
    ),
  );
  [
    [first, 30, 48.4],
    [second, -140, 49.6],
    [third, 150, 50.6],
  ].forEach(([ship, offset, time]) =>
    launchTorpedo(stage, positionOn(ship, time, 700, -900), ship, offset, time, 5.4, { miss: true, past: 900 }),
  );

  crashIntoSanFrancisco(stage, sanFrancisco);
  addClouds(stage, [6000, -9000, 2100], {
    area: [22000, 260, 9000],
    count: 90,
    sizeFrom: 900,
    sizeTo: 2400,
    opacity: 0.6,
  });
}

/** 燃えながら後部の指揮所に突っ込む */
function crashIntoSanFrancisco(stage, ship) {
  const target = positionOn(ship, CRASH_AT, -30, 0, 17);
  const away = (forward, starboard, height) => positionOn(ship, CRASH_AT, forward, starboard, height);
  const flight = addFlight(
    stage,
    'betty',
    [away(900, -2400, 90), away(420, -1300, 46), away(110, -520, 34), away(-8, -130, 26), target],
    41.6,
    CRASH_AT,
    { scale: 1.7, bank: 1 },
  );
  trackedFlights.crashingBetty = flight;
  const burnAt = 46.4;
  const trail = Array.from({ length: 8 }, (_, i) => planePose(flight, mix(burnAt, CRASH_AT, i / 7)).position);
  addParticles(stage, trail, {
    motion: MOTION.smoke,
    t0: burnAt,
    t1: CRASH_AT,
    pathTime: [burnAt, CRASH_AT],
    life: 6,
    rise: 10,
    sizeFrom: 6,
    sizeTo: 34,
    spread: 5,
    count: 260,
    heat: 2.2,
    glow: 4,
    opacity: 0.74,
    area: [1, 1, 1],
  });
  explode(stage, target, CRASH_AT, 1.7, { heat: 3.2 });
  addSplash(stage, positionOn(ship, CRASH_AT + 0.4, -40, 60), CRASH_AT + 0.4, 46, 1);
  burnShip(ship, { t0: CRASH_AT, t1: 58, at: [-30, 0, 17], smoke: 0.8, fire: 1.1, heat: 1 });
  burnShip(ship, { t0: CRASH_AT + 0.2, t1: 58, at: [-42, 0, 12], smoke: 0.5, fire: 0.8 });
}
