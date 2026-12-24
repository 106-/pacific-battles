/* 砲撃と、空中戦の機銃 */
import { planePose } from '../../shared/show/aircraft.js';
import { createGunfire } from '../../shared/show/gunfire.js';
import { addShells } from '../../shared/world/effects/lights-and-fire.js';

export const { random, fireSalvo, addCollectedSalvos } = createGunfire(619, {
  flightTime: 2,
  apex: 260,
  scatter: 160,
  flashSize: 85,
  strength: 0.6,
});
const scattered = (width) => (random() - 0.5) * width;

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
