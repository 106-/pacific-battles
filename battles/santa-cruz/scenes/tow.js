/* 曳かれるホーネットと、隼鷹の二度目の攻撃 */
import { pos } from '../../../shared/math.js';
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addFlak, shootDown, torpedoShip } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addDeckWound, addSkyClouds } from '../attack-parts.js';
import { addSailingShip } from '../ships.js';

const HEADING = 75;
const PERIOD = [400, 430];
const HIT_AT = 420.4;
/** 曳航索の長さ */
const TOWLINE = 260;

export function buildTow() {
  const stage = stages.tow;
  const slow = (x, y, id, model, options) =>
    addSailingShip(stage, id, model, straightPath(x, y, HEADING, 60), PERIOD, { wakeStrength: () => 0.3, ...options });
  const hornet = slow(0, 0, 'HO4', 'york0', {
    name: '空母 ホーネット',
    fate: '魚雷命中',
    fateAt: 422,
    wakeStrength: () => 0.12,
    poses: poses([400, 6, 1.6, -0.3], [HIT_AT, 6, 1.6, -0.3], [424, 11, 3.2, -0.2], [430, 14, 4, -0.2]),
  });
  addWounds(hornet);
  const bow = positionOn(hornet, 400, TOWLINE + 124 + 88);
  const northampton = slow(bow.x, -bow.z, 'NO4', 'neworleans', { name: '重巡 ノーザンプトン' });
  addTowline(hornet);

  const alongside = (forward, starboard, name = null) => {
    const point = positionOn(hornet, 400, forward, starboard);
    return slow(point.x, -point.z, null, 'ddus', { name, wakeStrength: () => 0.15 });
  };
  const escorts = [alongside(-60, -52), alongside(520, 700), alongside(-560, 480), alongside(260, -820)];

  burnShip(hornet, {
    t0: 398,
    t1: 430,
    at: [12, 13, 34],
    smoke: 0.7,
    fire: 0,
    heat: 0,
    colA: '#6d6a66',
    colB: '#45423f',
  });
  const [attacker] = torpedoShip(
    stage,
    'kateT',
    hornet,
    [
      [HIT_AT, -14, -82],
      [419.8, 210, -72, { miss: true }],
      [421.2, -240, -94, { miss: true }],
    ],
    { halfBeam: 13, splashHeight: 135, distance: 700, run: 5.4 },
  );
  trackedFlights.towAttacker = attacker;
  burnShip(hornet, { t0: HIT_AT, t1: 430, at: [-14, 10, 10], smoke: 0.7, fire: 0, heat: 0.3 });
  addOilSlick(stage, positionOn(hornet, HIT_AT, -14, 10), 170, HIT_AT + 0.6, 900, 14);
  addAntiAirGuns(stage, [
    [hornet, 413, 422, 34],
    [northampton, 413, 422, 50],
    ...escorts.map((ship) => [ship, 413, 422, 24]),
  ]);
  addFlak(stage, [0, 0, 240], { t0: 412.6, t1: 422, count: 120, area: [1300, 120, 1200] });
  const target = positionOn(hornet, 419);
  shootDown(
    stage,
    'kateT',
    [
      pos(target.x + 1900, -target.z - 900, 220),
      pos(target.x + 1300, -target.z - 560, 100),
      pos(target.x + 900, -target.z - 380, 50),
      pos(target.x + 620, -target.z - 250, 0),
    ],
    413,
    418.8,
    { burnFrom: 0.5 },
  );
  addSkyClouds(stage, [-1500, 4800]);
}

/** 午前の攻撃で受けた傷 */
export function addWounds(hornet) {
  addDeckWound(hornet, -46, [18, 13], 0, 5);
  addDeckWound(hornet, -76, [16, 14], 0, 8);
}

/** ノーザンプトンの艦尾からホーネットの艦首へ、たるんで渡る綱 */
function addTowline(hornet) {
  const points = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20;
    return new THREE.Vector3(122 + (TOWLINE + 4) * t, 11 - 5 * t - 8.4 * Math.sin(Math.PI * t), 0);
  });
  const curve = new THREE.CatmullRomCurve3(points);
  const line = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 40, 0.32, 5),
    new THREE.MeshStandardMaterial({ color: '#2c2a27', roughness: 0.9 }),
  );
  hornet.node.add(line);
}
