/* 艦の火災と、その照り返し */
import { mix } from '../math.js';
import { addFire, addSmoke } from '../world/effects/smoke-and-water.js';
import { positionOn } from './ships.js';

const FOREVER = 9000;

/** 火災の照り返し。{stage, t0, t1, positionAt(時刻), intensity, color}。color は探照灯など炎でない光に使う */
export const fireGlows = [];

/**
 * 走る艦から上がる煙と炎。発生点は t0〜t1 の艦の動きを追い、until まで続く
 * at: [前後, 右舷側, 高さ] / smoke, fire: 大きさ（0なら出さない）/ 残りは煙の設定
 */
export function burnShip(ship, { t0, t1, until = FOREVER, at, smoke, fire, ...smokeOptions }) {
  const [forward, starboard, height] = at;
  const pathTime = [t0, t1];
  const track = Array.from({ length: 8 }, (_, i) => positionOn(ship, mix(t0, t1, i / 7), forward, starboard, height));
  if (smoke) addSmoke(ship.stage, track, t0, until, smoke, { pathTime, count: 200, heat: 0.6, ...smokeOptions });
  if (!fire) return;
  const base = track.map((point) => point.clone().setY(height - 1));
  addFire(ship.stage, base, t0, until, fire, { pathTime, count: 56, glow: 1.7 });
}
