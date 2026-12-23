/* 海図の座標。1度をほぼ実際の縦横比で縮めている */
import { pos } from '../../shared/math.js';

const CENTER = { longitude: 153, latitude: -11.5 };

/** カメラ割り用の [東, 北, 高さ] */
export const chart = (longitude, latitude, height = 0) => [
  (longitude - CENTER.longitude) * 5454,
  (latitude - CENTER.latitude) * 5530,
  height,
];

export const fromLonLat = (longitude, latitude, height) => pos(...chart(longitude, latitude, height));
