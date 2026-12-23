import { addFleets } from '../../../shared/show/fleets.js';
import { fleets } from '../fleets.js';
import { fromLonLat } from '../geography.js';
import { buildChart } from './chart.js';
import { buildCruisers } from './cruisers.js';
import { buildDusk } from './dusk.js';
import { buildExplosions } from './explosions.js';
import { buildLexington } from './lexington.js';
import { buildNeosho } from './neosho.js';
import { buildShoho } from './shoho.js';
import { buildShokaku } from './shokaku.js';
import { buildSinking } from './sinking.js';
import { buildTulagi } from './tulagi.js';

/** 揺れの位相や粒の形が作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  addFleets(fleets, { fromLonLat, lastHour: 252 });
  buildChart();
  buildTulagi();
  buildNeosho();
  buildShoho();
  buildCruisers();
  buildDusk();
  buildShokaku();
  buildLexington();
  buildExplosions();
  buildSinking();
}
