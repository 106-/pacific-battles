/* 艦砲の斉射。閃光と砲弾は舞台ごとにためておき、最後にまとめて描画用の形にする */
import { createRandom } from '../math.js';
import { addMuzzleFlashes, addShells } from '../world/effects/lights-and-fire.js';
import { addBlast } from './attacks.js';
import { offsetFrom, poseAt } from './ships.js';

/**
 * 作品ごとの砲撃の道具を作る。seed は散らばりの乱数の種。乱数は呼ぶ順に使うので、呼ぶ順序で弾着が決まる
 *
 * defaults と fireSalvo の options:
 *   shells（弾数）, flightTime, apex（弾道の高さ）, scatter（散らばりの幅）, turrets（砲塔の前後位置）,
 *   gunHeight, gunLength, flashSize, strength（音の強さ）, isBright（まわりを照らす）
 */
export function createGunfire(seed, defaults = {}) {
  const random = createRandom(seed);
  const scattered = (width) => (random() - 0.5) * width;
  /** 舞台 → {flashes, shells} */
  const salvos = new Map();

  /** 斉射。target に弾が届くのは time + flightTime */
  function fireSalvo(stage, ship, target, time, options = {}) {
    const settings = { ...defaults, ...options };
    const { shells = 6, flightTime = 1.6, apex = 240, scatter = 70, turrets = [55, -50] } = settings;
    const { gunHeight = 17, gunLength = 22, flashSize = 70, strength = 0.5, isBright = false } = settings;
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
  function addCollectedSalvos() {
    for (const [stage, { flashes, shells }] of salvos) {
      addMuzzleFlashes(stage, flashes);
      addShells(stage, shells);
    }
  }

  return { random, fireSalvo, addCollectedSalvos };
}
