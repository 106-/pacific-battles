/* 地名と注記の名札 */
import { pos } from '../../shared/math.js';
import { addLabel } from '../../shared/player/labels.js';
import { shipById } from '../../shared/show/ships.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 舞台, 大きく出すか] */
const onChart = [
  ['フィリピン海', 134, 16.4, 200, 'chart', true],
  ['サイパン島', 145.75, 15.3, 700, 'chart', true],
  ['グアム島', 144.8, 13.35, 600, 'chart', true],
  ['フィリピン', 122.6, 11.4, 1600, 'chart', true],
  ['台湾', 121, 23.7, 3200, 'chart'],
  ['沖縄', 128, 26.6, 500, 'chart'],
  ['タウイタウイ', 119.9, 5.2, 500, 'chart'],
  ['サンベルナルジノ海峡', 124.2, 12.6, 400, 'chart'],
  ['ヤップ島', 138.1, 9.5, 300, 'chart'],
  ['パラオ', 134.5, 7.5, 300, 'chart'],
];

/** [名前, 東, 北, 高さ, 地形, 大きく出すか] */
const onCoast = [
  ['サイパン島', 700, 1200, 470, 'saipan', true],
  ['上陸海岸', -3900, -1900, 30, 'saipan'],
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

/** 米艦隊の攻撃範囲の円。海図に描く円（scenes/chart.js）と同じ値を使う */
export const AMERICAN_RANGE = { longitude: 143.9, latitude: 14.6, kilometers: 370 };

const betweenFleets = () => {
  const japanese = shipById.m_oza.position;
  const american = shipById.m_t58.position;
  return japanese && american ? japanese.clone().lerp(american, 0.42).setY(1400) : null;
};

export function addNotes() {
  const note = (id, name, measure, from, to) =>
    addLabel({ id, name, className: 'us key', target: { measure, from, to } });
  note('RNG', '米軍機が攻撃できる範囲 約370km', () => fromLonLat(AMERICAN_RANGE.longitude, 11.6, 300), 99.6, 113.9);
  note('OUT', '発艦する距離 約700km', betweenFleets, 107.4, 113.9);
  note('TKY', '日本本土へ 約2,400km', () => fromLonLat(143.6, 23.4, 900), 15, 20.9);
  note('LEY', '4か月後 レイテ沖海戦', () => fromLonLat(126.2, 10.6, 500), 444, 452);
  note('RDR', 'レーダーの探知 約240km', () => fromLonLat(142.6, 12.9, 500), 183.4, 187.5);
}
