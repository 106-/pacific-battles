import { buildReturnFlight, buildZeroPatrol } from './air-cover.js';
import { buildAntiAircraft } from './anti-aircraft.js';
import { buildArizona } from './arizona.js';
import { buildDryDock } from './dry-dock.js';
import { buildFordIsland } from './ford-island.js';
import { buildHarbor } from './harbor.js';
import { buildIsland } from './island.js';
import { buildLevelBombing } from './level-bombing.js';
import { buildNevada } from './nevada.js';
import { buildOpenSea } from './open-sea.js';
import { buildShotDown } from './shot-down.js';
import { buildTorpedoAttack } from './torpedo-attack.js';
import { buildWard } from './ward.js';

/** 揺れの位相や曳光弾の向きが作る順に決まるため、順序を変えると絵が変わる */
export function buildScenes() {
  buildOpenSea();
  buildWard();
  buildIsland();
  buildHarbor();
  buildFordIsland();
  buildTorpedoAttack();
  buildZeroPatrol();
  buildLevelBombing();
  buildArizona();
  buildAntiAircraft();
  buildNevada();
  buildShotDown();
  buildDryDock();
  buildReturnFlight();
}
