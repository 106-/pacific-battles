/* 砲撃と、着弾の水柱 */
import { addBlast } from '../../shared/show/attacks.js';
import { createGunfire } from '../../shared/show/gunfire.js';
import { addSplash } from '../../shared/world/effects/smoke-and-water.js';

export const { random, fireSalvo, addCollectedSalvos } = createGunfire(12345);

/** 着弾の水柱の染料。艦ごとに色を変えて弾着を見分けた [明るい色, 暗い色] */
const DYES = {
  red: ['#bf8f88', '#8f5a55'],
  yellow: ['#c4b482', '#978453'],
  green: ['#8dab92', '#587a60'],
  purple: ['#9d95ad', '#6d6580'],
  blue: ['#8ba6b6', '#5b7a8c'],
  none: ['#aebbbe', '#8b9ba0'],
};

export function addShellSplash(stage, position, time, dye = 'none', height = 100, width = 1.15) {
  addSplash(stage, position.clone().setY(0), time, height, width, DYES[dye]);
  addBlast(stage, position, time, 0.7, true);
}
