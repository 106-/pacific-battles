/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { shipById } from '../../shared/show/ships.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';
import { shoreDistance } from './world/coast.js';

const at = (longitude, latitude) => () => fromLonLat(longitude, latitude, 0);

/** 海図の上の小沢艦隊が、いまいるところ */
const ozawaFleet = () => shipById.m_oza.position;

/** 舞台ごとの、海図の上での場所 */
const locations = {
  saipan: at(145.7, 15.17),
  ozawa: ozawaFleet,
  taskForce: at(143.6, 14.6),
  vanguard: at(139.4, 12.9),
  launch: at(137.1, 12.4),
  airBattle: at(142.4, 13.9),
  battleLine: at(143.6, 14),
  carriers: at(144.2, 14.1),
  shokaku: at(137.7, 11.9),
  taiho: at(137.9, 12.1),
  zuikaku: ozawaFleet,
  pursuit: at(138.6, 14.4),
  hiyo: at(132.6, 16.3),
  night: at(138.2, 14.7),
};

export const createMap = ({ images }) =>
  createCampaignMap({
    charts: { chart: { image: images.chartC, west: -58000, north: 52000, width: 118000, height: 104200 } },
    chartFor: () => 'chart',
    shade: 0.24,
    fleets,
    smallFleets: /^lst/,
    locations,
    fromLonLat,
    shoreDistance,
  });
