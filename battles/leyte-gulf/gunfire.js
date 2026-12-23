/* 砲撃。閃光と砲弾は舞台ごとにためておき、最後にまとめて描画用の形にする */
import { createRandom } from '../../shared/math.js';
import { addBlast } from '../../shared/show/attacks.js';
import { offsetFrom, poseAt } from '../../shared/show/ships.js';
import { addMuzzleFlashes, addShells } from '../../shared/world/effects/lights-and-fire.js';
import { addSplash } from '../../shared/world/effects/smoke-and-water.js';

/** 砲撃の散らばりに使う乱数。呼ぶ順序で弾着が決まる */
export const random = createRandom(12345);
const scattered = (width) => (random() - 0.5) * width;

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

/** 舞台 → {flashes, shells} */
const salvos = new Map();

/**
 * 斉射。target に弾が届くのは time + flightTime
 * options: shells（弾数）, flightTime, apex（弾道の高さ）, scatter（散らばりの幅）,
 *   turrets（砲塔の前後位置）, gunHeight, gunLength, flashSize, strength（音の強さ）, isBright（まわりを照らす）
 */
export function fireSalvo(stage, ship, target, time, options = {}) {
  const { shells = 6, flightTime = 1.6, apex = 240, scatter = 70, turrets = [55, -50] } = options;
  const { gunHeight = 17, gunLength = 22, flashSize = 70, strength = 0.5, isBright = false } = options;
  if (!salvos.has(stage)) salvos.set(stage, { flashes: [], shells: [] });
  const salvo = salvos.get(stage);
  const pose = poseAt(ship, time);
  turrets.forEach((turret, i) => {
    const muzzle = offsetFrom(pose, turret, 0, gunHeight);
    const direction = target.clone().sub(muzzle).setY(0).normalize();
    muzzle.addScaledVector(direction, gunLength);
    salvo.flashes.push([muzzle, time, flashSize]);
    if (i === 0) addBlast(stage, muzzle, time, strength, !isBright);
    for (let shell = 0; shell < Math.ceil(shells / turrets.length); shell++) {
      const landing = target.clone().add(new THREE.Vector3(scattered(scatter), 0, scattered(scatter)));
      const start = muzzle.clone().add(new THREE.Vector3(scattered(4), 0, scattered(4)));
      const firedAt = time + random() * 0.12;
      salvo.shells.push([start, landing, firedAt, time + flightTime + random() * 0.12, apex]);
    }
  });
}

/** ためた砲撃を舞台に加える。すべての場面を組み立てたあとに1回呼ぶ */
export function addCollectedSalvos() {
  for (const [stage, { flashes, shells }] of salvos) {
    addMuzzleFlashes(stage, flashes);
    addShells(stage, shells);
  }
}
