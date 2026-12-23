/* 地名の名札 */
import { pos } from '../../shared/math.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 舞台, 大きく出すか] */
const onChart = [
  ['フィリピン海', 129.4, 14.6, 200, 'chart', true],
  ['南シナ海', 115, 14, 200, 'chart', true],
  ['ルソン島', 121.2, 16.6, 2600, 'chart', true],
  ['レイテ島', 124.75, 10.85, 1300, 'chart'],
  ['サマール島', 125.25, 12.1, 800, 'chart'],
  ['ミンダナオ島', 125, 7.8, 2600, 'chart'],
  ['パラワン水道', 117.6, 10, 150, 'chart'],
  ['シブヤン海', 122.4, 12.7, 150, 'chart'],
  ['サンベルナルジノ海峡', 124.2, 12.65, 300, 'chart'],
  ['スリガオ海峡', 125.4, 10.2, 300, 'chart'],
  ['レイテ湾', 125.4, 10.9, 150, 'chart'],
  ['エンガノ岬', 122.1, 18.55, 500, 'chart'],
  ['ブルネイ', 115, 4.9, 900, 'chart'],
];

/** [名前, 東, 北, 高さ, 地形, 大きく出すか] */
const onCoast = [
  ['レイテ島', -9500, 1500, 420, 'beach', true],
  ['上陸海岸', -5150, -700, 20, 'beach'],
  ['レイテ湾', -1200, 2600, 5, 'beach'],
  ['レイテ島', -4600, 1200, 520, 'surigao', true],
  ['ディナガット島', 3300, -1900, 520, 'surigao', true],
];

export const places = () => [
  ...onChart.map(([name, longitude, latitude, height, stage, isBig]) => [
    name,
    fromLonLat(longitude, latitude, height),
    stage,
    isBig,
  ]),
  ...onCoast.map(([name, east, north, height, terrain, isBig]) => [name, pos(east, north, height), terrain, isBig]),
];
