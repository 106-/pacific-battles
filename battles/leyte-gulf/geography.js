/* 海図の座標。1度をほぼ実際の縦横比で縮めている */
import { pos } from '../../shared/math.js';

const CENTER = { longitude: 122.5, latitude: 13 };

/** カメラ割り用の [東, 北, 高さ] */
export const chart = (longitude, latitude, height = 0) => [
  (longitude - CENTER.longitude) * 5000,
  (latitude - CENTER.latitude) * 5097,
  height,
];

export const fromLonLat = (longitude, latitude, height) => pos(...chart(longitude, latitude, height));
