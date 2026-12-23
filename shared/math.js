/* 座標と補間。戦場の座標は 1=1m で、x=東、-z=北、y=高さ */

export const DEG = Math.PI / 180;

/** 地図座標（東, 北, 高さ）を three.js の座標にする */
export const pos = (east, north, height = 0) => new THREE.Vector3(east, height, -north);

export const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smoothstep = (from, to, x) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** 0〜1の進み具合を、ゆっくり始まりゆっくり終わる動きにする */
export const easeInOut = (t) => t * t * (3 - 2 * t);

/** 種から決まる乱数。何度再生しても同じ絵になるよう、演出では Math.random を使わない */
export const createRandom = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const pick = (list, index) => list[(index * 7919) % list.length];
