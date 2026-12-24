/* 第一夜の前。日没に南へ向かう比叡と霧島、スコール、米艦隊の縦陣、カッシングの前に現れた夕立 */
import { pos } from '../../../shared/math.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSquall } from '../../../shared/world/effects/squall.js';
import { addRadarPulses } from '../radar.js';
import { addRain } from '../rain.js';
import { addFormation, addSailingShip, frame } from '../ships.js';

/** 米艦隊の縦陣。先頭から [id の頭文字, 形, 名前] */
const COLUMN = [
  ['CU', 'ddus2', '駆逐艦 カッシング'],
  ['LA', 'ddus2', '駆逐艦 ラフィー'],
  ['ST', 'ddus', '駆逐艦 ステレット'],
  ['OB', 'fletcher', '駆逐艦 オバノン'],
  ['AT', 'atlanta', '軽巡 アトランタ'],
  ['SF', 'neworleans', '重巡 サンフランシスコ（旗艦）'],
  ['PO', 'neworleans', '重巡 ポートランド'],
  ['HE', 'brooklyn', '軽巡 ヘレナ'],
  ['JU', 'atlanta', '軽巡 ジュノー'],
  ['AA', 'ddus2', '駆逐艦 アーロン・ワード'],
  ['BA', 'ddus2', '駆逐艦 バートン'],
  ['MO', 'ddus2', '駆逐艦 モンセン'],
  ['FL', 'fletcher', '駆逐艦 フレッチャー'],
];
const SPACING = 300;

const addColumn = (stage, suffix, sailing) =>
  addFormation(
    stage,
    sailing,
    COLUMN.map(([id, model, name], i) => [id + suffix, model, -i * SPACING, 0, name]),
  );

export function buildFirstNightApproach() {
  buildVoyage();
  addColumn(stages.muster, 'M', { origin: [3600, -9800], heading: 150, distance: 180, period: [56, 70] });
  buildSquall();
  buildColumn();
  buildCrossing();
}

function buildVoyage() {
  const stage = stages.voyage;
  addFormation(stage, { origin: [0, 0], heading: -72, distance: 150, period: [55, 70] }, [
    ['HIA', 'kongo', 0, 0, '戦艦 比叡（旗艦）'],
    ['KRA', 'kongo', -760, 30, '戦艦 霧島'],
    ['NGA', 'nagara', 760, 0, '軽巡 長良'],
    ['Y1A', 'jpdd', 620, -480],
    ['Y2A', 'jpdd', 120, -560],
    ['Y3A', 'jpdd', -480, -520],
    ['Y4A', 'jpdd', 560, 520],
    ['Y5A', 'jpdd', 60, 580],
    ['Y6A', 'jpdd', -520, 540],
  ]);
  addClouds(stage, [0, 7000, 1500], {
    area: [20000, 240, 6000],
    count: 70,
    sizeFrom: 900,
    sizeTo: 2300,
    opacity: 0.6,
    colA: '#8a6a6c',
    colB: '#8a6a6c',
  });
}

function buildSquall() {
  const stage = stages.squall;
  addRain(stage);
  addFormation(stage, { origin: [0, 0], heading: -45, distance: 260, period: [67, 91] }, [
    ['HIB', 'kongo', 0, 0, '戦艦 比叡'],
    ['KRB', 'kongo', -820, 90, '戦艦 霧島'],
    ['NGB', 'nagara', 640, 130, '軽巡 長良'],
    // 隊列を乱した駆逐艦
    ['Y1B', 'jpdd', 980, -520, '駆逐艦 夕立'],
    ['Y2B', 'jpdd', 300, -760, '駆逐艦 春雨'],
    ['Y3B', 'jpdd', -260, 520],
    ['Y4B', 'jpdd', 460, 640],
    ['Y5B', 'jpdd', -980, -430],
    ['Y6B', 'jpdd', -1300, 520],
  ]);
  for (const [x, y, radius] of [
    [1500, 700, 620],
    [-900, 1500, 760],
    [2100, -1300, 820],
    [-1500, -500, 520],
    [300, 2300, 900],
  ])
    addSquall(stage, pos(x, y), radius, 1300);
}

function buildColumn() {
  const stage = stages.column;
  const ships = addColumn(stage, 'V', { origin: [-4600, 3400], heading: 118, distance: 190, period: [88, 104] });
  addRadarPulses(ships[7], 90.6, 99, { radius: 3000 });
}

/** 横切る夕立と春雨をよけて、先頭のカッシングが左へ曲がり、後ろの艦が次々に乱れる */
function buildCrossing() {
  const stage = stages.crossing;
  const at = frame([-5400, 4600], 100);
  const period = [101, 116];
  const swerve = (start, turnAt, left) =>
    path(
      at(start),
      at(start + turnAt * 0.6),
      at(start + turnAt),
      at(start + turnAt + 90, -left * 0.5),
      at(start + turnAt + 130, -left),
    );
  [
    ['CUS', 'ddus2', '駆逐艦 カッシング', swerve(0, 110, 150)],
    ['LAC', 'ddus2', '駆逐艦 ラフィー', swerve(-280, 130, 120)],
    ['STC', 'ddus', '駆逐艦 ステレット', swerve(-540, 150, 90)],
    ['OBC', 'fletcher', '駆逐艦 オバノン', swerve(-800, 140, 130)],
    ['ATC', 'atlanta', '軽巡 アトランタ', swerve(-1120, 130, 170)],
    ['SFC', 'neworleans', '重巡 サンフランシスコ', path(at(-1460), at(-1350), at(-1220))],
  ].forEach(([id, model, name, course]) => addSailingShip(stage, id, model, course, period, { name }));
  [
    ['YUA', '駆逐艦 夕立', 470, 0],
    ['HRA', '駆逐艦 春雨', 560, -330],
  ].forEach(([id, name, forward, behind]) =>
    addSailingShip(
      stage,
      id,
      'jpdd',
      path(at(forward + 60, -330 + behind), at(forward, 0 + behind), at(forward - 20, 260 + behind)),
      [102, 116],
      { name },
    ),
  );
}
