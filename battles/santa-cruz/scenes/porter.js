/* 海に降りたアベンジャーと、救助中に魚雷を受けたポーター */
import { DEG } from '../../../shared/math.js';
import { aircraftModels } from '../../../shared/models/index.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { launchTorpedo } from '../../../shared/show/attacks.js';
import { addShip, addWakeAndTrail, poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { uniforms } from '../../../shared/world/uniforms.js';
import { addSkyClouds } from '../attack-parts.js';
import { addFleet, ENTERPRISE_FORCE } from '../ships.js';

const HIT_AT = 298.2;

export function buildPorter() {
  const stage = stages.porter;
  const porter = addShip(stage, 'POR', 'ddus2', {
    name: '駆逐艦 ポーター',
    side: 'us',
    labelHeight: 27,
    heading: 15,
    length: 106,
    fate: '航行不能',
    fateAt: 299.6,
    poses: poses([HIT_AT, 0, 0, 0], [300, 5, 1, 0.3], [304.5, 7, 2, 0.5]),
  });

  const ditched = positionOn(porter, 0, 24, 62);
  addFloating(stage, aircraftModels.tbf42N(), ditched, { scale: 1.25, height: 0.2, heading: 70, nose: -9, sink: 0.12 });
  addFloating(stage, raftGeometry(), positionOn(porter, 0, 34, 34), { scale: 1.3, height: 0.35, heading: 30 });
  addSmoke(stage, ditched.clone().setY(3), 286, 305, 0.22, {
    heat: 0,
    colA: '#cfd4d4',
    colB: '#aab2b4',
    count: 50,
    opacity: 0.45,
  });

  // 円を描くように走ってきた魚雷
  launchTorpedo(stage, positionOn(porter, 0, -120, 620), porter, -8, HIT_AT, 7.6, { halfBeam: 5.4, splashHeight: 105 });
  addSmoke(stage, positionOn(porter, 0, -8, 0, 12), HIT_AT + 0.4, 306, 0.9, {
    heat: 0.1,
    colA: '#d5d8d6',
    colB: '#8f9696',
    count: 240,
  });
  addOilSlick(stage, positionOn(porter, 0, -10, 6), 90, HIT_AT + 0.6, 400, 8);

  // そばで見守るショーと、先を行くエンタープライズの隊
  const shaw = addShip(stage, 'SHW', 'ddus', {
    name: '駆逐艦 ショー',
    side: 'us',
    labelHeight: 27,
    length: 106,
    path: straightPath(-500, 420, 10, 420),
    pathTime: [284, 308],
  });
  addWakeAndTrail(shaw, 106, 10.9, 284, 308);
  addFleet(stage, '1P', ENTERPRISE_FORCE, {
    at: [1100, 1900],
    heading: 100,
    distance: 380,
    period: [284, 308],
    without: ['U1'],
  });
  addSkyClouds(stage, [1500, 5200]);
}

/** 波に揺れて浮かぶもの。sink は1秒に沈む量 */
function addFloating(stage, geometry, position, { scale, height, heading, nose = 0, sink = 0 }) {
  const mesh = new THREE.Mesh(geometry, shipMaterial);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  stage.add(mesh);
  onStageFrame(stage, (time) => {
    const clock = uniforms.clock.value;
    const lowered = sink * Math.max(0, time - 289);
    mesh.position.set(position.x, height - lowered + Math.sin(clock * 0.9) * 0.18, position.z);
    mesh.rotation.set(Math.sin(clock * 0.8) * 0.05, heading * DEG, (nose - lowered * 3) * DEG);
  });
}

/** 搭乗員を乗せた救命いかだ */
function raftGeometry() {
  const raft = new ModelBuilder();
  raft.box(0, -0.25, 0, 3.6, 0.6, 2, '#d8a52c');
  raft.box(0, 0.05, 0, 2.7, 0.35, 1.1, '#6d5a24');
  for (const [x, z] of [
    [-1, 0.2],
    [0.1, -0.2],
    [1.1, 0.2],
  ]) {
    raft.box(x, 0.3, z, 0.5, 0.8, 0.5, '#5a6a4a');
    raft.box(x, 1.1, z, 0.32, 0.34, 0.32, '#c79a78');
  }
  return raft.build().solid;
}
