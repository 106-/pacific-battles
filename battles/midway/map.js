/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';
import { shoreDistance } from './world/coast.js';

const at = (longitude, latitude) => () => fromLonLat(longitude, latitude, 0, 'midwayChart');

/** 舞台ごとの、海図の上での場所 */
const locations = {
  convoy: at(174.2, 26.9),
  launch: at(179.9, 30.95),
  island: at(182.63, 28.22),
  hangar: at(180.5, 30.45),
  landBasedAttack: at(180.6, 30.35),
  americanLaunch: at(183.8, 31.75),
  torpedoSquadrons: at(180.8, 30.25),
  arashi: at(180.9, 30.0),
  diveBombers: at(180.72, 30.5),
  yorktownBombed: at(183.5, 30.95),
  yorktownTorpedoed: at(183.5, 30.85),
  hiryu: at(180.75, 31.45),
  sunset: at(180.7, 30.5),
  akagi: at(180.75, 30.55),
  hiryuAdrift: at(179.6, 31.7),
  collision: at(180.9, 28.55),
  mikuma: at(176.6, 28.9),
  hammann: at(183.45, 30.72),
  yorktownSinking: at(183.43, 30.6),
};

export const createMap = ({ images }) =>
  createCampaignMap({
    charts: {
      chart: { image: images.chartC, west: -60000, north: 46000, width: 120000, height: 106000 },
      midwayChart: { image: images.midwayChartC, west: -58000, north: 50000, width: 120000, height: 106000 },
    },
    chartFor: (stageName) => (stageName === 'chart' ? 'chart' : 'midwayChart'),
    shade: 0.22,
    fleets,
    smallFleets: /^(jpcargo|myoko|mikuma)/,
    locations,
    fromLonLat,
    shoreDistance,
  });
