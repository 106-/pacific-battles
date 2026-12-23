/* 雷撃：西岸のユタ、工廠のヘレナ、戦艦の列 */
import { DEG, pos } from '../../../shared/math.js';
import { addFlight, dropBomb, trackedFlights } from '../../../shared/show/aircraft.js';
import { torpedoHit } from '../../../shared/show/attacks.js';
import { path, shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import { fromFordIsland } from '../geography.js';
import { addHarborArrow } from './attack-parts.js';

const NAVY_YARD_CHANNEL = [
  [3700, -1950, 480],
  [2600, -1290, 140],
  [1780, -1080, 42],
  [1250, -900, 26],
];

/**
 * 雷撃機1機。from [東, 北] の方から来て、艦の前後 offset の位置に time に命中する
 * options: throughChannel（工廠と潜水艦基地の間の水路を通る）, shift（来る経路のずれ [東, 北]）, exitShift（抜ける経路の東へのずれ）,
 *   halfBeam（艦の幅の半分）, distance（投下の距離）, run（魚雷が走る秒数）, splashHeight, miss
 */
function attack(shipId, offset, from, time, options = {}) {
  const stage = stages.harbor;
  const { throughChannel, shift = [0, 0], exitShift = 0, miss } = options;
  const { halfBeam = 17, distance = 470, run = 5.2, splashHeight = 105 } = options;
  const ship = shipById[shipId];
  const heading = ship.heading * DEG;
  const x = ship.home.x + Math.cos(heading) * offset;
  const y = -ship.home.z + Math.sin(heading) * offset;
  const range = Math.hypot(from[0] - x, from[1] - y);
  const dx = (from[0] - x) / range;
  const dy = (from[1] - y) / range;
  /** 命中する点から、機の来る方へ far 離れた位置 */
  const at = (far, height, [east, north] = [0, 0], weight = 1) =>
    pos(x + dx * far + east * weight, y + dy * far + north * weight, height);

  const approach = throughChannel
    ? NAVY_YARD_CHANNEL.map(([east, north, height], i) =>
        pos(east + shift[0] * [1, 0.4, 0.05, 0][i], north + shift[1] * [1, 0.4, 0.1, 0][i], height),
      )
    : [at(3400, 520, shift), at(1900, 130, shift, 0.3), at(1000, 30)];
  const dropAt = time - run - 0.7;
  const course = [
    ...approach,
    at(distance, 20),
    at(170, 42),
    at(-190, 110),
    at(-1100, 330, [exitShift, 0]),
    at(-2600, 620, [exitShift, 0], 2),
  ];
  const flight = addFlight(stage, 'kateT', course, dropAt - 8.2, dropAt + 7.6, {
    scale: 2.3,
    dropAt,
    typeAfterDrop: 'kateN',
  });

  const entry = at(distance - 75, 0);
  dropBomb(stage, at(distance, 15), entry, dropAt, dropAt + 0.7, 2.6);
  addSplash(stage, entry, dropAt + 0.65, 13, 0.32);
  addTorpedoTrack(stage, entry, at(halfBeam, 0), dropAt + 0.7, time, 8, miss ? 6 : 10);
  if (!miss) torpedoHit(stage, at(halfBeam + 3, 0), time, splashHeight);
  return flight;
}

export function buildTorpedoAttack() {
  attackWestShore();
  attackBattleshipRow();
  addApproachArrows();
  addTorpedoFires();
}

function attackWestShore() {
  attack('UT', 12, [-2600, 1500], 115.2);
  attack('UT', -34, [-2700, 1300], 116.1, { shift: [-200, 0] });
  attack('RAL', 4, [-2300, 1750], 117, { halfBeam: 10, splashHeight: 85 });
  attack('TAN', -20, [-2700, 1100], 119.4, { halfBeam: 34, miss: true });
  // オグララの下を抜けてヘレナに当たる
  attack('HEL', -8, [-2300, -860], 121.6, { halfBeam: 36, distance: 760, run: 6, splashHeight: 90 });
}

function attackBattleshipRow() {
  const CHANNEL_EXIT = [1180, -900];
  const attackThroughChannel = (shipId, offset, from, time, options) =>
    attack(shipId, offset, from, time, { throughChannel: true, ...options });

  trackedFlights.oklahomaAttacker = attackThroughChannel('OK', 30, CHANNEL_EXIT, 139.6);
  attackThroughChannel('OK', -6, CHANNEL_EXIT, 140.3, { shift: [0, -160] });
  attackThroughChannel('WV', 22, CHANNEL_EXIT, 140.8, { shift: [0, 160] });
  attackThroughChannel('OK', -36, CHANNEL_EXIT, 141.6, { shift: [0, -80] });
  attackThroughChannel('WV', -14, CHANNEL_EXIT, 142);
  attackThroughChannel('CA', 42, [1150, -930], 142.6, { exitShift: -200 });
  attackThroughChannel('WV', -46, CHANNEL_EXIT, 143, { shift: [0, 120] });
  attackThroughChannel('OK', 12, CHANNEL_EXIT, 143.6, { shift: [200, 0] });
  attackThroughChannel('CA', -30, [1150, -930], 143.9, { exitShift: -300 });
  attackThroughChannel('NV', 48, [1140, -760], 144.5, { exitShift: 300 });
  attackThroughChannel('WV', 46, CHANNEL_EXIT, 145.2);
  attackThroughChannel('OK', 50, CHANNEL_EXIT, 146.4, { shift: [140, 0] });
  attackThroughChannel('WV', 4, CHANNEL_EXIT, 147.6);
}

function addApproachArrows() {
  addHarborArrow(path([3700, -1950, 300], [2600, -1290, 130], [1780, -1080, 60], [1250, -880, 48], [880, -400, 48]), {
    t0: 125.3,
    t1: 128.6,
    end: 130.2,
    width: 42,
  });
  addHarborArrow(path([-4200, 2100, 300], [-2600, 1400, 130], [-1300, 1000, 70], [-330, 680, 50]), {
    t0: 111.5,
    t1: 115,
    end: 119.5,
    width: 30,
  });
  addHarborArrow(path([-4200, -700, 300], [-2400, -860, 110], [-900, -930, 60], [210, -1010, 50]), {
    t0: 114,
    t1: 118.5,
    end: 122,
    width: 36,
  });
}

/** ウェストバージニアの火災と、流れ出た重油 */
function addTorpedoFires() {
  const stage = stages.harbor;
  addSmoke(stage, pos(...fromFordIsland(622, -640, 10)), 146, 300, 1.25);
  addFire(stage, pos(...fromFordIsland(622, -640, 8)), 148, 300, 1.4);
  addOilSlick(stage, pos(...fromFordIsland(500, -690)), 330, 142, 900, 40);
}
