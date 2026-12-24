/* 徳山沖の出撃と、豊後水道の夜 */
import { pos } from '../../../shared/math.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { addShip, path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addFormation, addSailingShip, frame, SECOND_FLEET, shipOptions } from '../ships.js';

export function buildSortie() {
  buildAnchorage();
  buildDeparture();
  buildChannel();
  buildSubmarines();
}

/** 徳山湾に碇を下ろした10隻。[略号, 前, 右, 向きのずれ] */
const BERTHS = [
  ['YM', 0, 0, 0],
  ['YH', 330, 260, 4],
  ['IS', 40, 330, -3],
  ['HM', -200, 380, 5],
  ['YK', -420, 210, -4],
  ['FT', 420, -190, 3],
  ['SZ', 190, -300, -5],
  ['KS', -90, -330, 2],
  ['AS', -330, -270, -2],
  ['HS', -560, -60, 6],
];

function buildAnchorage() {
  const stage = stages.anchorage;
  const heading = 214;
  const at = frame([-3300, 2300], heading);
  for (const [key, forward, starboard, turn] of BERTHS) {
    const [model, name] = SECOND_FLEET[key];
    const length = { YM: 263, YH: 174.5 }[key] || 120;
    addShip(
      stage,
      key + 'A',
      model,
      shipOptions(model, { name, at: at(forward, starboard), heading: heading + turn, length, calm: true }),
    );
  }
  // 艦のあいだを行き来する内火艇
  [
    [
      [170, 170],
      [90, 70],
      [30, 26],
    ],
    [
      [-120, -260],
      [-70, -120],
      [-40, -28],
    ],
    [
      [300, 210],
      [200, 60],
      [80, 24],
    ],
  ].forEach((course, i) =>
    addSailingShip(stage, null, 'lcvp', path(...course.map((point) => at(...point))), [32, 50 + i * 3], {
      side: 'jp',
      calm: true,
      turn: 0,
      labelHeight: 6,
      trailWidth: 0.6,
    }),
  );
  addFunnelSmoke(stage, at(8, 0), 28, 34, 47, 0.5);
  addClouds(stage, [2000, 12000, 1900], { area: [22000, 260, 7000], count: 70, sizeFrom: 900, sizeTo: 2400 });
}

/** 煙突から上がる薄い煙 */
function addFunnelSmoke(stage, [x, y], height, t0, t1, size) {
  addSmoke(stage, pos(x, y, height), t0 - 14, t1, size, {
    heat: 0,
    opacity: 0.16,
    count: 90,
    colA: '#8a8884',
    colB: '#5d5b58',
  });
}

function buildDeparture() {
  const stage = stages.sortie;
  const formation = { origin: [-5200, -4300], heading: -38, distance: 620, period: [44, 76] };
  const ship = (key, forward, starboard) => [key + 'B', SECOND_FLEET[key][0], forward, starboard, SECOND_FLEET[key][1]];
  addFormation(stage, formation, [
    ship('YH', 1120, 0),
    ship('IS', 830, 20),
    ship('HM', 600, -10),
    ship('YK', 380, 15),
    ship('YM', 0, 0),
    ship('FT', -390, 10),
    ship('SZ', -620, -15),
    ship('KS', -850, 10),
    ship('AS', -1070, -5),
    ship('HS', -1290, 15),
  ]);
  addClouds(stage, [0, 14000, 2100], {
    area: [26000, 300, 7000],
    count: 80,
    sizeFrom: 900,
    sizeTo: 2500,
    opacity: 0.7,
    colA: '#dcc6ac',
    colB: '#dcc6ac',
  });
}

function buildChannel() {
  const stage = stages.channel;
  const formation = { origin: [0, 0], heading: -96, distance: 260, period: [70, 84] };
  addFormation(stage, formation, [
    ['YMC', 'yamato', 0, 0, '戦艦 大和'],
    ['YHC', 'agano', 620, 60, '軽巡 矢矧'],
    ['ISC', 'jpdd', 330, 420, '駆逐艦 磯風'],
    [null, 'jpdd', 300, -420],
    ['FTC', 'akizuki', -330, 330, '駆逐艦 冬月'],
    [null, 'akizuki', -360, -360],
    [null, 'jpdd', -760, 40],
  ]);
  addNightClouds(stage);
}

function buildSubmarines() {
  const stage = stages.submarines;
  const heading = -70;
  addFormation(stage, { origin: [0, 0], heading, distance: 90, period: [76, 90] }, [
    ['THR', 'submarine', 0, 0, '潜水艦スレッドフィン', { trailWidth: 0.9 }],
    ['HAK', 'submarine', -330, 250, '潜水艦ハックルバック', { trailWidth: 0.9 }],
  ]);
  addFormation(stage, { origin: [1000, -520], heading: -96, distance: 240, period: [76, 90] }, [
    ['YMX', 'yamato', 0, 0, '大和'],
    [null, 'agano', 600, 0],
    [null, 'jpdd', 300, 300],
    [null, 'jpdd', 260, -300],
    [null, 'akizuki', -420, 160],
    [null, 'akizuki', -450, -200],
  ]);
  addNightClouds(stage);
}

const addNightClouds = (stage) =>
  addClouds(stage, [1800, 600, 1500], {
    area: [14000, 240, 14000],
    count: 70,
    sizeFrom: 800,
    sizeTo: 2000,
    opacity: 0.6,
    colA: '#2a3448',
    colB: '#2a3448',
  });
