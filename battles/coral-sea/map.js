/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { shipById } from '../../shared/show/ships.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';

const fleetAt = (id) => () => shipById['m_' + id].position;

/** 舞台ごとの、海図の上での場所 */
const locations = {
  tulagi: () => fromLonLat(160.15, -9.1),
  neosho: () => fromLonLat(158.05, -16.1),
  shoho: () => fromLonLat(152.92, -10.48),
  cruisers: () => fromLonLat(151.7, -12),
  dusk: fleetAt('t17'),
  shokaku: fleetAt('mo5'),
  lexington: fleetAt('t17'),
  explosions: fleetAt('t11'),
  sinking: () => fromLonLat(155.58, -15.25),
};

export const createMap = ({ images, shoreDistance }) =>
  createCampaignMap({
    charts: { chart: { image: images.chartC, west: -50000, north: 48000, width: 102000, height: 90000 } },
    chartFor: () => 'chart',
    shade: 0.28,
    fleets,
    smallFleets: /^(jpcargo|jpmine|neosho|australia)/,
    locations,
    fromLonLat,
    shoreDistance,
  });
