import { addFleets } from '../../../shared/show/fleets.js';
import { fleets } from '../fleets.js';
import { fromLonLat } from '../geography.js';
import { addCollectedSalvos } from '../gunfire.js';
import { buildAirRaid } from './air-raid.js';
import { buildAirfield } from './airfield.js';
import { buildChart } from './chart.js';
import { buildDaylight } from './daylight.js';
import { buildDestroyers } from './destroyers.js';
import { buildFirstNightApproach } from './first-night-approach.js';
import { buildMelee } from './melee.js';
import { buildSearchlight } from './searchlight.js';
import { buildSecondNight } from './second-night.js';

/** 揺れの位相、粒の形、弾着の散らばりが作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  addFleets(fleets, { fromLonLat, lastHour: 330, routeWidth: 240 });
  buildChart();
  buildAirRaid();
  buildFirstNightApproach();
  buildSearchlight();
  buildMelee();
  buildDestroyers();
  buildDaylight();
  buildAirfield();
  buildSecondNight();
  addCollectedSalvos();
}
