/* 攻撃の演出。機の動き、投下、命中を、命中の時刻から逆算してまとめて組み立てる */
import { DEG, mix, pos } from '../math.js';
import { addShells, addTracers } from '../world/effects/lights-and-fire.js';
import { addParticles, MOTION } from '../world/effects/particles.js';
import { addExplosion, addSplash } from '../world/effects/smoke-and-water.js';
import { addTorpedoTrack } from '../world/effects/water-surface.js';
import { addFlight, dropBomb, planePose } from './aircraft.js';
import { poseAt, positionOn } from './ships.js';

/** 爆発の一覧。音、カメラの揺れ、照り返しに使う。isDark なら光らない */
export const blasts = [];
export const addBlast = (stage, position, time, strength, isDark = false) =>
  blasts.push({ stage, position: position.clone(), time, strength, isDark });

export function explode(stage, position, time, strength, options = {}) {
  addExplosion(stage, position, time, strength, options);
  addBlast(stage, position, time, strength);
}

/** 魚雷の命中。height は水柱の高さ */
export function torpedoHit(stage, position, time, height = 95) {
  addSplash(stage, position, time, height, 1.25);
  addExplosion(stage, position.clone().setY(3), time, 0.55, { opacity: 0.6 });
  addBlast(stage, position, time, 1.1, true);
}

/** 原点から heading の向きを前とした座標。戻り値の関数は (前, 左, 高さ) を取る */
function headingFrame(origin, heading) {
  const cos = Math.cos(heading * DEG);
  const sin = Math.sin(heading * DEG);
  return (forward, left, height) =>
    pos(origin.x + cos * forward - sin * left, -origin.z + sin * forward + cos * left, height);
}

/**
 * 急降下爆撃。target に time に着弾する。from は機が来る方角（度、東が0で反時計回り）
 * options: lane（隊の中での左右のずれ）, altitude（降下を始める高さ）, scale,
 *   strength（爆発の強さ）, miss（至近弾。splashHeight は水柱の高さ）, quiet（爆発を出さない）
 */
export function diveBomb(stage, type, target, time, from, options = {}) {
  const { lane = 0, altitude = 2500, scale = 2.2, strength = 1, miss, splashHeight = 105, quiet } = options;
  const at = headingFrame(target, from);
  const dropAt = time - 1.05;
  const flight = addFlight(
    stage,
    type,
    [
      at(2700, lane * 160 + 300, altitude),
      at(1350, lane * 70 + 120, altitude * 0.93),
      at(600, lane * 20, altitude * 0.56),
      at(108, 0, 330),
      at(-150, lane * -12, 115),
      at(-880, lane * -60 - 80, 125),
      at(-2500, lane * -140 - 240, 480),
    ],
    time - 7.1,
    time + 5.4,
    { scale, dropAt, bank: 1.4 },
  );
  dropBomb(stage, at(103, 0, 318), target.clone(), dropAt, time);
  if (miss) {
    addSplash(stage, target.clone().setY(0), time, splashHeight, 1.2);
    addBlast(stage, target, time, 1, true);
  } else if (!quiet) explode(stage, target, time, strength);
  return flight;
}

/**
 * 雷撃。ship の前後 offset の位置に time に命中する。from は機が来る方角（度）
 * options: lane, distance（投下の距離）, run（魚雷が走る秒数）, halfBeam（艦の幅の半分）, splashHeight, miss
 */
export function torpedoAttack(stage, type, ship, offset, from, time, options = {}) {
  const { lane = 0, distance = 620, run = 5.6, halfBeam = 17, splashHeight = 110, miss } = options;
  const at = headingFrame(positionOn(ship, time, offset, 0), from);
  const dropAt = time - run - 0.7;
  const flight = addFlight(
    stage,
    type,
    [
      at(3600, lane * 300, 460),
      at(2100, lane * 130, 130),
      at(1250, lane * 30, 32),
      at(distance, 0, 18),
      at(210, lane * 8 - 20, 36),
      at(-240, -60 - lane * 20, 95),
      at(-1300, -260 - lane * 60, 300),
      at(-2800, -520 - lane * 120, 560),
    ],
    dropAt - 8,
    dropAt + 8,
    { scale: 2.2, dropAt, bank: 1.5 },
  );
  const entry = at(distance - 80, 0, 0);
  dropBomb(stage, at(distance, 0, 14), entry, dropAt, dropAt + 0.7, 2.5);
  addSplash(stage, entry, dropAt + 0.65, 13, 0.3);
  addTorpedoTrack(stage, entry, at(miss ? -700 : halfBeam, 0, 0), dropAt + 0.7, miss ? time + 6 : time, 7, 9);
  if (!miss) torpedoHit(stage, at(halfBeam + 3, 0, 0), time, splashHeight);
  return flight;
}

/**
 * 艦や潜水艦が放った魚雷。from から出て、time に ship の前後 offset の位置へ着く
 * options: halfBeam, splashHeight, width（航跡の幅）, fade（消える秒数）, miss（past=外れて通り過ぎる距離）
 */
export function launchTorpedo(stage, from, ship, offset, time, run, options = {}) {
  const { halfBeam = 9, splashHeight = 110, width = 6, fade = 9, miss, past = 700 } = options;
  const target = positionOn(ship, time, offset, 0);
  const direction = target.clone().sub(from).setY(0).normalize();
  const end = target.clone().addScaledVector(direction, miss ? past : -halfBeam);
  const arrival = miss ? time + (past / target.distanceTo(from)) * run : time;
  addTorpedoTrack(stage, from.clone().setY(0), end.setY(0), time - run, arrival, width, fade);
  if (miss) return;
  const hull = target.clone().addScaledVector(direction, -halfBeam - 2);
  torpedoHit(stage, hull.setY(0), time, splashHeight);
}

/**
 * 1隻への急降下爆撃をまとめて組む。bombs は [時刻, 前後, 右舷側, 外れか] の並び。height は命中する甲板の高さ
 */
export const bombShip = (stage, type, ship, bombs, { height = 14, from = 40, ...options } = {}) =>
  bombs.map(([time, forward, starboard, miss], i) =>
    diveBomb(
      stage,
      type,
      positionOn(ship, time, forward, starboard, miss ? 0 : height),
      time,
      from + ((i * 67) % 130),
      { miss, lane: (i % 5) - 2, strength: 1.4, splashHeight: 115, ...options },
    ),
  );

/**
 * 1隻への雷撃をまとめて組む。torpedoes は [時刻, 前後, 方角, 設定] の並び。方角は艦首から見た機の来る向き（左舷が正）
 */
export const torpedoShip = (stage, type, ship, torpedoes, common = {}) =>
  torpedoes.map(([time, forward, angle, options], i) =>
    torpedoAttack(stage, type, ship, forward, poseAt(ship, time).yaw / DEG + angle, time, {
      lane: (i % 3) - 1,
      distance: 640,
      run: 5.2,
      ...common,
      ...options,
    }),
  );

/** 炎を引いて落ちる機。burnFrom は経路のどこ（0〜1）から燃えるか */
export function shootDown(stage, type, points, t0, t1, { scale = 2.2, burnFrom = 0.25 } = {}) {
  addFlight(stage, type, points, t0, t1, { scale, bank: 0.4 });
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const burnAt = mix(t0, t1, burnFrom);
  const trail = Array.from({ length: 8 }, (_, i) => curve.getPointAt(mix(burnFrom, 1, i / 7)));
  addParticles(stage, trail, {
    motion: MOTION.smoke,
    t0: burnAt,
    t1,
    pathTime: [burnAt, t1],
    life: 6,
    rise: 8,
    sizeFrom: 7,
    sizeTo: 36,
    spread: 5,
    count: 260,
    heat: 2.2,
    glow: 4,
    opacity: 0.72,
    area: [1, 1, 1],
  });
  const end = points.at(-1);
  addSplash(stage, end, t1, 52, 0.8);
  explode(stage, end, t1, 0.55);
}

/** 高角砲の炸裂。area の範囲に散らす */
export const addFlak = (stage, center, { t0, t1, count, area, ...options }) =>
  addParticles(stage, pos(...center), {
    motion: MOTION.flak,
    t0,
    t1,
    life: 7,
    count,
    area,
    sizeFrom: 8,
    sizeTo: 40,
    heat: 1.6,
    glow: 5,
    opacity: 0.82,
    colA: '#2b2b2c',
    colB: '#19191a',
    wind: [-5, 0, 3],
    ...options,
  });

/** 艦の対空機銃。list は [艦, 始, 終, 弾数] の並び */
export const addAntiAirGuns = (stage, list) =>
  addTracers(
    stage,
    list.map(([ship, t0, t1, count]) => ({
      position: positionOn(ship, (t0 + t1) / 2, 0, 0, 20),
      count,
      t0,
      t1,
    })),
  );

export const addClouds = (stage, center, options) =>
  addParticles(stage, pos(...center), {
    motion: MOTION.cloud,
    opacity: 0.8,
    colA: '#cfd4d4',
    colB: '#cfd4d4',
    ...options,
  });

/**
 * 戦闘機の射撃を加える関数を作る。random は散らばりの乱数。list は [撃つ飛行, 編隊の番号, 撃たれる飛行, 編隊の番号, 始, 終] の並び
 */
export const createFighterGuns = (random) => (stage, list) => {
  const scattered = (width) => (random() - 0.5) * width;
  const bullets = [];
  for (const [attacker, index, target, targetIndex, t0, t1] of list)
    for (let time = t0; time < t1; time += 0.05) {
      const muzzle = planePose(attacker, time, index);
      const wing = new THREE.Vector3(3, 0, 4.4 * (bullets.length % 2 ? 1 : -1)).multiplyScalar(attacker.scale);
      const from = muzzle.position.clone().add(wing.applyQuaternion(muzzle.quaternion));
      const aim = planePose(target, time + 0.22, targetIndex).position;
      const to = from
        .clone()
        .lerp(aim, 1.5)
        .add(new THREE.Vector3(scattered(16), scattered(16), scattered(16)));
      bullets.push([from, to, time, time + 0.33, 0]);
    }
  addShells(stage, bullets, [4.4, 2.6, 0.9]);
};
