/* 海図の座標。1度をほぼ実際の縦横比で縮めている */
import { pos } from '../../shared/math.js';

const CENTER = { longitude: 132.5, latitude: 13.5 };
const UNITS_PER_DEGREE = { longitude: 4025, latitude: 4140 };
/** 緯度1度は約110.6km */
export const UNITS_PER_KILOMETER = UNITS_PER_DEGREE.latitude / 110.6;

/** カメラ割り用の [東, 北, 高さ] */
export const chart = (longitude, latitude, height = 0) => [
  (longitude - CENTER.longitude) * UNITS_PER_DEGREE.longitude,
  (latitude - CENTER.latitude) * UNITS_PER_DEGREE.latitude,
  height,
];

export const fromLonLat = (longitude, latitude, height) => pos(...chart(longitude, latitude, height));
