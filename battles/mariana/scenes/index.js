import { addFleets } from '../../../shared/show/fleets.js';
import { fleets } from '../fleets.js';
import { fromLonLat } from '../geography.js';
import { addCollectedSalvos } from '../gunfire.js';
import { buildAirBattle } from './air-battle.js';
import { buildBattleLine } from './battle-line.js';
import { buildCarriers } from './carriers.js';
import { buildChart } from './chart.js';
import { buildHiyo } from './hiyo.js';
import { buildLaunch } from './launch.js';
import { buildNight } from './night.js';
import { buildOzawaFleet } from './ozawa-fleet.js';
import { buildPursuit } from './pursuit.js';
import { buildSaipan } from './saipan.js';
import { buildShokaku } from './shokaku.js';
import { buildTaiho } from './taiho.js';
import { buildTaskForce } from './task-force.js';
import { buildVanguard } from './vanguard.js';
import { buildZuikaku } from './zuikaku.js';

/** 揺れの位相、粒の形、弾着の散らばりが作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  addFleets(fleets, { fromLonLat, lastHour: 330, routeWidth: 230 });
  buildChart();
  buildSaipan();
  buildOzawaFleet();
  buildTaskForce();
  buildVanguard();
  buildLaunch();
  buildAirBattle();
  buildBattleLine();
  buildCarriers();
  buildShokaku();
  buildTaiho();
  buildZuikaku();
  buildPursuit();
  buildHiyo();
  buildNight();
  addCollectedSalvos();
}
