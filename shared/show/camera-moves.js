/* カメラワーク。どの関数も (カットの進み具合 0〜1, 時刻) => [カメラの位置, 注視点] を返す。
   [始, 終] と書く値は、カットの間に始から終へ変わる */
import { DEG, easeInOut, mix, pos } from '../math.js';
import { planePose, trackedFlights } from './aircraft.js';
import { offsetFrom, poseAt, positionOn, shipById } from './ships.js';

/** 等速とゆっくり始まる動きの中間 */
const soften = (progress) => mix(progress, easeInOut(progress), 0.5);
const between = ([from, to], progress) => mix(from, to, progress);

/** カメラと注視点をまっすぐ動かす。linear なら等速 */
export const dolly =
  ({ from, to, lookFrom, lookTo, linear = false }) =>
  (progress) => {
    const t = linear ? progress : mix(progress, easeInOut(progress), 0.6);
    return [pos(...from).lerp(pos(...to), t), pos(...lookFrom).lerp(pos(...lookTo), t)];
  };

/** 決まった点のまわりを回る。angle は東を0とする方角（度） */
export const orbitAround =
  (center, { distance, angle, height }) =>
  (progress) => {
    const t = soften(progress);
    const [x, y] = center;
    const direction = between(angle, t) * DEG;
    const radius = between(distance, t);
    return [
      pos(x + Math.cos(direction) * radius, y + Math.sin(direction) * radius, between(height, t)),
      pos(...center),
    ];
  };

/** 艦に並んで進む。angle は艦首からの角度（度・左舷が正）、lead は注視点を艦首側へずらす距離 */
export const chaseShip =
  (id, { angle, distance, height, lookHeight = 22, lead = 0 }) =>
  (progress, time) => {
    const t = soften(progress);
    const pose = poseAt(shipById[id], time);
    const center = offsetFrom(pose, lead, 0);
    const direction = pose.yaw + between(angle, t) * DEG;
    const radius = between(distance, t);
    return [
      new THREE.Vector3(
        center.x + Math.cos(direction) * radius,
        between(height, t),
        center.z - Math.sin(direction) * radius,
      ),
      center.setY(lookHeight),
    ];
  };

const forwardOf = ({ quaternion }) => new THREE.Vector3(1, 0, 0).applyQuaternion(quaternion);
/** trackedFlights の名前か、飛行を返す関数 */
const resolveFlight = (flight) => (typeof flight === 'function' ? flight() : trackedFlights[flight]);

/** 機を後ろから追う。side は右へずらす距離、lookHeight を省くと機の進む先を見る */
export const chasePlane =
  (flight, { behind, above, side, lookAhead, lookHeight }) =>
  (progress, time) => {
    const pose = planePose(resolveFlight(flight), time);
    const forward = forwardOf(pose);
    const level = forward
      .clone()
      .setY(forward.y * 0.5)
      .normalize();
    const camera = pose.position
      .clone()
      .addScaledVector(level, -between(behind, progress))
      .add(new THREE.Vector3(level.z * side, between(above, progress), -level.x * side));
    const target = pose.position.clone().addScaledVector(forward, lookAhead);
    if (lookHeight !== undefined) target.setY(lookHeight);
    return [camera, target];
  };

/**
 * 艦へ向かう機の後ろから、機と艦を1つの画面に入れる
 * stopAfterDrop: 投下から何秒後まで機を追うか / lookHeight: 注視点の高さ [始, 終]
 */
export const overShoulder =
  (flight, shipId, { behind, above, side = 18, forward = 20, height = 16, stopAfterDrop, lookHeight }) =>
  (progress, time) => {
    const plane = resolveFlight(flight);
    const planeTime = stopAfterDrop === undefined ? time : Math.min(time, plane.dropAt + stopAfterDrop);
    const { position } = planePose(plane, planeTime);
    const ship = positionOn(shipById[shipId], time, forward, 0, height);
    const away = position.clone().sub(ship).setY(0).normalize();
    const camera = position
      .clone()
      .addScaledVector(away, between(behind, progress))
      .add(new THREE.Vector3(away.z * side, between(above, progress), -away.x * side));
    const target = ship.clone().lerp(position, 0.25);
    if (lookHeight) target.setY(between(lookHeight, progress));
    return [camera, target];
  };

/** 高空の編隊越しに海面を見下ろす。target() は見下ろす位置 */
export const overFormation =
  (flight, target, { behind, above }) =>
  (progress, time) => {
    const pose = planePose(resolveFlight(flight), time);
    const level = forwardOf(pose).setY(0).normalize();
    const camera = pose.position
      .clone()
      .addScaledVector(level, -between(behind, progress))
      .add(new THREE.Vector3(0, between(above, progress), 0));
    return [camera, target().lerp(pose.position, 0.3)];
  };

/** beside に渡す位置：追っている飛行の先頭の機 */
export const planeAt = (flight) => (time) => planePose(resolveFlight(flight), time).position.clone();
/** beside や overFormation に渡す位置：時刻 time（決まった時刻）の艦 */
export const shipAt = (shipId, time) => () => positionOn(shipById[shipId], time);

/** 動く点から東・北・高さの向きに離れて眺める。from, to, look は点からの差。lookHeight は注視点の高さ [始, 終] */
export const beside =
  (target, { from, to, look = [0, 0, 0], lookHeight }) =>
  (progress, time) => {
    const point = target(time);
    const offset = from.map((value, i) => mix(value, to[i], progress));
    const lookAt = point.clone().add(pos(...look));
    if (lookHeight) lookAt.setY(between(lookHeight, progress));
    return [point.add(pos(...offset)), lookAt];
  };

/** 艦と一緒に動くカメラ。各点は艦から見た [前方, 右舷側, 高さ] */
export const fromShip =
  (shipId, { from, to, lookFrom, lookTo }) =>
  (progress, time) => {
    const pose = poseAt(shipById[shipId], time);
    const at = (a, b) => offsetFrom(pose, ...a.map((value, i) => mix(value, b[i], progress)));
    return [at(from, to), at(lookFrom, lookTo)];
  };
