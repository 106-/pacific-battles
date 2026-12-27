/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { shipById } from '../../shared/show/ships.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';

const at = (longitude, latitude) => () => fromLonLat(longitude, latitude, 0);
/** 海図の上の部隊が、いまいるところ */
const fleetAt = (id) => () => shipById['m_' + id].position;

const HORNET = fleetAt('hor');
const ENTERPRISE = fleetAt('ent');
const MAIN_BODY = fleetAt('nag');

/** 舞台ごとの、海図の上での場所 */
const locations = {
  lone: HORNET,
  nagumo: MAIN_BODY,
  junyoCruise: fleetAt('jun'),
  vanguard: fleetAt('abe'),
  rendezvous: HORNET,
  nightBomb: MAIN_BODY,
  search: at(165.6, -8.2),
  launch: MAIN_BODY,
  secondLaunch: MAIN_BODY,
  zuiho: MAIN_BODY,
  usLaunch: HORNET,
  crossing: at(165.4, -8.2),
  hornet: HORNET,
  shokaku: MAIN_BODY,
  chikuma: fleetAt('abe'),
  porter: ENTERPRISE,
  enterprise: ENTERPRISE,
  smith: ENTERPRISE,
  junyo: fleetAt('jun'),
  lowCloud: ENTERPRISE,
  tow: HORNET,
  scuttle: HORNET,
  finalNight: HORNET,
  returning: MAIN_BODY,
};

export const createMap = ({ images }) =>
  createCampaignMap({
    charts: { chart: { image: images.chartC, west: -59000, north: 56000, width: 118000, height: 104200 } },
    chartFor: () => 'chart',
    shade: 0.24,
    fleets,
    smallFleets: /^kongo$/,
    locations,
    fromLonLat,
    shoreDistance: () => -900,
  });
