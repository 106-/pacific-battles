/* 航空機と落下中の爆弾。機種ごとに1つのメッシュで、いま飛んでいるぶんだけをまとめて描く */
import { clamp, mix } from '../math.js';
import { ModelBuilder } from '../models/geometry.js';
import { aircraftModels } from '../models/index.js';
import { shipMaterial } from '../world/materials.js';
import { scene } from './stage.js';

const PATH_STEPS = 120;
const MAX_PROPELLERS = 330;
const MAX_BOMBS = 40;
const FORWARD = new THREE.Vector3(1, 0, 0);

/** {機種: メッシュ} */
export const aircraftMeshes = {};
export const flights = [];
/** あとからカメラなどで追う飛行。{名前: 飛行} */
export const trackedFlights = {};
const bombs = [];
let propellerMesh;
let bombMesh;
let settings;

/**
 * types: 使う機種 / max: 1機種の最大数 / maxBank: 旋回時の傾きの上限（ラジアン）
 * afterDrop(機種): 投下後の機種 / multiEngine: プロペラの円盤を描かない機種
 */
export function initAircraft({ types, max = 90, maxBank = 1, afterDrop, multiEngine = [] }) {
  settings = { max, maxBank, afterDrop, multiEngine };
  for (const type of types) {
    aircraftMeshes[type] = createInstances(aircraftModels[type](), shipMaterial, max);
    aircraftMeshes[type].castShadow = true;
    aircraftMeshes[type].count = 0;
  }
  propellerMesh = createInstances(
    new THREE.CircleGeometry(1.62, 20).rotateY(Math.PI / 2).translate(4.95, 0, 0),
    new THREE.MeshBasicMaterial({
      color: '#aeb4b2',
      transparent: true,
      opacity: 0.17,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    MAX_PROPELLERS,
  );
  propellerMesh.renderOrder = 3;
  bombMesh = createInstances(bombGeometry(), shipMaterial, MAX_BOMBS);
}

function createInstances(geometry, material, max) {
  const mesh = new THREE.InstancedMesh(geometry, material, max);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

function bombGeometry() {
  const g = new ModelBuilder();
  g.tube([-1.4, 0, 0], [1.1, 0, 0], 0.22, '#4a5156', 10, 0.22);
  g.tube([1.1, 0, 0], [1.9, 0, 0], 0.22, '#4a5156', 10, 0.02);
  g.box(-1.6, -0.4, 0, 0.6, 0.8, 0.05, '#6b7276');
  g.box(-1.6, -0.03, 0, 0.6, 0.06, 0.8, '#6b7276');
  return g.build().solid;
}

/* ---------- 飛行 ---------- */

/**
 * points を t0〜t1 で通る飛行を加える。
 * options: scale（倍率）, formation（編隊。vFormation など）, ease（>1で加速しながら飛ぶ）, bank（旋回時の傾け具合）,
 *   dropAt（投下の時刻）, typeAfterDrop（投下後の機種）
 */
export function addFlight(stage, type, points, t0, t1, options = {}) {
  const { scale = 2.4, formation = [[0, 0, 0]], ease = 1, bank = 1.7, dropAt, typeAfterDrop } = options;
  const flight = { stage, type, t0, t1, scale, formation, ease, dropAt, typeAfterDrop };
  flight.steps = samplePath(points, bank);
  flights.push(flight);
  return flight;
}

/** 経路を等間隔に区切り、旋回に合わせて傾けた姿勢を求めておく */
function samplePath(points, bank) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const tangents = [];
  for (let i = 0; i <= PATH_STEPS; i++) tangents.push(curve.getTangentAt(i / PATH_STEPS));
  return tangents.map((forward, i) => {
    const before = tangents[Math.max(0, i - 4)];
    const after = tangents[Math.min(PATH_STEPS, i + 4)];
    const turn = Math.atan2(before.x * after.z - before.z * after.x, before.x * after.x + before.z * after.z);
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    if (right.lengthSq() < 1e-4) right.set(0, 0, 1);
    right.normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();
    const quaternion = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(forward, up, right));
    const roll = clamp(turn * bank, -settings.maxBank, settings.maxBank);
    quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(FORWARD, roll));
    return { position: curve.getPointAt(i / PATH_STEPS), quaternion };
  });
}

/** 編隊の index 番目の機の {position, quaternion} */
export function planePose(flight, time, index = 0) {
  const progress = clamp((time - flight.t0) / (flight.t1 - flight.t0)) ** flight.ease * PATH_STEPS;
  const step = Math.min(PATH_STEPS - 1, Math.floor(progress));
  const from = flight.steps[step];
  const to = flight.steps[step + 1];
  const position = new THREE.Vector3().lerpVectors(from.position, to.position, progress - step);
  const quaternion = new THREE.Quaternion().slerpQuaternions(from.quaternion, to.quaternion, progress - step);
  const [x, y, z] = flight.formation[index];
  if (x || y || z) position.add(new THREE.Vector3(x, y, z).applyQuaternion(quaternion));
  return { position, quaternion };
}

/** V字編隊。spacing=前後左右の間隔, drop=後ろの機ほど下げる高さ */
export function vFormation(count, spacing, drop = 0) {
  const formation = [[0, 0, 0]];
  for (let i = 1; i < count; i++) {
    const row = Math.ceil(i / 2);
    const side = i % 2 ? 1 : -1;
    formation.push([-row * spacing, -row * drop, side * row * spacing * 0.95]);
  }
  return formation;
}

/* ---------- 爆弾 ---------- */

/** from から to へ t0〜t1 で落ちる爆弾や魚雷 */
export function dropBomb(stage, from, to, t0, t1, scale = 3) {
  const bomb = { stage, from, to, t0, t1, scale };
  bombs.push(bomb);
  return bomb;
}

/** 落下中の爆弾の {position, quaternion, direction} */
export function bombPose({ from, to, t0, t1 }, time) {
  const t = clamp((time - t0) / (t1 - t0));
  const position = new THREE.Vector3().lerpVectors(from, to, t);
  position.y = mix(from.y, to.y, t ** 1.7);
  const direction = new THREE.Vector3().subVectors(to, from);
  direction.y *= 1.7 * t ** 0.7 + 0.02;
  direction.normalize();
  return { position, direction, quaternion: new THREE.Quaternion().setFromUnitVectors(FORWARD, direction) };
}

/* ---------- 毎フレーム ---------- */

const matrix = new THREE.Matrix4();
const scaleVector = new THREE.Vector3();
const composeMatrix = ({ position, quaternion }, scale) =>
  matrix.compose(position, quaternion, scaleVector.setScalar(scale));

export function updateAircraft(time, stage) {
  const isActive = (item) => item.stage === stage && time >= item.t0 && time <= item.t1;
  const counts = {};
  let propellers = 0;
  for (const flight of flights) {
    if (!isActive(flight)) continue;
    const type = currentType(flight, time);
    const mesh = aircraftMeshes[type]; // 投下後の形がない機種では undefined
    const hasPropeller = !settings.multiEngine.includes(type);
    counts[type] ??= 0;
    for (let i = 0; i < flight.formation.length; i++) {
      composeMatrix(planePose(flight, time, i), flight.scale);
      if (mesh && counts[type] < settings.max) mesh.setMatrixAt(counts[type]++, matrix);
      if (hasPropeller && propellers < MAX_PROPELLERS) propellerMesh.setMatrixAt(propellers++, matrix);
    }
  }
  for (const type in aircraftMeshes) {
    setCount(aircraftMeshes[type], counts[type] || 0);
    aircraftMeshes[type].visible = counts[type] > 0;
  }
  setCount(propellerMesh, propellers);

  const falling = bombs.filter(isActive);
  falling.forEach((bomb, i) => bombMesh.setMatrixAt(i, composeMatrix(bombPose(bomb, time), bomb.scale)));
  setCount(bombMesh, falling.length);
}

function currentType({ type, dropAt, typeAfterDrop }, time) {
  if (!dropAt || time <= dropAt) return type;
  return typeAfterDrop || settings.afterDrop(type);
}

function setCount(mesh, count) {
  mesh.count = count;
  mesh.instanceMatrix.needsUpdate = true;
}
