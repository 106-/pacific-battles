/* 海図の座標。1度をほぼ実際の縦横比で縮めている */
import { pos } from '../../shared/math.js';

const CENTER = { longitude: 130, latitude: 29.9 };
const UNITS_PER_DEGREE = { longitude: 8670, latitude: 10000 };

/** カメラ割り用の [東, 北, 高さ] */
export const chart = (longitude, latitude, height = 0) => [
  (longitude - CENTER.longitude) * UNITS_PER_DEGREE.longitude,
  (latitude - CENTER.latitude) * UNITS_PER_DEGREE.latitude,
  height,
];

export const fromLonLat = (longitude, latitude, height) => pos(...chart(longitude, latitude, height));
