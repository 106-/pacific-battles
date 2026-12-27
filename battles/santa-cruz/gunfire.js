/* 砲撃と、空中戦の機銃 */
import { createFighterGuns } from '../../shared/show/attacks.js';
import { createGunfire } from '../../shared/show/gunfire.js';

export const { random, fireSalvo, addCollectedSalvos } = createGunfire(1026, {
  shells: 4,
  flightTime: 1.4,
  apex: 60,
  scatter: 90,
  turrets: [34, -32],
  gunHeight: 8,
  gunLength: 8,
  flashSize: 38,
  strength: 0.35,
});
/** 戦闘機の射撃。list の中身は shared/show/attacks.js を参照 */
export const addFighterGuns = createFighterGuns(random);
