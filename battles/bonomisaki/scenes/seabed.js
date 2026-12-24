/* 海の底の大和。二つに折れ、後ろ半分は裏返しになっている */
import { createRandom, DEG } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { shipModels } from '../../../shared/models/index.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { stages } from '../../../shared/show/stage.js';
import { shipMaterial } from '../../../shared/world/materials.js';

/** 折れた位置。艦の中央から見て後ろへ何メートルか */
const BREAK_AT = -38;
const RUST = new THREE.Color('#4a463c');

export function buildSeabed() {
  const stage = stages.seabed;
  addSurroundings(stage);

  const hull = shipModels.yamato().solid;
  const bow = addWreck(
    stage,
    cutGeometry(hull, (x) => x > BREAK_AT),
  );
  bow.position.set(10, -3, 0);
  bow.rotation.set(16 * DEG, 8 * DEG, -2 * DEG);
  const stern = addWreck(
    stage,
    cutGeometry(hull, (x) => x < BREAK_AT - 8),
  );
  stern.position.set(-34, 21, 58);
  stern.rotation.set(172 * DEG, -34 * DEG, 3 * DEG);
  addDebris(stage);

  // ゆっくり沈んでいく白い粒
  addParticles(stage, new THREE.Vector3(0, 60, 0), {
    motion: MOTION.cloud,
    area: [230, 60, 170],
    count: 400,
    sizeFrom: 0.5,
    sizeTo: 1.4,
    opacity: 0.5,
    colA: '#9cc4c8',
    colB: '#9cc4c8',
  });
}

/** x の範囲に入る三角形だけを残し、錆と泥の色に寄せる */
function cutGeometry(source, keeps) {
  const geometry = source.index ? source.toNonIndexed() : source;
  const { position } = geometry.attributes;
  const kept = [];
  for (let i = 0; i < position.count; i += 3)
    if (keeps((position.getX(i) + position.getX(i + 1) + position.getX(i + 2)) / 3)) kept.push(i, i + 1, i + 2);
  const result = new THREE.BufferGeometry();
  for (const [name, { array, itemSize }] of Object.entries(geometry.attributes)) {
    const values = new Float32Array(kept.length * itemSize);
    kept.forEach((from, to) => {
      for (let k = 0; k < itemSize; k++) values[to * itemSize + k] = array[from * itemSize + k];
    });
    result.setAttribute(name, new THREE.BufferAttribute(values, itemSize));
  }
  const { color } = result.attributes;
  const mixed = new THREE.Color();
  for (let i = 0; i < color.count; i++) {
    mixed.fromBufferAttribute(color, i).lerp(RUST, 0.72);
    color.setXYZ(i, mixed.r, mixed.g, mixed.b);
  }
  return result;
}

function addWreck(stage, geometry) {
  const mesh = new THREE.Mesh(geometry, shipMaterial);
  stage.add(mesh);
  return mesh;
}

/** 砂の海底と、遠くを暗く閉ざす幕 */
function addSurroundings(stage) {
  const ground = new THREE.PlaneGeometry(1600, 1600, 90, 90).rotateX(-Math.PI / 2);
  const { position } = ground.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    position.setY(i, Math.sin(x * 0.021 + z * 0.013) * 2.2 + Math.sin(z * 0.047 - x * 0.03) * 1.1);
  }
  ground.computeVertexNormals();
  stage.add(new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ color: '#4b5750', roughness: 1 })));
  stage.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(780, 24, 16),
      new THREE.MeshBasicMaterial({ color: '#0a2a38', side: THREE.BackSide, fog: false }),
    ),
  );
}

/** まわりに散らばった破片 */
function addDebris(stage) {
  const random = createRandom(345);
  const debris = new ModelBuilder();
  for (let i = 0; i < 120; i++) {
    const angle = random() * Math.PI * 2;
    const distance = 30 + random() * 130;
    debris.box(
      Math.cos(angle) * distance - 20,
      -1 + random() * 1.5,
      Math.sin(angle) * distance + 20,
      1 + random() * 7,
      0.6 + random() * 2.4,
      0.8 + random() * 4,
      i % 3 ? '#454840' : '#57503f',
      { rotation: random() * 3, taper: 0.5 + random() * 0.5 },
    );
  }
  stage.add(new THREE.Mesh(debris.build().solid, shipMaterial));
}
