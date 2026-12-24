/* レーダーの電波を表す、海面を広がる輪 */
import { positionOn } from '../../shared/show/ships.js';
import { onStageFrame } from '../../shared/show/stage.js';

/** ship から interval 秒ごとに輪を出す。radius まで広がって消える */
export function addRadarPulses(ship, t0, t1, { interval = 1.3, life = 2.6, radius = 2600 } = {}) {
  const geometry = new THREE.RingGeometry(0.985, 1, 128).rotateX(-Math.PI / 2);
  for (let start = t0; start < t1; start += interval) {
    const material = new THREE.MeshBasicMaterial({
      color: '#7ff0b0',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.frustumCulled = false;
    ring.renderOrder = 3;
    ring.position.copy(positionOn(ship, start, 0, 0, 5));
    ship.stage.add(ring);
    onStageFrame(ship.stage, (time) => {
      const progress = (time - start) / life;
      ring.visible = progress > 0 && progress < 1;
      ring.scale.setScalar(Math.max(progress, 0.01) * radius);
      material.opacity = 0.5 * (1 - progress);
    });
  }
}
