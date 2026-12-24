/* 砲撃と、着弾の水柱、至近距離の撃ち合い、照明弾、動く艦を追う探照灯 */
import { DEG, mix } from '../../shared/math.js';
import { addBlast, explode } from '../../shared/show/attacks.js';
import { fireGlows } from '../../shared/show/fires.js';
import { createGunfire } from '../../shared/show/gunfire.js';
import { positionOn } from '../../shared/show/ships.js';
import { onStageFrame } from '../../shared/show/stage.js';
import { addSearchlight, addShells } from '../../shared/world/effects/lights-and-fire.js';
import { addParticles, MOTION } from '../../shared/world/effects/particles.js';
import { addSplash } from '../../shared/world/effects/smoke-and-water.js';

export const { random, fireSalvo, addCollectedSalvos } = createGunfire(1942);
const scattered = (width) => (random() - 0.5) * width;

/** 着弾の水柱 */
export function addShellSplash(stage, position, time, height = 80, width = 1) {
  addSplash(stage, position.clone().setY(0), time, height, width);
  addBlast(stage, position, time, 0.6, true);
}

/** 艦の大きさに合わせた主砲。fireSalvo の options */
export const GUNS = {
  battleship: { shells: 6, turrets: [62, 44, -52], gunHeight: 18, gunLength: 24, flashSize: 84, strength: 0.9 },
  cruiser: { shells: 5, turrets: [54, -46], gunHeight: 14, gunLength: 16, flashSize: 56, strength: 0.5 },
  destroyer: { shells: 2, turrets: [36, -36], gunHeight: 9, gunLength: 9, flashSize: 36, strength: 0.25 },
};

/**
 * 艦 attacker が艦 target を撃ち続ける。times は斉射の時刻
 * options: guns（GUNS の名前）, flightTime, apex, hits（何発に1回当たるか。0なら水柱だけ）, splash（水柱の高さ）,
 *   at（当たる前後位置の範囲 [艦尾側, 艦首側]）, blast（命中の爆発の大きさ）
 */
export function bombard(attacker, target, times, options = {}) {
  const {
    guns = 'destroyer',
    flightTime = 0.9,
    apex = 24,
    hits = 2,
    splash = 50,
    at = [-40, 40],
    blast = 0.6,
  } = options;
  const { stage } = attacker;
  times.forEach((time, i) => {
    const landsAt = time + flightTime;
    const isHit = hits > 0 && i % hits === 0;
    const forward = mix(...at, random());
    const point = isHit
      ? positionOn(target, landsAt, forward, scattered(8), 11)
      : positionOn(target, landsAt, forward * 1.6, (i % 4 < 2 ? 1 : -1) * (34 + random() * 40), 2);
    fireSalvo(stage, attacker, point, time, { ...GUNS[guns], flightTime, apex, scatter: isHit ? 16 : 60 });
    if (isHit) explode(stage, point, landsAt + 0.05, blast * (0.8 + random() * 0.5));
    else addShellSplash(stage, point, landsAt + 0.05, splash);
  });
}

/** from から interval 秒ごとに count 回の時刻 */
export const every = (from, interval, count) => Array.from({ length: count }, (_, i) => from + i * interval);

/** 機銃の撃ち合い。from と to は時刻を渡すと位置を返す関数 */
export function strafe(stage, from, to, t0, t1, { interval = 0.05, flightTime = 0.45, spread = 14, color } = {}) {
  const bullets = [];
  for (let time = t0; time < t1; time += interval) {
    if (Math.sin(time * 7) < -0.55) continue; // 連射の切れ目
    const aim = to(time + flightTime).add(
      new THREE.Vector3(scattered(spread), scattered(spread * 0.7), scattered(spread)),
    );
    bullets.push([from(time), aim, time, time + flightTime, 0]);
  }
  addShells(stage, bullets, color);
}

/** 落下傘でゆっくり降りる照明弾。下の海をぼんやり照らす */
export function addStarShell(stage, position, t0, t1, { glow = 2600 } = {}) {
  addParticles(stage, position, {
    motion: MOTION.flame,
    t0,
    t1,
    life: 0.5,
    rise: 4,
    area: [1, 1, 1],
    sizeFrom: 16,
    sizeTo: 10,
    count: 12,
    heat: 2,
    glow: 6,
    opacity: 0.1,
    wind: [-4, 0, 2],
  });
  if (glow) fireGlows.push({ stage, t0, t1, positionAt: () => position, intensity: glow, color: '#ffe2b8' });
}

const UP = new THREE.Vector3(0, 1, 0);
const LIGHT_COLOR = '#dbe8ff';

/**
 * 動く艦 source から動く艦 target へ向け続ける探照灯
 * options: mount（灯のある場所 [前, 右舷, 高さ]）, at（照らす場所）, width（先の広がり）,
 *   glow（照らされた艦の明るさ。0なら照らさない）, sweepFrom（灯をつけた直後、何度ずれた向きから振ってくるか）
 */
export function trackWithSearchlight(source, target, t0, t1, options = {}) {
  const { mount = [6, 0, 32], at = [0, 0, 10], width = 58, glow = 5200, sweepFrom = 0 } = options;
  const { stage } = source;
  const reach = 1.12; // 艦を少し越えたところまで届かせる
  const from = (time) => positionOn(source, time, ...mount);
  const to = (time) => positionOn(target, time, ...at);
  const beam = addSearchlight(stage, from(t0), to(t0), t0, t1, width);
  const builtLength = from(t0).distanceTo(to(t0));
  onStageFrame(stage, (time) => {
    if (time < t0 || time > t1) return;
    beam.position.copy(from(time));
    const direction = to(time).sub(beam.position);
    const sweep = Math.max(0, 1 - (time - t0) / 1.1) ** 2 * sweepFrom * DEG;
    direction.applyAxisAngle(UP, sweep);
    beam.scale.y = (direction.length() * reach) / builtLength;
    beam.quaternion.setFromUnitVectors(UP, direction.normalize());
  });
  if (!glow) return;
  // 光源側の少し手前に置いた灯で、照らされた舷側を浮かび上がらせる
  fireGlows.push({
    stage,
    t0: t0 + (sweepFrom ? 0.7 : 0),
    t1,
    positionAt: (time) => {
      const lit = to(time);
      return lit.add(from(time).sub(lit).setY(0).setLength(95)).setY(46);
    },
    intensity: glow,
    color: LIGHT_COLOR,
  });
}
