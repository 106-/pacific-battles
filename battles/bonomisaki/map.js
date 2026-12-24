/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { shipById } from '../../shared/show/ships.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';
import { shoreDistance } from './world/coast.js';

const at = (longitude, latitude) => () => fromLonLat(longitude, latitude, 0);
/** 海図の上の部隊が、いまいるところ */
const fleetAt = (id) => () => shipById['m_' + id].position;

const YAMATO = fleetAt('yam');
const CARRIERS = fleetAt('car');
const WRECK = at(128.07, 30.72);
const SASEBO = at(129.7, 33.12);

/** 舞台ごとの、海図の上での場所 */
const locations = {
  anchorage: YAMATO,
  sortie: YAMATO,
  channel: YAMATO,
  submarines: YAMATO,
  ring: YAMATO,
  straggler: at(129.1, 31.08),
  launch: CARRIERS,
  battleships: CARRIERS,
  strikeForce: at(129.2, 29.4),
  firstWave: YAMATO,
  yahagi: YAMATO,
  hamakaze: YAMATO,
  asashimo: at(128.95, 31.1),
  suzutsuki: YAMATO,
  listing: YAMATO,
  yahagiSinking: YAMATO,
  lastTurn: YAMATO,
  capsizing: WRECK,
  survivors: WRECK,
  scuttling: WRECK,
  astern: at(128.8, 31.9),
  sasebo: SASEBO,
  remnants: SASEBO,
  seabed: WRECK,
};

export const createMap = ({ images }) =>
  createCampaignMap({
    charts: { chart: { image: images.chartC, west: -46000, north: 48000, width: 106000, height: 93600 } },
    chartFor: () => 'chart',
    shade: 0.24,
    fleets,
    smallFleets: /^(akizuki|cargo)/,
    locations,
    fromLonLat,
    shoreDistance,
  });
