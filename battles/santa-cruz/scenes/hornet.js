/* ホーネットへの攻撃。急降下爆撃、突入、雷撃 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, bombShip, shootDown, torpedoShip } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn, slowToStop } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addSquall } from '../../../shared/world/effects/squall.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addDeckWound, addSkyClouds, crashInto } from '../attack-parts.js';
import { addFleet, addSailingShip, DECK_HEIGHTS, HORNET_FORCE } from '../ships.js';

const HEADING = 110;
const TORPEDOED_AT = 219;
const DECK = DECK_HEIGHTS.yorktown + 1;

export function buildHornet() {
  const stage = stages.hornet;
  const period = [172, 242];
  const fleet = addFleet(stage, '3', HORNET_FORCE, {
    at: [0, -420],
    heading: HEADING,
    distance: 900,
    period,
    options: {
      HO: {
        fate: '航行不能',
        fateAt: 221,
        pace: slowToStop(0.675, 0.05, 14),
        poses: poses([TORPEDOED_AT, 0, 0, 0], [222, 6, 0.8, -0.2], [232, 9, 1.4, -0.3]),
        wakeStrength: (time) => Math.max(0, Math.min(1, (223 - time) / 4)),
      },
    },
  });
  const { HO: hornet, ...escorts } = fleet;

  buildApproach(stage);
  buildDefenders(stage);
  buildDiveBombers(stage, hornet);
  buildTorpedoBombers(stage, hornet);
  buildSurvivors(stage, hornet);

  addAntiAirGuns(stage, [[hornet, 197, 221, 130], ...Object.values(escorts).map((ship) => [ship, 197.4, 221, 48])]);
  addFlak(stage, [0, 0, 950], { t0: 194, t1: 214, count: 420, area: [1900, 480, 1700] });
  addFlak(stage, [200, 0, 260], { t0: 211, t1: 221, count: 200, area: [1700, 150, 1500] });
  addSkyClouds(stage, [1500, 5200]);
}

/** 北西から近づく攻撃隊と、雨雲の下のエンタープライズ */
function buildApproach(stage) {
  const fly = (type, lane, height, name) => {
    const at = (east, north) => pos(east + lane * 0.6, north + lane, height);
    const flight = addFlight(
      stage,
      type,
      [at(-6400, 4300), at(-4700, 3050), at(-3000, 1900), at(-1300, 900)],
      172,
      196,
      { scale: 2.2, formation: vFormation(9, 46, 4) },
    );
    if (name) trackedFlights[name] = flight;
  };
  fly('val', 0, 1500, 'raiders');
  fly('kateT', -460, 1250);
  addSailingShip(
    stage,
    'EN9',
    'york0',
    [
      [5600, -3000],
      [5400, -2700],
      [5200, -2400],
    ],
    [172, 242],
    { name: null },
  );
  addSquall(stage, pos(5300, -2700, 0), 1500, 1500);
  addSquall(stage, pos(7400, -900, 0), 1700, 1600);
}

/** 間に合ったわずかなワイルドキャットと、撃たれた艦爆 */
function buildDefenders(stage) {
  trackedFlights.defenders = addFlight(
    stage,
    'f4f',
    [pos(1800, -600, 1500), pos(500, 300, 1850), pos(-900, 1200, 1750), pos(-2600, 1900, 1500), pos(-3600, 700, 1300)],
    183,
    198,
    { scale: 2.2, formation: vFormation(4, 54, 5) },
  );
  const falls = [
    [193.6, -1500, 1500],
    [196, -900, 700],
    [201.6, -700, -500],
    [205.6, 700, 900],
    [214, -1200, 500],
    [216.6, 900, -700],
  ];
  falls.forEach(([time, x, y], i) =>
    shootDown(
      stage,
      i < 4 ? 'val' : 'kateN',
      [
        pos(x - 1700, y + 1100, i < 4 ? 1500 : 260),
        pos(x - 900, y + 560, i < 4 ? 1050 : 120),
        pos(x - 330, y + 180, i < 4 ? 480 : 60),
        pos(x, y, 0),
      ],
      time - 7,
      time,
      { burnFrom: 0.34 },
    ),
  );
}

function buildDiveBombers(stage, hornet) {
  const dives = bombShip(
    stage,
    'val',
    hornet,
    [
      [201.6, 60, 58, 1],
      [203, -44, -4],
      [203.9, -78, 5],
      [204.8, 20, -62, 1],
      [205.6, -66, -2],
      [206.8, 130, 46, 1],
      [207.8, -150, -48, 1],
    ],
    { height: DECK, from: 100, strength: 1.6 },
  );
  trackedFlights.hornetBomber = dives[1];
  addDeckWound(hornet, -46, [18, 13], 203.2, 5);
  addDeckWound(hornet, -76, [16, 14], 204.1, 8);
  burnShip(hornet, { t0: 203, t1: 224, until: 236, at: [-46, -4, 17], smoke: 1.3, fire: 1.2, count: 260 });
  burnShip(hornet, { t0: 205.6, t1: 224, until: 239, at: [-74, 0, 17], smoke: 1.2, fire: 1.2 });

  // 佐藤准尉機と伝えられる艦爆。煙突のそばの信号所へ突っ込んだ
  const at = (forward, starboard, height) => positionOn(hornet, 209.2, forward, starboard, height);
  trackedFlights.burningVal = crashInto(
    stage,
    'val',
    [at(1500, 420, 980), at(900, 230, 640), at(380, 90, 290), at(17, 13, 36)],
    203.4,
    209.2,
    2.2,
  );
  burnShip(hornet, { t0: 209.2, t1: 224, until: 240, at: [12, 13, 32], smoke: 1.9, fire: 1.8, count: 320 });
}

/** 二手に分かれた雷撃機。命中した2本は右舷側から */
function buildTorpedoBombers(stage, hornet) {
  const hits = torpedoShip(
    stage,
    'kateT',
    hornet,
    [
      [TORPEDOED_AT, 12, -84],
      [219.9, -58, -92],
      [218.4, 190, -72, { miss: true }],
      [220.4, -230, -100, { miss: true }],
      [218.8, 210, 76, { miss: true }],
      [219.6, -210, 88, { miss: true }],
      [220.2, 250, 96, { miss: true }],
    ],
    { halfBeam: 13, splashHeight: 130, distance: 700, run: 5.4 },
  );
  trackedFlights.hornetTorpedo = hits[0];
  addOilSlick(stage, positionOn(hornet, 226), 240, 221, 900, 16);
  addSmoke(stage, positionOn(hornet, 226, 100, 0, 10), 224, 242, 0.7, { heat: 0.4 });
}

/** 帰っていく攻撃隊。数はわずかになった */
function buildSurvivors(stage, hornet) {
  const start = positionOn(hornet, 230);
  const at = (east, north, height) => pos(start.x + east, -start.z + north, height);
  const course = [at(-500, 700, 90), at(-1100, 1250, 110), at(-1750, 1850, 130), at(-2600, 2500, 180)];
  trackedFlights.survivors = addFlight(stage, 'valN', course, 227, 243, {
    scale: 2,
    formation: [
      [0, 0, 0],
      [-46, 5, 42],
    ],
  });
  addFlight(
    stage,
    'kateN',
    course.map((point) => point.clone().add(new THREE.Vector3(-70, 22, -70))),
    227.6,
    243.6,
    { scale: 2 },
  );
}
