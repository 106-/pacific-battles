/* 主力の発艦と、大鳳を襲ったアルバコアの魚雷 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { addShip, poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import {
  addEscorts,
  addPeriscope,
  addSailingShip,
  DECK_HEIGHTS,
  deckRows,
  japanese,
  parkPlanes,
  takeOff,
} from '../ships.js';

const HIT_AT = 170;
/** 魚雷が走る秒数 */
const RUN = 15.4;
/** 小松機が海へ突っ込む時刻 */
const DIVE_AT = 166.4;

export function buildLaunch() {
  const stage = stages.launch;
  const period = [128, 184];
  const heading = 40;
  const addCarrier = (id, model, name, x, y, options) =>
    addSailingShip(
      stage,
      id,
      model,
      straightPath(x, y, heading, 800),
      period,
      japanese({ name, sizeOf: model.replace(/0$/, ''), ...options }),
    );

  const taiho = addCarrier('TH1', 'taiho', '大鳳', 0, 0, {
    poses: poses([HIT_AT, 0, 0, 0], [173, 0.8, 0.5, -0.5], [180, 0.4, 0.9, -0.7]),
  });
  const shokaku = addCarrier('SK1', 'shokaku0', '翔鶴', -420, 900);
  const zuikaku = addCarrier('ZK1', 'shokaku0', '瑞鶴', 760, -900);

  launchFrom(taiho, 130.9, 13, 2, ['zero52', 'zero52', 'judy', 'judy', 'judy', 'jillT', 'jillT']);
  launchFrom(shokaku, 130.6, 8, 1.9, ['zero52', 'judy', 'jillT', 'jillT']);
  launchFrom(zuikaku, 131.2, 8, 1.9, ['zero52', 'judy', 'jillT', 'jillT']);
  parkPlanes(taiho, 'jillT', deckRows(8, -70), [148.9, 150.9, 152.9, 154.9]);
  parkPlanes(
    taiho,
    'judy',
    deckRows(6, -28),
    Array.from({ length: 6 }, (_, i) => 134.9 + i * 2),
  );
  parkPlanes(shokaku, 'jillT', deckRows(10, -40));
  parkPlanes(zuikaku, 'jillT', deckRows(10, -40));

  // 上空で集まる攻撃隊
  ['zero52', 'judy', 'jillT'].forEach((type, i) =>
    addFlight(
      stage,
      type,
      [
        pos(-3200, 900 + i * 300, 640 + i * 90),
        pos(-900, 1500 + i * 200, 700 + i * 90),
        pos(1300, 1300 + i * 200, 760 + i * 90),
        pos(3800, 300 + i * 300, 860 + i * 90),
      ],
      131 + i * 1.4,
      150 + i * 1.4,
      { scale: 2, formation: vFormation(9, 40, 3) },
    ),
  );

  buildTorpedoes(stage, taiho);
  addEscorts(stage, period, heading, 800, [
    ['myoko', -700, -650, '羽黒', 'HG1'],
    ['myoko', 350, 1250, '妙高'],
    ['jpdd', 900, 350, '磯風'],
    ['jpdd', -1150, 250],
    ['jpdd', 60, -1050],
    ['jpdd', 1500, -350],
  ]);
  addClouds(stage, [1500, 4800, 1700], {
    area: [15000, 240, 10000],
    count: 100,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.65,
  });
}

function launchFrom(carrier, start, count, interval, types) {
  for (let i = 0; i < count; i++)
    takeOff(carrier, types[Math.min(i, types.length - 1)], start + i * interval, { drift: i % 2 ? 70 : -80 });
}

function buildTorpedoes(stage, taiho) {
  const albacore = positionOn(taiho, HIT_AT, 420, 1250);
  addPeriscope(stage, albacore, 146, 160);
  addShip(stage, 'ALB', 'submarine', {
    name: '潜水艦アルバコア',
    side: 'us',
    at: [albacore.x + 6, -albacore.z],
    heading: 175,
    length: 95,
    calm: true,
    labelHeight: 16,
    lift: -17,
    visibleDuring: [146, 160],
  });

  launchTorpedo(stage, albacore, taiho, 74, HIT_AT, RUN, { halfBeam: 13, splashHeight: 125 });
  [
    [250, 0.3],
    [185, 0.8],
    [-190, 1.2],
    [-260, 1.7],
  ].forEach(([offset, delay]) =>
    launchTorpedo(stage, albacore, taiho, offset, HIT_AT + delay, RUN, { miss: true, past: 1300, width: 5 }),
  );

  // 小松咲雄兵曹長の彗星が、途中で止めたと伝えられる1本
  const aimed = positionOn(taiho, HIT_AT + 0.9, -40, 0);
  const progress = 1 - (HIT_AT + 0.9 - DIVE_AT) / RUN;
  const stopped = albacore.clone().lerp(aimed, progress);
  addTorpedoTrack(stage, albacore.clone().setY(0), stopped.clone().setY(0), HIT_AT + 0.9 - RUN, DIVE_AT, 5, 8);

  const onDeck = (seconds, forward, starboard, height) => positionOn(taiho, seconds, forward, starboard, height);
  const deck = DECK_HEIGHTS.taiho + 2.3;
  trackedFlights.komatsu = addFlight(
    stage,
    'judy',
    [
      onDeck(157, -20, 0, deck),
      onDeck(158.2, 60, 0, deck),
      onDeck(159.2, 160, 0, deck + 3),
      onDeck(160.6, 420, 30, deck + 95),
      onDeck(162, 640, 330, 240),
      onDeck(163.6, 520, 720, 300),
      stopped
        .clone()
        .lerp(onDeck(164, 420, 760, 0), 0.45)
        .setY(170),
      stopped.clone(),
    ],
    157,
    DIVE_AT,
    { scale: 1.5, ease: 1.25, bank: 1.6 },
  );
  addSplash(stage, stopped, DIVE_AT, 92, 1.1);
  explode(stage, stopped.clone().setY(3), DIVE_AT + 0.1, 0.9);

  // 護衛の駆逐艦の爆雷と、漏れた重油
  for (let i = 0; i < 9; i++)
    addSplash(
      stage,
      albacore.clone().add(new THREE.Vector3(((i * 97) % 300) - 150, 0, ((i * 61) % 260) - 130)),
      173.5 + i * 0.8,
      58,
      1,
    );
  addOilSlick(stage, positionOn(taiho, 174, 40, 6), 90, 172, 400, 9);
}
