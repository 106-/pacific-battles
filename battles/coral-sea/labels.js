/* 地名と距離の名札 */
import { pos } from '../../shared/math.js';
import { addLabel } from '../../shared/player/labels.js';
import { shipById } from '../../shared/show/ships.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 舞台, 大きく出すか] */
const onChart = [
  ['珊瑚海', 152.2, -15.6, 200, 'chart', true],
  ['オーストラリア', 144.4, -17.4, 1200, 'chart', true],
  ['ニューギニア', 145.2, -6.6, 3200, 'chart', true],
  ['ポートモレスビー', 147.15, -9.45, 500, 'chart'],
  ['ラバウル', 152.17, -4.2, 900, 'chart'],
  ['ツラギ', 160.15, -9.1, 900, 'chart'],
  ['ガダルカナル島', 160.1, -9.75, 1500, 'chart'],
  ['ソロモン諸島', 157.2, -7.4, 1300, 'chart'],
  ['ジョマード水道', 152.1, -11.25, 200, 'chart'],
  ['タウンズビル', 146.8, -19.25, 600, 'chart'],
];

/** [名前, 東, 北, 高さ, 地形, 大きく出すか] */
const onCoast = [
  ['ツラギ島', -2500, 1500, 130, 'tulagi', true],
  ['ガブツ島', 2060, -90, 60, 'tulagi'],
  ['フロリダ島', -1500, 4600, 360, 'tulagi', true],
  ['ツラギ泊地', 250, 2100, 5, 'tulagi'],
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

/** 日本の機動部隊と米空母のまんなか */
const betweenCarriers = (height) => () => {
  const japanese = shipById.m_mo5.position;
  const american = shipById.m_t11.position;
  return japanese && american ? japanese.clone().lerp(american, 0.5).setY(height) : null;
};

export function addDistanceLabels() {
  addLabel({
    id: 'NEAR',
    name: '最接近 約130km',
    className: 'us key',
    target: { measure: betweenCarriers(300), from: 71, to: 76.6 },
  });
  addLabel({
    id: 'GAP',
    name: '距離 約390km',
    className: 'us key',
    target: { measure: betweenCarriers(2600), from: 173.4, to: 185 },
  });
}
