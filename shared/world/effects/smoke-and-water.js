/* よく使うパーティクルの組み合わせ：水柱、爆発、煙、火災 */
import { addParticles, MOTION } from './particles.js';
import { addRipple } from './water-surface.js';

/** 水しぶきの色。null なら水柱と同じ色にする */
export const splashStyle = { spray: null };

/** 水柱。colors は [明るい色, 暗い色] */
export function addSplash(stage, position, time, height = 70, width = 1, colors = ['#aebbbe', '#8b9ba0']) {
  const [colA, colB] = colors;
  addParticles(stage, position, {
    motion: MOTION.splash,
    t0: time,
    t1: time,
    duration: 0.5,
    life: 4.6,
    rise: height,
    spread: 17 * width,
    sizeFrom: 6 * width,
    sizeTo: 24 * width,
    count: 170,
    colA,
    colB,
    opacity: 0.6,
    wind: [-5, 0, 3],
  });
  const [sprayA, sprayB] = splashStyle.spray || colors;
  addParticles(stage, position, {
    motion: MOTION.debris,
    t0: time,
    t1: time,
    duration: 0.35,
    life: 3.6,
    spread: height * 0.62,
    sizeFrom: 3 * width,
    sizeTo: 11 * width,
    count: 120,
    heat: 0,
    opacity: 0.5,
    colA: sprayA,
    colB: sprayB,
    direction: [0, 1.1, 0],
  });
  addRipple(stage, position, time, 1.3 * height);
}

/** 爆発。爆煙と破片 */
export function addExplosion(stage, position, time, size = 1, options = {}) {
  addParticles(stage, position, {
    motion: MOTION.burst,
    t0: time,
    t1: time,
    duration: 0.25 * size ** 0.3,
    life: 2.6 + 1.6 * size,
    rise: 26 * size,
    spread: 24 * size,
    sizeFrom: 12 * size,
    sizeTo: 42 * size,
    count: Math.min(300, 60 + 50 * size),
    heat: 2.6,
    glow: 3.6,
    opacity: 0.88,
    colA: '#39342f',
    colB: '#1c1815',
    ...options,
  });
  addParticles(stage, position, {
    motion: MOTION.debris,
    t0: time,
    t1: time,
    duration: 0.12,
    life: 2.6,
    spread: 46 * size ** 0.8,
    sizeFrom: 1.6 * size ** 0.7,
    sizeTo: 0.7,
    count: 50,
    heat: 1.6,
    glow: 4,
    opacity: 0.9,
    colA: '#1a1816',
  });
}

/** t0〜t1 の間、立ちのぼる煙 */
export const addSmoke = (stage, position, t0, t1, size = 1, options = {}) =>
  addParticles(stage, position, {
    t0,
    t1,
    life: 13,
    rise: 120 * size,
    area: [5 * size, 1, 5 * size],
    sizeFrom: 11 * size,
    sizeTo: 104 * size,
    spread: 26 * size,
    count: 190,
    heat: 1,
    glow: 2.1,
    opacity: 0.78,
    ...options,
  });

export const addFire = (stage, position, t0, t1, size = 1, options = {}) =>
  addParticles(stage, position, {
    motion: MOTION.flame,
    t0,
    t1,
    life: 1.3,
    rise: 15 * size,
    area: [6 * size, 0.5, 6 * size],
    sizeFrom: 9 * size,
    sizeTo: 4 * size,
    count: 46,
    heat: 1,
    glow: 2.1,
    opacity: 0.35,
    wind: [-5, 0, 3],
    ...options,
  });
