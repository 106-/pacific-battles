/* 地名と注記の名札 */
import { pos } from '../../shared/math.js';
import { addLabel } from '../../shared/player/labels.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 舞台, 大きく出すか] */
const onChart = [
  ['ガダルカナル島', 160.15, -9.72, 2100, 'chart', true],
  ['ソロモン諸島', 157.9, -8.0, 600, 'chart', true],
  ['ラバウル', 152.2, -4.25, 700, 'chart', true],
  ['ブーゲンビル島', 155.2, -6.2, 2200, 'chart'],
  ['ショートランド', 155.75, -7.05, 400, 'chart'],
  ['サンタイサベル島', 159.1, -8.05, 900, 'chart'],
  ['マライタ島', 161, -9, 1000, 'chart'],
];

/** [名前, 東, 北, 高さ, 地形, 大きく出すか] */
const onCoast = [
  ['サボ島', -12000, 9800, 620, 'sound', true],
  ['ガダルカナル島', -9000, -22500, 1300, 'sound', true],
  ['フロリダ諸島', 14500, 15500, 520, 'sound', true],
  ['エスペランス岬', -24400, -3440, 160, 'sound'],
  ['ヘンダーソン飛行場', 14600, -24600, 160, 'sound'],
  ['ルンガ岬', 6800, -730, 60, 'lunga'],
  ['ヘンダーソン飛行場', 8800, -3200, 60, 'lunga', true],
  ['タサファロンガ', -9900, 900, 120, 'lunga'],
];

/** 鉄底海峡に沈んだ艦の、おおよその場所 [名前, 東, 北] */
const wrecks = [
  ['比叡', -20500, 17500],
  ['霧島', -21500, 9800],
  ['綾波', -7600, 4800],
  ['夕立', -3600, 7400],
  ['暁', -3000, 2400],
  ['アトランタ', 9000, -17800],
  ['カッシング', -6800, 1400],
  ['ラフィー', -1000, 4600],
  ['バートン', 1200, 500],
  ['モンセン', 3000, 3600],
  ['ウォーク', -15600, 4200],
  ['プレストン', -12600, 2600],
];

export const places = () => [
  ...onChart.map(([name, longitude, latitude, height, stage, isBig]) => [
    name,
    fromLonLat(longitude, latitude, height),
    stage,
    isBig,
  ]),
  ...wrecks.map(([name, east, north]) => [name, pos(east, north, 0), 'wrecks', false]),
  ...onCoast.map(([name, east, north, height, terrain, isBig]) => [name, pos(east, north, height), terrain, isBig]),
];

export function addNotes() {
  const note = (id, name, measure, from, to, side = 'us') =>
    addLabel({ id, name, className: `${side} key`, target: { measure, from, to } });
  note('RUN', '輸送船の道 約550km', () => fromLonLat(157.4, -7.55, 900), 28.6, 35.7, 'jp');
  note('AIR', '米軍機が昼を支配', () => fromLonLat(159.4, -8.9, 1300), 15.4, 24.5);
  note('MRN', '1年半後 マリアナ沖海戦', () => fromLonLat(155.4, -3.6, 900), 488, 495, 'jp');
}
