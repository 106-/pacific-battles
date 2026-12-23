/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';
import { shoreDistance } from './world/coast.js';

const at = (longitude, latitude) => () => fromLonLat(longitude, latitude, 0);

/** 舞台ごとの、海図の上での場所 */
const locations = {
  landing: at(125.05, 11.1),
  submarines: at(117, 9.2),
  palawan: at(117.2, 9.4),
  princeton: at(123.6, 15.4),
  sibuyan: at(122.4, 12.9),
  musashi: at(122.55, 13.1),
  torpedoBoats: at(125.2, 9.95),
  destroyerAttack: at(125.33, 10.15),
  battleLine: at(125.35, 10.35),
  nachiCollision: at(125.33, 10.2),
  samarContact: at(126.45, 11.75),
  samarCharge: at(126.35, 11.6),
  gambierBay: at(126.2, 11.45),
  kamikaze: at(126.1, 11.2),
  enganoStrike: at(126.1, 19),
  zuikaku: at(125.85, 19.35),
  kuritaTurn: at(126, 11.6),
};

export const createMap = ({ images }) =>
  createCampaignMap({
    charts: { chart: { image: images.chartC, west: -48000, north: 47000, width: 98000, height: 86600 } },
    chartFor: () => 'chart',
    shade: 0.28,
    fleets,
    smallFleets: /^(lst|cve|myoko)/,
    locations,
    fromLonLat,
    shoreDistance,
  });
