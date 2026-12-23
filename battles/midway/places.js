/* 地名の名札 */
import { pos } from '../../shared/math.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 舞台, 大きく出すか] */
const onChart = [
  ['北太平洋', 170, 24, 200, 'chart', true],
  ['日本', 137.6, 36.6, 1500, 'chart', true],
  ['ミッドウェー島', 182.63, 28.22, 300, 'chart'],
  ['ハワイ', 202.6, 20.8, 900, 'chart'],
  ['アリューシャン列島', 184, 52.6, 500, 'chart'],
  ['サイパン島', 145.8, 15.2, 300, 'chart'],
  ['ミッドウェー島', 182.63, 28.22, 200, 'midwayChart', true],
  ['クレ環礁', 181.69, 28.41, 200, 'midwayChart'],
  ['パールアンドハーミーズ環礁', 184.13, 27.83, 200, 'midwayChart'],
];

/** [名前, 東, 北, 高さ, 地形, 大きく出すか] */
const onCoast = [
  ['サンド島', -2700, -1800, 60, 'island', true],
  ['イースタン島', 2300, -1750, 60, 'island', true],
  ['礁湖', 300, 1700, 20, 'island'],
  ['燃料タンク', -2480, -1030, 30, 'islandFacilities'],
  ['水上機格納庫', -1560, -1470, 34, 'islandFacilities'],
  ['滑走路', 2150, -1650, 20, 'islandRunway'],
];

export const places = () => [
  ...onChart.map(([name, longitude, latitude, height, stage, isBig]) => [
    name,
    fromLonLat(longitude, latitude, height, stage),
    stage,
    isBig,
  ]),
  ...onCoast.map(([name, east, north, height, terrain, isBig]) => [name, pos(east, north, height), terrain, isBig]),
];
