import { addFleets } from '../../../shared/show/fleets.js';
import { fleets } from '../fleets.js';
import { fromLonLat } from '../geography.js';
import { buildAkagi } from './akagi.js';
import { buildAmericanLaunch } from './american-launch.js';
import { buildArashi } from './arashi.js';
import { buildChart } from './chart.js';
import { buildCollision } from './collision.js';
import { buildConvoy } from './convoy.js';
import { buildDiveBombers } from './dive-bombers.js';
import { buildHammann } from './hammann.js';
import { buildHangar } from './hangar.js';
import { buildHiryuAdrift } from './hiryu-adrift.js';
import { buildHiryu } from './hiryu.js';
import { buildIsland } from './island.js';
import { buildLandBasedAttack } from './land-based-attack.js';
import { buildLaunch } from './launch.js';
import { buildLifeboats } from './lifeboats.js';
import { buildMikuma } from './mikuma.js';
import { buildSunset } from './sunset.js';
import { buildTorpedoSquadrons } from './torpedo-squadrons.js';
import { buildYorktownBombed } from './yorktown-bombed.js';
import { buildYorktownTorpedoed } from './yorktown-torpedoed.js';

/** 揺れの位相や粒の形が作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  addFleets(fleets, { fromLonLat, lastHour: 330, routeWidth: 230 });
  buildChart();
  buildConvoy();
  buildLaunch();
  buildIsland();
  buildHangar();
  buildLandBasedAttack();
  buildAmericanLaunch();
  buildTorpedoSquadrons();
  buildArashi();
  buildDiveBombers();
  buildYorktownBombed();
  buildYorktownTorpedoed();
  buildHiryu();
  buildSunset();
  buildAkagi();
  buildHiryuAdrift();
  buildCollision();
  buildMikuma();
  buildHammann();
  buildLifeboats();
}
