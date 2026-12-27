/* 真珠湾攻撃のカット割り */
import { DEG, mix, pos } from '../../shared/math.js';
import { bombPose, planePose, trackedFlights } from '../../shared/show/aircraft.js';
import { beside, dolly, orbitAround, planeAt } from '../../shared/show/camera-moves.js';
import { poseAt, shipById } from '../../shared/show/ships.js';
import { fromFordIsland } from './geography.js';
import { arizonaBomb } from './scenes/level-bombing.js';

const BATTLESHIP_ROW = ['CA', 'NEO', 'MD', 'OK', 'TN', 'WV', 'AZ', 'VES', 'NV'];
const WEST_SHORE = ['TAN', 'UT', 'RAL', 'DET'];
const DOCKSIDE = ['PA', 'HEL', 'OGL', 'HON', 'NOR', 'SFR', 'SHAW', 'CAS'];
const DAMAGED_SHIPS = [...BATTLESHIP_ROW, 'UT', 'RAL', 'PA', 'HEL', 'OGL', 'SHAW', 'CUR', 'CAS'];

/** 雷撃機のすぐ後ろを、機の上下動によらず水平に追う */
function chaseTorpedoBomber(progress, time) {
  const { position, quaternion } = planePose(trackedFlights.oklahomaAttacker, time);
  const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(quaternion).setY(0).normalize();
  const camera = position
    .clone()
    .addScaledVector(forward, -mix(84, 62, progress))
    .add(new THREE.Vector3(forward.z * 20, mix(24, 15, progress), -forward.x * 20));
  const target = position
    .clone()
    .addScaledVector(forward, 240)
    .setY(position.y * 0.55);
  return [camera, target];
}

/** アリゾナに当たる爆弾を、後ろから追って落ちる */
function followArizonaBomb(progress, time) {
  const { position, direction } = bombPose(arizonaBomb, time);
  const camera = position
    .clone()
    .addScaledVector(direction, -46)
    .add(pos(...fromFordIsland(-9, -2.7, 15)));
  return [camera, position.clone().addScaledVector(direction, 260)];
}

/** 動く艦のまわりを回る。angle は東を0とする方角（度）、look は注視点の艦からの差 */
const circleShip =
  (id, { distance, angle, height, look }) =>
  (progress, time) => {
    const between = ([from, to]) => mix(from, to, progress);
    const { position } = poseAt(shipById[id], time);
    const direction = between(angle) * DEG;
    const radius = between(distance);
    const offset = pos(Math.cos(direction) * radius, Math.sin(direction) * radius, between(height));
    return [position.clone().add(offset), position.clone().add(pos(...look))];
  };

/**
 * from〜to 秒のあいだ、stage を画角 fov で映す
 * labels: 名札を出す艦のid、地名のグループ / showFates: 名札に各艦の結末を添える
 * near: これより手前は映さない。高い空から陸を見下ろすとき、岸がちらつかないように大きくする
 */
export const shots = [
  {
    from: 0,
    to: 9,
    stage: 'openSea',
    fov: 36,
    labels: ['carriers'],
    camera: dolly({
      from: [-1500, -2100, 820],
      to: [-700, -1500, 430],
      lookFrom: [-500, -350, 0],
      lookTo: [-200, -350, 0],
    }),
  },
  {
    from: 9,
    to: 17,
    stage: 'openSea',
    fov: 42,
    camera: dolly({ from: [228, -66, 40], to: [176, -84, 29], lookFrom: [20, -4, 25], lookTo: [-10, 0, 27] }),
  },
  {
    from: 17,
    to: 24,
    stage: 'openSea',
    fov: 40,
    camera: beside(planeAt('carrierPass'), { from: [30, -34, 5], to: [46, -52, 12], look: [4, 8, -2] }),
  },
  {
    from: 24,
    to: 30,
    stage: 'openSea',
    fov: 44,
    camera: beside(planeAt('secondFormation'), { from: [150, -170, 34], to: [210, -110, 58], look: [-60, 120, -14] }),
  },
  {
    from: 30,
    to: 35.6,
    stage: 'ward',
    fov: 34,
    camera: dolly({ from: [330, -90, 34], to: [290, -80, 24], lookFrom: [40, 20, 6], lookTo: [90, 40, 4] }),
  },
  {
    from: 35.6,
    to: 40,
    stage: 'ward',
    fov: 36,
    camera: dolly({ from: [20, 330, 60], to: [80, 300, 80], lookFrom: [180, 50, 8], lookTo: [190, 60, 8] }),
  },
  {
    from: 40,
    to: 53,
    stage: 'island',
    fov: 40,
    labels: ['island'],
    camera: dolly({
      from: [22000, 92000, 36000],
      to: [2000, 76000, 38000],
      lookFrom: [-4000, 34000, 0],
      lookTo: [-9000, 20000, 0],
    }),
  },
  {
    from: 53,
    to: 66,
    stage: 'island',
    fov: 40,
    labels: ['island'],
    camera: dolly({
      from: [-52000, -26000, 40000],
      to: [-31000, -31000, 26000],
      lookFrom: [-9000, 12000, 0],
      lookTo: [-3000, 1500, 0],
    }),
  },
  {
    from: 66,
    to: 76,
    stage: 'harbor',
    fov: 40,
    labels: ['harbor'],
    camera: orbitAround([350, -250, 0], { distance: [5200, 3500], angle: [-118, -78], height: [2600, 1750] }),
  },
  {
    from: 76,
    to: 90,
    stage: 'harbor',
    fov: 38,
    labels: BATTLESHIP_ROW,
    camera: dolly({
      from: fromFordIsland(-620, -1120, 190),
      to: fromFordIsland(1180, -1060, 150),
      lookFrom: fromFordIsland(-60, -600, 10),
      lookTo: fromFordIsland(840, -600, 10),
      linear: true,
    }),
  },
  {
    from: 90,
    to: 98,
    stage: 'harbor',
    fov: 38,
    labels: ['docks', ...DOCKSIDE],
    camera: dolly({
      from: [-760, -820, 300],
      to: [-330, -700, 260],
      lookFrom: [-120, -1330, 0],
      lookTo: [250, -1230, 0],
    }),
  },
  {
    from: 98,
    to: 104.5,
    stage: 'harbor',
    fov: 46,
    labels: ['airfield'],
    camera: dolly({
      from: [-1330, -980, 210],
      to: [-1160, -1010, 120],
      lookFrom: fromFordIsland(-800, -200, 190),
      lookTo: fromFordIsland(-800, -300, 70),
    }),
  },
  {
    from: 104.5,
    to: 112,
    stage: 'harbor',
    fov: 40,
    labels: ['airfield'],
    camera: dolly({
      from: [60, -1080, 120],
      to: [-220, -1140, 170],
      lookFrom: fromFordIsland(-820, -330, 60),
      lookTo: fromFordIsland(-700, -300, 60),
    }),
  },
  {
    from: 112,
    to: 118,
    stage: 'harbor',
    fov: 38,
    labels: WEST_SHORE,
    camera: dolly({
      from: [-1050, 1650, 420],
      to: [-820, 1330, 260],
      lookFrom: [-330, 520, 10],
      lookTo: [-180, 560, 10],
    }),
  },
  {
    from: 118,
    to: 121,
    stage: 'harbor',
    fov: 38,
    labels: ['UT', 'RAL'],
    camera: dolly({ from: [-640, 820, 70], to: [-560, 850, 60], lookFrom: [-230, 540, 8], lookTo: [-220, 560, 8] }),
  },
  {
    from: 121,
    to: 125,
    stage: 'harbor',
    fov: 38,
    labels: ['HEL', 'OGL'],
    camera: dolly({ from: [40, -740, 130], to: [90, -790, 90], lookFrom: [330, -1040, 6], lookTo: [340, -1050, 8] }),
  },
  {
    from: 125,
    to: 129.6,
    stage: 'harbor',
    fov: 42,
    labels: ['OK', 'WV', 'CA', 'NV', 'AZ'],
    camera: dolly({
      from: [2900, -2300, 900],
      to: [2350, -1750, 560],
      lookFrom: [1000, -420, 0],
      lookTo: [900, -330, 0],
    }),
  },
  { from: 129.6, to: 134.3, stage: 'harbor', fov: 50, camera: chaseTorpedoBomber },
  {
    from: 134.3,
    to: 139.2,
    stage: 'harbor',
    fov: 42,
    labels: ['OK', 'WV'],
    camera: dolly({ from: [1130, -820, 210], to: [960, -560, 120], lookFrom: [880, -440, 0], lookTo: [740, -250, 0] }),
  },
  {
    from: 139.2,
    to: 148.6,
    stage: 'harbor',
    fov: 38,
    labels: ['OK', 'WV', 'MD', 'TN'],
    camera: orbitAround(fromFordIsland(480, -630, 14), { distance: [430, 520], angle: [-84, -40], height: [60, 110] }),
  },
  {
    from: 148.6,
    to: 158,
    stage: 'harbor',
    fov: 36,
    labels: ['OK', 'MD'],
    camera: orbitAround(fromFordIsland(381, -630, 4), { distance: [300, 250], angle: [-78, -100], height: [95, 60] }),
  },
  {
    from: 158,
    to: 161.5,
    stage: 'harbor',
    fov: 44,
    camera: beside(planeAt('levelBombers'), {
      from: fromFordIsland(300, -190, 46),
      to: fromFordIsland(150, -190, 96),
      look: fromFordIsland(-150, 30, -14),
    }),
  },
  {
    from: 161.5,
    to: 165.8,
    stage: 'harbor',
    fov: 46,
    camera: beside(planeAt('levelBombers'), {
      from: fromFordIsland(-310, -190, 210),
      to: fromFordIsland(-248, -152, 170),
      look: fromFordIsland(330, 30, -190),
    }),
  },
  { from: 165.8, to: 171.3, stage: 'harbor', fov: 50, near: 36, camera: followArizonaBomb },
  {
    from: 171.3,
    to: 179.5,
    stage: 'harbor',
    fov: 40,
    labels: ['AZ'],
    camera: dolly({
      from: fromFordIsland(560, -1370, 95),
      to: fromFordIsland(500, -1520, 170),
      lookFrom: fromFordIsland(790, -600, 50),
      lookTo: fromFordIsland(770, -600, 200),
    }),
  },
  {
    from: 179.5,
    to: 186,
    stage: 'harbor',
    fov: 36,
    labels: ['AZ', 'VES'],
    camera: orbitAround(fromFordIsland(815, -600, 10), { distance: [330, 290], angle: [118, 84], height: [120, 95] }),
  },
  {
    from: 186,
    to: 193,
    stage: 'harbor',
    fov: 42,
    labels: ['OK', 'WV', 'CA', 'AZ', 'UT', 'HLM'],
    camera: orbitAround([600, -200, 40], { distance: [2300, 2050], angle: [-55, -25], height: [620, 760] }),
  },
  {
    from: 193,
    to: 200,
    stage: 'harbor',
    fov: 38,
    labels: ['MON', 'CUR', 'midget2'],
    camera: dolly({ from: [-1120, -60, 120], to: [-1160, 20, 72], lookFrom: [-1000, 330, 4], lookTo: [-1130, 325, 6] }),
  },
  {
    from: 200,
    to: 206,
    stage: 'island',
    fov: 40,
    labels: ['island'],
    camera: dolly({
      from: [46000, 54000, 33000],
      to: [33000, 38000, 25000],
      lookFrom: [9000, 9000, 0],
      lookTo: [5000, 3000, 0],
    }),
  },
  {
    from: 206,
    to: 214,
    stage: 'harbor',
    fov: 38,
    labels: ['NV', 'AZ', 'WV'],
    camera: circleShip('NV', {
      distance: [560, 430],
      angle: [-52, -88],
      height: [190, 100],
      look: fromFordIsland(-20, 40, 22),
    }),
  },
  {
    from: 214,
    to: 220.4,
    stage: 'harbor',
    fov: 42,
    labels: ['NV'],
    camera: circleShip('NV', { distance: [430, 430], angle: [-78, -48], height: [125, 170], look: [0, 0, 40] }),
  },
  {
    from: 220.4,
    to: 227,
    stage: 'harbor',
    fov: 38,
    labels: ['NV', 'SHAW'],
    camera: orbitAround([-600, -1450, 14], { distance: [420, 520], angle: [150, 118], height: [90, 190] }),
  },
  {
    from: 227,
    to: 234.6,
    stage: 'harbor',
    fov: 40,
    labels: ['PA', 'CAS', 'SHAW'],
    camera: dolly({
      from: [-330, -1040, 260],
      to: [-250, -1130, 170],
      lookFrom: [40, -1400, 0],
      lookTo: [60, -1460, 0],
    }),
  },
  {
    from: 234.6,
    to: 239.4,
    stage: 'harbor',
    fov: 38,
    labels: ['CAS', 'DOW', 'PA'],
    camera: dolly({ from: [210, -1700, 90], to: [180, -1660, 70], lookFrom: [70, -1480, 0], lookTo: [60, -1470, 4] }),
  },
  {
    from: 239.4,
    to: 249,
    stage: 'harbor',
    fov: 40,
    labels: ['SHAW'],
    camera: dolly({
      from: [-640, -985, 46],
      to: [-700, -930, 70],
      lookFrom: [-335, -1470, 50],
      lookTo: [-330, -1470, 75],
    }),
  },
  {
    from: 249,
    to: 276,
    stage: 'harbor',
    fov: 40,
    labels: DAMAGED_SHIPS,
    showFates: true,
    camera: orbitAround([350, -420, 0], { distance: [2700, 3300], angle: [-150, -60], height: [1000, 1500] }),
  },
];
