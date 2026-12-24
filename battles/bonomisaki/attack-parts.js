/* 艦を基準にした空襲の部品 */
import { DEG } from '../../shared/math.js';
import { addFlight } from '../../shared/show/aircraft.js';
import { addBlast, addClouds, diveBomb, explode, torpedoAttack } from '../../shared/show/attacks.js';
import { poseAt, positionOn } from '../../shared/show/ships.js';
import { addSplash } from '../../shared/world/effects/smoke-and-water.js';

/** 海面から約1,000mに垂れこめた雲。攻撃隊はここから飛び出してくる */
export const addLowClouds = (stage, [x, y] = [0, 0], options = {}) =>
  addClouds(stage, [x, y, 1080], {
    area: [6200, 130, 5600],
    count: 150,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.62,
    colA: '#8b979d',
    colB: '#8b979d',
    ...options,
  });

/**
 * 急降下爆撃。[時刻, 前後, 右舷側, 外れか] の並び。height は命中する甲板の高さ
 */
export const bombShip = (stage, ship, bombs, { type = 'sb2c', height = 14, from = 40, ...options } = {}) =>
  bombs.map(([time, forward, starboard, miss], i) =>
    diveBomb(
      stage,
      type,
      positionOn(ship, time, forward, starboard, miss ? 0 : height),
      time,
      from + ((i * 67) % 130),
      {
        miss,
        lane: (i % 5) - 2,
        strength: 1.4,
        splashHeight: 115,
        ...options,
      },
    ),
  );

/**
 * 雷撃。[時刻, 前後, 方角, 設定] の並び。方角は艦首から見た機の来る向き（左舷が正）
 */
export const torpedoShip = (stage, ship, torpedoes, common = {}) =>
  torpedoes.map(([time, forward, angle, options], i) =>
    torpedoAttack(stage, 'tbf', ship, forward, poseAt(ship, time).yaw / DEG + angle, time, {
      lane: (i % 3) - 1,
      distance: 640,
      run: 5.2,
      ...common,
      ...options,
    }),
  );

/** 機銃掃射。angle の方角から低く飛び込み、time に艦の真上を過ぎる */
export function strafe(stage, type, ship, time, angle, lane = 0) {
  const direction = poseAt(ship, time).yaw + angle * DEG;
  const center = positionOn(ship, time, lane * 30, 0);
  const at = (distance, height) =>
    new THREE.Vector3(center.x + Math.cos(direction) * distance, height, center.z - Math.sin(direction) * distance);
  const flight = addFlight(
    stage,
    type,
    [at(2300, 960), at(1300, 560), at(520, 170), at(0, 62), at(-620, 130), at(-2100, 620)],
    time - 6.4,
    time + 5.4,
    { scale: 2.1, bank: 1.3 },
  );
  for (let i = 0; i < 4; i++) addSplash(stage, at(130 - i * 34, 0), time - 1.1 + i * 0.16, 15, 0.22);
  explode(stage, at(0, 16), time - 0.35, 0.3);
  return flight;
}

/** 大きな誘爆。黒煙と火の玉を重ねる */
export function addGreatExplosion(stage, position, time, size) {
  for (const [delay, height, scale] of [
    [0, 30, 1],
    [0.25, 110, 0.85],
    [0.6, 220, 0.7],
  ])
    explode(stage, position.clone().setY(height), time + delay, size * scale, { heat: 3, glow: 5 });
  addBlast(stage, position, time, size);
}
