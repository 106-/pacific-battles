/* 右上の位置図 */
import { createCampaignMap } from '../../shared/player/campaign-map.js';
import { shipById } from '../../shared/show/ships.js';
import { fleets } from './fleets.js';
import { fromLonLat } from './geography.js';
import { shoreDistance } from './world/coast.js';

const at = (longitude, latitude) => () => fromLonLat(longitude, latitude, 0);
/** 海図の上の部隊が、いまいるところ */
const fleetAt = (id) => () => shipById['m_' + id].position;

const LUNGA = at(160.02, -9.38);
const SAVO_SOUND = at(159.88, -9.2);

/** 舞台ごとの、海図の上での場所 */
const locations = {
  airRaid: LUNGA,
  muster: LUNGA,
  voyage: fleetAt('abe'),
  squall: fleetAt('abe'),
  column: SAVO_SOUND,
  crossing: SAVO_SOUND,
  searchlight: SAVO_SOUND,
  melee: SAVO_SOUND,
  barton: SAVO_SOUND,
  yudachi: SAVO_SOUND,
  aftermath: SAVO_SOUND,
  hieiDay: at(159.75, -9),
  juneau: at(161.1, -10.5),
  bombardment: LUNGA,
  airfield: LUNGA,
  kinugasa: at(157.2, -8.75),
  convoy: fleetAt('tan'),
  kondo: fleetAt('kon'),
  lee: fleetAt('lee'),
  savo: at(159.78, -9.17),
  southDakota: at(159.72, -9.17),
  duel: at(159.66, -9.16),
  escape: at(159.5, -9.08),
  capsizing: at(159.7, -9.08),
  beached: at(159.88, -9.36),
  ironBottom: SAVO_SOUND,
};

export const createMap = ({ images }) =>
  createCampaignMap({
    charts: { chart: { image: images.chartC, west: -26000, north: 26000, width: 72000, height: 63600 } },
    chartFor: () => 'chart',
    shade: 0.24,
    fleets,
    smallFleets: /^jpcargo|^cargo/,
    locations,
    fromLonLat,
    shoreDistance,
  });
