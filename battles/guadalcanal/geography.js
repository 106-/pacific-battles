/* 海図の座標。1度をほぼ実際の縦横比で縮めている */
import { pos } from '../../shared/math.js';

const CENTER = { longitude: 157.6, latitude: -7.6 };
const UNITS_PER_DEGREE = { longitude: 9910, latitude: 10000 };

/** カメラ割り用の [東, 北, 高さ]。南緯は負の数で書く */
export const chart = (longitude, latitude, height = 0) => [
  (longitude - CENTER.longitude) * UNITS_PER_DEGREE.longitude,
  (latitude - CENTER.latitude) * UNITS_PER_DEGREE.latitude,
  height,
];

export const fromLonLat = (longitude, latitude, height) => pos(...chart(longitude, latitude, height));
