/* 砲撃と、空中戦の機銃 */
import { createFighterGuns } from '../../shared/show/attacks.js';
import { createGunfire } from '../../shared/show/gunfire.js';

export const { random, fireSalvo, addCollectedSalvos } = createGunfire(619, {
  flightTime: 2,
  apex: 260,
  scatter: 160,
  flashSize: 85,
  strength: 0.6,
});
/** 戦闘機の射撃。list の中身は shared/show/attacks.js を参照 */
export const addFighterGuns = createFighterGuns(random);
