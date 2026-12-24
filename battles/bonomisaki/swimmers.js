/* 海に投げ出された人たちと、浮かぶ木片。波に合わせて上下する */
import { createRandom } from '../../shared/math.js';
import { ModelBuilder } from '../../shared/models/geometry.js';
import { onStageFrame } from '../../shared/show/stage.js';
import { shipMaterial } from '../../shared/world/materials.js';
import { uniforms } from '../../shared/world/uniforms.js';

function swimmerGeometry() {
  const shape = new ModelBuilder();
  shape.cylinder(0, 0.04, 0, 0.12, 0.2, '#8a6b54', { sides: 9, topRadius: 0.11 }); // 顔
  shape.cylinder(-0.02, 0.2, 0, 0.13, 0.1, '#1d1917', { sides: 9, topRadius: 0.07 }); // 髪
  shape.box(-0.1, -0.14, 0, 0.24, 0.15, 0.46, '#5f5c49', { taper: 0.7 }); // 肩
  shape.tube([0.02, -0.04, 0.2], [0.42, 0.02, 0.26], 0.05, '#5f5c49', 6); // 腕
  shape.tube([0.02, -0.04, -0.2], [0.4, 0, -0.3], 0.05, '#5f5c49', 6);
  return shape.build().solid;
}

function plankGeometry() {
  const shape = new ModelBuilder();
  shape.box(0, -0.06, 0, 1.7, 0.12, 0.22, '#4f412d');
  return shape.build().solid;
}

/**
 * center のまわりに浮かべる。seed は散らばりの種
 * options: count（人数）, spread（広がり）, from（現れる時刻）
 */
export function addSwimmers(stage, center, seed, { count = 60, spread = 60, from = 0 } = {}) {
  const random = createRandom(seed);
  const addFloating = (geometry, total, height) => {
    const spots = Array.from({ length: total }, () => {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * spread;
      return {
        x: Math.cos(angle) * distance,
        z: Math.sin(angle) * distance,
        turn: random() * 6.3,
        phase: random() * 6.3,
      };
    });
    const mesh = new THREE.InstancedMesh(geometry, shipMaterial, total);
    mesh.frustumCulled = false;
    stage.add(mesh);
    const placer = new THREE.Object3D();
    onStageFrame(stage, (time) => {
      mesh.visible = time >= from;
      const clock = uniforms.clock.value;
      spots.forEach(({ x, z, turn, phase }, i) => {
        placer.position.set(center.x + x, height + Math.sin(clock * 0.9 + phase) * 0.12, center.z + z);
        placer.rotation.set(Math.sin(clock * 0.7 + phase) * 0.08, turn, Math.cos(clock * 0.8 + phase) * 0.1);
        placer.scale.setScalar(1.35);
        placer.updateMatrix();
        mesh.setMatrixAt(i, placer.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
  addFloating(swimmerGeometry(), count, 0.42);
  addFloating(plankGeometry(), Math.round(count * 0.3), 0.42);
}
