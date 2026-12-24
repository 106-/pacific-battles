/* 砲撃の道具。乱数は呼ぶ順に使う */
import { createGunfire } from '../../shared/show/gunfire.js';

export const { random, fireSalvo, addCollectedSalvos } = createGunfire(1945);
