/* 艦船の配置と動き。位置は時刻から計算するので、先の時刻の位置も求められる */
import { clamp, DEG, mix, pos, smoothstep } from '../math.js';
import { shipModels } from '../models/index.js';
import { addWakeTrail, createWake } from '../world/effects/water-surface.js';
import { riggingMaterial, shipMaterial } from '../world/materials.js';
import { uniforms } from '../world/uniforms.js';
import { updateFleet } from './fleets.js';

export const ships = [];
export const shipById = {};

const geometries = {};
const shipGeometry = (model) => (geometries[model] ??= shipModels[model]());

export function createShipModel(model, castShadow = true) {
  const { solid, lines } = shipGeometry(model);
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(solid, shipMaterial);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (lines) group.add(new THREE.LineSegments(lines, riggingMaterial));
  return group;
}

/** 航路。[東, 北] の並び */
export const path = (...points) => points;
/** 艦の傾きと沈み。[時刻, 横傾斜（度・右が正）, 沈下（m）, 縦傾斜（度・艦首上げが正）] の並び */
export const poses = (...keyframes) => keyframes;

/**
 * 艦を置く。model は形の名前。前後に折れる艦は [前半, 後半] のように複数渡し、parts で別々に動かす。
 *
 * options:
 *   at, heading … 位置 [東, 北] と艦首の向き（度、東が0で反時計回り）
 *   name, side ('us' | 'jp'), labelHeight … 名札
 *   fate, fateAt … 名札に添える結末と、それを出す時刻
 *   length … 全長
 *   path, pathTime, pace … 航路、通る時刻 [始, 終]、進みかたの調整 (0〜1 → 0〜1)
 *   poses … 傾きと沈み
 *   calm … 静かな水面で、ほとんど揺れない
 *   turn: 0 … 旋回しても傾けない
 *   lift … 喫水の調整
 *   isAstern … 艦尾を前にして進む
 *   visibleDuring … 見せる時刻 [始, 終]
 *   wakeStrength(時刻) … 航跡の濃さ
 *   onUpdate(時刻) … 毎フレームの処理
 */
export function addShip(stage, id, model, options = {}) {
  const { at: [x, y] = [0, 0], heading = 0, path: course } = options;
  const node = new THREE.Group(); // 位置と向き
  const body = new THREE.Group(); // 傾きと揺れ
  node.add(body);
  const models = [model].flat();
  const parts = models.map((name) => createShipModel(name));
  body.add(...parts);
  node.position.copy(pos(x, y));
  node.rotation.y = heading * DEG;
  stage.add(node);

  const ship = {
    id,
    node,
    body,
    parts,
    heading,
    home: pos(x, y),
    stage,
    model: models[0],
    length: 150,
    swayPhase: ships.length * 2.4,
    ...options,
  };
  if (course)
    ship.curve = new THREE.CatmullRomCurve3(
      course.map(([east, north]) => pos(east, north)),
      false,
      'centripetal',
    );
  ships.push(ship);
  if (id) shipById[id] = ship;
  return ship;
}

/** 艦の後ろに航跡をつける */
export function addWake(ship, length, beam, stretch) {
  ship.wake = createWake(length, beam, stretch);
  ship.wake.position.x = length / 2;
  ship.node.add(ship.wake);
  return ship;
}

/** 航跡を引いて走る艦にする。曲がった航路の跡が t0〜t1 の間残る */
export function addWakeAndTrail(ship, length, beam, t0, t1, width = beam * 0.62) {
  const course = (time) => {
    const { position, yaw } = poseAt(ship, time);
    return { position, yaw: ship.isAstern ? yaw + Math.PI : yaw };
  };
  ship.trail = addWakeTrail(ship.stage, course, t0, t1, width, length);
  addWake(ship, length, beam, 1.25);
  if (ship.isAstern) {
    ship.wake.rotation.y = Math.PI;
    ship.wake.position.x = -length / 2;
  }
  return ship;
}

/** 航路の途中で止まる進みかた。from までは等速（speed 倍）、そこから減速して distance だけ進む */
export const slowToStop =
  (from, distance = 0.1, sharpness = 6, speed = 1) =>
  (progress) =>
    progress < from ? progress * speed : from * speed + (1 - Math.exp(-(progress - from) * sharpness)) * distance;

/** [x, y] から heading の向きへ distance だけ進む、まっすぐな航路 */
export function straightPath(x, y, heading, distance) {
  const dx = Math.cos(heading * DEG) * distance;
  const dy = Math.sin(heading * DEG) * distance;
  return path([x, y], [x + dx / 2, y + dy / 2], [x + dx, y + dy]);
}

/** 時刻 time の {position, yaw} */
export function poseAt(ship, time) {
  if (!ship.curve) return { position: ship.home, yaw: ship.heading * DEG };
  const [start, end] = ship.pathTime;
  const linear = clamp((time - start) / (end - start));
  const progress = ship.pace ? clamp(ship.pace(linear)) : linear;
  const tangent = ship.curve.getTangentAt(clamp(progress, 0.001, 0.999));
  const yaw = Math.atan2(-tangent.z, tangent.x) + (ship.isAstern ? Math.PI : 0);
  return { position: ship.curve.getPointAt(progress), yaw };
}

/** 航路 course のうち、point にもっとも近づくところ（0〜1）。衝突の時刻に艦を合わせるのに使う */
export function nearestProgress(course, point) {
  const curve = new THREE.CatmullRomCurve3(
    course.map(([east, north]) => pos(east, north)),
    false,
    'centripetal',
  );
  const target = pos(...point);
  let nearest = 0;
  let nearestDistance = Infinity;
  for (let i = 0; i <= 600; i++) {
    const distance = curve.getPointAt(i / 600).distanceTo(target);
    if (distance >= nearestDistance) continue;
    nearestDistance = distance;
    nearest = i / 600;
  }
  return nearest;
}

/** 艦から見た位置。forward=前方, starboard=右舷側 */
export function offsetFrom({ position, yaw }, forward, starboard, height = 0) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return new THREE.Vector3(
    position.x + cos * forward + sin * starboard,
    height,
    position.z - sin * forward + cos * starboard,
  );
}
/** 時刻 time の艦から見た位置 */
export const positionOn = (ship, time, forward = 0, starboard = 0, height = 0) =>
  offsetFrom(poseAt(ship, time), forward, starboard, height);

export function interpolatePoses(keyframes, time) {
  const next = keyframes.findIndex(([t]) => time < t);
  let values;
  if (time <= keyframes[0][0]) values = keyframes[0];
  else if (next < 0) values = keyframes.at(-1);
  else {
    const from = keyframes[next - 1];
    const to = keyframes[next];
    const t = smoothstep(from[0], to[0], time);
    values = from.map((value, i) => mix(value, to[i], t));
  }
  const [, roll, sink, pitch = 0] = values;
  return { roll, sink, pitch };
}

const UPRIGHT = { roll: 0, sink: 0, pitch: 0 };
export const attitudeAt = (ship, time) => (ship.poses ? interpolatePoses(ship.poses, time) : UPRIGHT);

const angleBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function updateShip(ship, time) {
  if (ship.fleet) {
    updateFleet(ship);
    return;
  }
  const { position, yaw } = poseAt(ship, time);
  const attitude = attitudeAt(ship, time);
  ship.position = position;
  ship.yaw = yaw;
  ship.node.position.set(position.x, -attitude.sink, position.z);
  ship.node.rotation.set(0, yaw, 0);

  const clock = uniforms.clock.value;
  const size = ship.length || 150;
  let roll = attitude.roll * DEG;
  let pitch = attitude.pitch * DEG;
  roll += Math.sin(clock * 0.5 + ship.swayPhase) * (ship.calm ? 0.0016 : 0.9 / size);
  pitch += Math.sin(clock * 0.62 + ship.swayPhase * 1.7) * (ship.calm ? 0 : 0.75 / size);
  if (ship.curve && ship.turn !== 0) {
    const turn = angleBetween(poseAt(ship, time - 0.5).yaw, poseAt(ship, time + 0.5).yaw);
    roll += clamp(turn * 0.55, -0.09, 0.09);
  }
  ship.body.rotation.set(roll, 0, pitch);
  ship.body.position.y = ship.lift || 0;

  if (ship.wake) {
    ship.wake.position.y = attitude.sink; // 艦が沈み込んでも、航跡は水面に残す
    setWakeStrength(ship, ship.wakeStrength ? ship.wakeStrength(time) : 1);
  }
  if (ship.visibleDuring) ship.node.visible = time >= ship.visibleDuring[0] && time < ship.visibleDuring[1];
  ship.onUpdate?.(time);
}

export function setWakeStrength(ship, strength) {
  ship.wake.material.uniforms.k.value = strength;
  ship.wake.visible = strength > 0.02;
}

/** 国ごとの既定値を足す関数を作る。例: american({name: …}) */
export const sideDefaults = (side, labelHeight) => (options) => ({ side, labelHeight, ...options });

/**
 * 航跡を引いて走る艦を置く関数を作る。sizes は {形の名前: [全長, 幅]}
 * options.sizeOf: 大きさだけ別の形に合わせる / options.trailWidth: 航跡の幅（艦の幅に対する倍率）
 */
export const createSailingShips =
  (sizes) =>
  (stage, id, model, course, pathTime, options = {}, trailEnd = pathTime[1]) => {
    const [length, beam] = sizes[options.sizeOf || [model].flat()[0]] || [118, 11];
    const ship = addShip(stage, id, model, { length, path: course, pathTime, ...options });
    return addWakeAndTrail(ship, length, beam, pathTime[0], trailEnd, beam * (options.trailWidth || 0.62));
  };

/** 基準の点と向きから見た [前, 右] を [東, 北] に直す関数を作る */
export function frame([x, y], heading) {
  const pose = { position: pos(x, y), yaw: heading * DEG };
  return (forward, starboard = 0) => {
    const point = offsetFrom(pose, forward, starboard);
    return [point.x, -point.z];
  };
}

/**
 * 同じ向きへまっすぐ進む艦の一団を置く関数を作る。addSailingShip は作品ごとの、艦を1隻置く関数
 * ships: [id, 形, 前, 右, 名前, その他の options] の並び。前と右は origin から見た位置
 */
export const createFormations =
  (addSailingShip) =>
  (stage, { origin, heading, distance, period }, ships) => {
    const at = frame(origin, heading);
    return ships.map(([id, model, forward, starboard, name = null, options = {}]) =>
      addSailingShip(stage, id, model, straightPath(...at(forward, starboard), heading, distance), period, {
        name,
        ...options,
      }),
    );
  };
