/* 米 第58任務部隊の全景。4つの群に分かれた15隻の空母 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, american } from '../ships.js';

const PERIOD = [82, 100];
const HEADING = 80;
const DISTANCE = 260;

/** [群の中心の東, 北, [[id, 形, 名前, 東, 北], …]] */
const GROUPS = [
  [
    0,
    0,
    [
      ['ESA', 'essex', 'エセックス', 0, 330],
      ['LAN', 'cvl', 'ラングレー', -330, -60],
      ['COW', 'cvl', 'カウペンス', 340, -90],
    ],
  ],
  [
    1500,
    1300,
    [
      ['LXA', 'essex', 'レキシントン', -60, 380],
      ['ENA', 'essex', 'エンタープライズ', 60, -380],
      ['SJC', 'cvl', 'サンジャシント', 400, 40],
      ['PRA', 'cvl', 'プリンストン', -400, 0],
    ],
  ],
  [
    -1500,
    1500,
    [
      ['BHA', 'essex', 'バンカーヒル', 0, 400],
      ['WSA', 'essex', 'ワスプ', 0, -400],
      ['MNT', 'cvl', 'モンテレー', 400, 0],
      ['CBT', 'cvl', 'カボット', -400, 0],
    ],
  ],
  [
    -200,
    2900,
    [
      ['HRA', 'essex', 'ホーネット', 0, 400],
      ['YTA', 'essex', 'ヨークタウン', 0, -400],
      ['BWA', 'cvl', 'ベロー・ウッド', 400, 0],
      ['BTN', 'cvl', 'バターン', -400, 0],
    ],
  ],
];

export function buildTaskForce() {
  const stage = stages.taskForce;
  for (const [groupX, groupY, carriers] of GROUPS) {
    for (const [id, model, name, x, y] of carriers)
      addSailingShip(
        stage,
        id,
        model,
        straightPath(groupX + x, groupY + y, HEADING, DISTANCE),
        PERIOD,
        american({ name, labelHeight: model === 'essex' ? 50 : 40 }),
      );
    addEscorts(
      stage,
      PERIOD,
      HEADING,
      DISTANCE,
      [
        ['fletcher', 640, 420],
        ['fletcher', -640, 420],
        ['fletcher', 640, -430],
        ['fletcher', -640, -430],
        ['neworleans', 0, 760],
      ].map(([model, x, y]) => [model, groupX + x, groupY + y]),
    );
  }
  [0, 1].forEach((i) =>
    addFlight(
      stage,
      'f6f',
      [pos(-3600, -1500 + i * 900, 620), pos(-600, -500 + i * 900, 560), pos(2600, 1200 + i * 900, 700)],
      84 + i * 1.6,
      100 + i * 1.6,
      { scale: 2, formation: vFormation(8, 44, 4) },
    ),
  );
  addClouds(stage, [0, 4500, 1900], {
    area: [17000, 260, 12000],
    count: 100,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.65,
  });
}
