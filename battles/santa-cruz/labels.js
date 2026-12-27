/* 地名と注記の名札 */
import { addLabel } from '../../shared/player/labels.js';
import { shipById } from '../../shared/show/ships.js';
import { fromLonLat } from './geography.js';

/** [名前, 東経, 緯度, 高さ, 大きく出すか] */
const onChart = [
  ['ガダルカナル島', 160.15, -9.62, 1900, true],
  ['ソロモン諸島', 159.3, -8.1, 900, true],
  ['サンタクルーズ諸島', 166, -10.72, 700, true],
  ['南太平洋', 166.4, -6.2, 200, true],
  ['マライタ島', 161, -9, 1100],
  ['サンクリストバル島', 161.8, -10.6, 1000],
];

export const places = () =>
  onChart.map(([name, longitude, latitude, height, isBig]) => [
    name,
    fromLonLat(longitude, latitude, height),
    'chart',
    isBig,
  ]);

/** 海図の上の二つの部隊のあいだ */
const between = (first, second) => () => {
  const from = shipById['m_' + first].position;
  const to = shipById['m_' + second].position;
  return from && to ? from.clone().lerp(to, 0.5).setY(900) : null;
};

export function addNotes() {
  const note = (id, name, measure, from, to) =>
    addLabel({ id, name, className: 'us key', target: { measure, from, to } });
  const at =
    (longitude, latitude, height = 500) =>
    () =>
      fromLonLat(longitude, latitude, height);
  note('AIR', '米軍が奪った飛行場', at(160.05, -9.43, 700), 3.6, 36.2);
  note('SAR', '8月31日 サラトガ 魚雷命中', at(164.3, -10.57), 15.4, 19);
  note('WSP', '9月15日 ワスプ 沈没', at(164.13, -12.42), 17.2, 19);
  note('VAN', '主力の前 約100km', between('nag', 'abe'), 56.2, 62);
  note('DST', '両軍のあいだ 約370km', between('nag', 'hor'), 96.4, 104.2);
  note('NXT', '11月12日〜 第三次ソロモン海戦', at(159.75, -9.05, 900), 522.4, 531);
}
