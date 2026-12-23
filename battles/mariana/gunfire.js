/* 砲撃と、空中戦の機銃。艦砲の閃光と砲弾は舞台ごとにためておき、最後にまとめて描画用の形にする */
import { createRandom } from '../../shared/math.js';
import { planePose } from '../../shared/show/aircraft.js';
import { addBlast } from '../../shared/show/attacks.js';
import { offsetFrom, poseAt } from '../../shared/show/ships.js';
import { addMuzzleFlashes, addShells } from '../../shared/world/effects/lights-and-fire.js';

/** 弾着の散らばりに使う乱数。呼ぶ順序で弾着が決まる */
export const random = createRandom(619);
const scattered = (width) => (random() - 0.5) * width;

/** 舞台 → {flashes, shells} */
const salvos = new Map();

/** 斉射。target に弾が届くのは time + flightTime */
export function fireSalvo(stage, ship, target, time, { shells = 6, flightTime = 2, apex = 260, scatter = 160 } = {}) {
  if (!salvos.has(stage)) salvos.set(stage, { flashes: [], shells: [] });
  const salvo = salvos.get(stage);
  const pose = poseAt(ship, time);
  [55, -50].forEach((turret, i) => {
    const muzzle = offsetFrom(pose, turret, 0, 17);
    muzzle.addScaledVector(target.clone().sub(muzzle).setY(0).normalize(), 22);
    salvo.flashes.push([muzzle, time, 85]);
    if (i === 0) addBlast(stage, muzzle, time, 0.6, true);
    for (let shell = 0; shell < shells / 2; shell++) {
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

/**
 * 戦闘機の射撃。list は [撃つ飛行, 編隊の番号, 撃たれる飛行, 編隊の番号, 始, 終] の並び
 */
export function addFighterGuns(stage, list) {
  const bullets = [];
  for (const [attacker, index, target, targetIndex, t0, t1] of list)
    for (let time = t0; time < t1; time += 0.05) {
      const muzzle = planePose(attacker, time, index);
      const wing = new THREE.Vector3(3, 0, 4.4 * (bullets.length % 2 ? 1 : -1)).multiplyScalar(attacker.scale);
      const from = muzzle.position.clone().add(wing.applyQuaternion(muzzle.quaternion));
      const aim = planePose(target, time + 0.22, targetIndex).position;
      const to = from
        .clone()
        .lerp(aim, 1.5)
        .add(new THREE.Vector3(scattered(16), scattered(16), scattered(16)));
      bullets.push([from, to, time, time + 0.33, 0]);
    }
  addShells(stage, bullets, [4.4, 2.6, 0.9]);
}
