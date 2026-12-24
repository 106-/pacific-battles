/* 地名と注記の名札 */
import { pos } from '../../shared/math.js';
import { addLabel } from '../../shared/player/labels.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 舞台, 大きく出すか] */
const onChart = [
  ['沖縄本島', 127.95, 26.6, 700, 'chart', true],
  ['九州', 130.9, 32.4, 1900, 'chart', true],
  ['四国', 133.4, 33.7, 1900, 'chart', true],
  ['徳山', 131.8, 34.05, 500, 'chart'],
  ['豊後水道', 132.2, 32.95, 300, 'chart'],
  ['大隅海峡', 130.75, 30.95, 300, 'chart'],
  ['奄美大島', 129.4, 28.3, 600, 'chart'],
  ['佐世保', 129.75, 33.2, 500, 'chart'],
  ['東シナ海', 126.6, 30.2, 300, 'chart', true],
];

/** [名前, 東, 北, 高さ, 地形, 大きく出すか] */
const onCoast = [
  ['徳山', -4200, 8600, 120, 'tokuyama', true],
  ['大津島', -7300, 1900, 170, 'tokuyama'],
  ['黒髪島', -4400, 5000, 260, 'tokuyama'],
  ['笠戸島', 3000, -5000, 300, 'tokuyama'],
  ['佐世保港', 8200, 5600, 260, 'sasebo', true],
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

export function addNotes() {
  const note = (id, name, measure, from, to, side = 'us') =>
    addLabel({ id, name, className: `${side} key`, target: { measure, from, to } });
  note('KMK', '特攻機', () => fromLonLat(129.6, 29.4, 2600), 12.5, 22.4, 'jp');
  note('PLN', '計画された道のり 約1,000km', () => fromLonLat(129.1, 30.2, 900), 26.5, 33.4, 'jp');
  note('WRK', '大和が沈んだ場所', () => fromLonLat(128.07, 30.72, 700), 397.7, 449, 'jp');
}
