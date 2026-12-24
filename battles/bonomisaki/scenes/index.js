import { addFleets } from '../../../shared/show/fleets.js';
import { fleets } from '../fleets.js';
import { fromLonLat } from '../geography.js';
import { addCollectedSalvos } from '../gunfire.js';
import { buildAftermath } from './aftermath.js';
import { buildCarriers } from './carriers.js';
import { buildChart } from './chart.js';
import { buildEastChinaSea } from './east-china-sea.js';
import { buildFirstWave } from './first-wave.js';
import { buildSeabed } from './seabed.js';
import { buildSecondWave } from './second-wave.js';
import { buildSortie } from './sortie.js';
import { buildSuzutsuki } from './suzutsuki.js';
import { buildYahagi } from './yahagi.js';
import { buildYamatoLost } from './yamato-lost.js';

/** 揺れの位相、粒の形、弾着の散らばりが作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  addFleets(fleets, { fromLonLat, lastHour: 200, routeWidth: 240 });
  buildChart();
  buildSortie();
  buildEastChinaSea();
  buildCarriers();
  buildFirstWave();
  buildYahagi();
  buildSecondWave();
  buildYamatoLost();
  buildAftermath();
  buildSuzutsuki();
  buildSeabed();
  addCollectedSalvos();
}
