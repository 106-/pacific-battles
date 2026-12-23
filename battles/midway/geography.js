/* 海図と島の座標 */
import { pos } from '../../shared/math.js';

/** 海図ごとの、原点の経緯度と1度あたりの長さ [東西, 南北] */
const CHARTS = {
  chart: { longitude: 169, latitude: 33, scale: [1350, 1592] }, // 北太平洋の全体
  midwayChart: { longitude: 181.6, latitude: 30.3, scale: [10600, 12280] }, // ミッドウェー周辺
};
const ISLAND = { longitude: 182.645, latitude: 28.222, scale: [98100, 110800] }; // 実寸（メートル）

const project = ({ longitude, latitude, scale }, east, north) => [
  (east - longitude) * scale[0],
  (north - latitude) * scale[1],
];

/** カメラ割り用の [東, 北, 高さ] */
export const chart = (longitude, latitude, height = 0) => [...project(CHARTS.chart, longitude, latitude), height];
export const midwayChart = (longitude, latitude, height = 0) => [
  ...project(CHARTS.midwayChart, longitude, latitude),
  height,
];

export const fromLonLat = (longitude, latitude, height, chartName) =>
  pos(...project(CHARTS[chartName], longitude, latitude), height);

/** 島の地形の上の [東, 北] */
export const fromIslandLonLat = (longitude, latitude) => project(ISLAND, longitude, latitude);
