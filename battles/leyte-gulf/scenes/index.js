import { addFleets } from '../../../shared/show/fleets.js';
import { fleets } from '../fleets.js';
import { fromLonLat } from '../geography.js';
import { addCollectedSalvos } from '../gunfire.js';
import { buildChart } from './chart.js';
import { buildEngano } from './engano.js';
import { buildKamikaze } from './kamikaze.js';
import { buildKuritaTurn } from './kurita-turn.js';
import { buildLanding } from './landing.js';
import { buildPalawan } from './palawan.js';
import { buildPrinceton } from './princeton.js';
import { buildSamar } from './samar.js';
import { buildSibuyan } from './sibuyan.js';
import { buildSubmarines } from './submarines.js';
import { buildSurigao } from './surigao.js';

/** 揺れの位相、粒の形、弾着の散らばりが作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  addFleets(fleets, { fromLonLat, lastHour: 270, routeWidth: 230 });
  buildChart();
  buildLanding();
  buildSubmarines();
  buildPalawan();
  buildPrinceton();
  buildSibuyan();
  buildSurigao();
  buildSamar();
  buildKamikaze();
  buildEngano();
  buildKuritaTurn();
  addCollectedSalvos();
}
