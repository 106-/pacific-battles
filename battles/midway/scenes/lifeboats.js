/* 退艦する人々のカッター */
import { clamp } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { positionOn, shipById } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { shipMaterial } from '../../../shared/world/materials.js';

export function buildLifeboats() {
  const { diveBombers, yorktownTorpedoed, hiryu } = stages;
  const { AKC: akagi, NGC: nagara, YKB: yorktown, HI2: damagedHiryu } = shipById;
  addLifeboat(diveBombers, positionOn(akagi, 226, 30, -30), positionOn(nagara, 227, -10, 24), 221, 232);
  addLifeboat(yorktownTorpedoed, positionOn(yorktown, 272, -20, -40), positionOn(yorktown, 272, 60, -190), 268, 282);
  addLifeboat(yorktownTorpedoed, positionOn(yorktown, 272, 40, -36), positionOn(yorktown, 272, 150, -150), 267, 281);
  addLifeboat(hiryu, positionOn(damagedHiryu, 296, -60, -40), positionOn(damagedHiryu, 296, -120, -130), 292, 302);
}

/** t0〜t1 の間に from から to へ進む */
function addLifeboat(stage, from, to, t0, t1) {
  const boat = new THREE.Mesh(createLifeboatGeometry(), shipMaterial);
  boat.castShadow = true;
  stage.add(boat);
  onStageFrame(stage, (time) => {
    boat.visible = time > t0 - 3;
    boat.position.lerpVectors(from, to, clamp((time - t0) / (t1 - t0))).setY(0.2);
    boat.rotation.y = Math.atan2(-(to.z - from.z), to.x - from.x);
  });
}

function createLifeboatGeometry() {
  const boat = new ModelBuilder();
  const outline = [
    [4.5, 0],
    [3, 1.2],
    [-3.6, 1.2],
    [-4.2, 0],
    [-3.6, -1.2],
    [3, -1.2],
  ];
  boat.extrude(outline, -0.2, 1, '#7f898e', { taper: 1.15, topColor: '#4a4438' });
  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 2);
    boat.box(-2.8 + row * 1.25, 1, (i % 2) - 0.5, 0.45, 0.85, 0.5, i % 3 ? '#cfc8b6' : '#8b8674');
  }
  return boat.build().solid;
}
