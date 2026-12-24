/* 米国と豪州の巡洋艦 */
import { DARK_SEA_BLUE, DECK_BLUE, GREY, LIGHT_GREY, SEA_BLUE, STEEL, TEAK, WHITE } from './colors.js';
import { ModelBuilder, points } from './geometry.js';
import { boat, catapult, crane, flags, funnel, gun, house, hull, tripodMast, turret } from './ship-parts.js';

/* ---- 巡洋艦 ---- */
export function brooklyn() {
  const g = new ModelBuilder();
  const L = 185;
  const B = 18.9;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 6.6,
    freeboard: 6.6,
    bowFreeboard: 9.6,
    sternFreeboard: 6.8,
    bowTaper: 0.46,
    bowFullness: 1.9,
    sternTaper: 0.12,
    sternWidth: 0.68,
    rake: 7,
    deckColor: '#7d776b',
  });
  const dk = h.deckHeight;
  points([62, 0], [52, 1], [41.5, 0], [-48, 1], [-58.5, 0]).forEach(([x, u], i) =>
    turret(g, x, dk(x) + (u ? 3.6 : 0.9), i === 2 ? -1 : x > 0 ? 1 : -1, 3, {
      length: 7,
      width: 7.4,
      height: 2.3,
      barrelLength: 6.6,
      barrelRadius: 0.2,
      barbette: u ? 3.6 : 0.9,
      isSmall: true,
    }),
  );
  let y = dk(20);
  house(g, -36, 34, 10.5, y, 2.6);
  let q = house(g, 16, 33, 9.5, y + 2.6, 2.5, { isRounded: true, hasWindows: true, hasLip: true });
  q = house(g, 19, 31, 8, q, 2.4, { isRounded: true, hasWindows: true, hasLip: true });
  g.cylinder(26, q, 0, 2, 3, LIGHT_GREY, { sides: 10 });
  g.box(26, q + 3, 0, 1, 1.3, 4.6, LIGHT_GREY);
  tripodMast(g, 21, y + 4, 24, 1, { top: 0 });
  g.tube([21, y + 26, 0], [21, y + 37, 0], 0.2, LIGHT_GREY);
  g.tube([21, y + 29, -5], [21, y + 29, 5], 0.12, LIGHT_GREY, 3);
  funnel(g, 9, y + 2.4, 2.3, 12.5, { rake: -1.2, stretch: 1.5 });
  funnel(g, -6, y + 2.4, 2.3, 12.5, { rake: -1.2, stretch: 1.5 });
  house(g, -37, -22, 8, y + 2.6, 3, { hasWindows: true });
  tripodMast(g, -25, y + 4, 20, -1, { top: 0 });
  g.cylinder(-31, y + 5.6, 0, 1.9, 2.6, LIGHT_GREY, { sides: 10 });
  g.box(-31, y + 8.2, 0, 1, 1.2, 4.4, LIGHT_GREY);
  g.mirror((m) => {
    for (let i = 0; i < 4; i++) gun(g, -20 + i * 12.5, y + 2.6, m * 4.7, m * 1.3, 1);
    for (let i = 0; i < 2; i++) boat(g, 2 - i * 13, y + 2.7, m * 6.9, 8, 2.3);
  });
  g.mirror((m) => catapult(g, -80, dk(-80), m * 5.2, Math.PI + m * -0.12, m > 0));
  crane(g, -90, dk(-90), 0, 9, 0.6, 8);
  g.line([21, y + 36, 0], [-25, y + 25, 0]);
  g.line([21, y + 34, 0], [86, dk(86) + 1, 0]);
  flags(g, -91, dk(-91));
  return g.build();
}

export function newOrleans() {
  const g = new ModelBuilder();
  const L = 179;
  const B = 18.8;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 6.4,
    freeboard: 6.2,
    bowFreeboard: 9.8,
    sternFreeboard: 5.6,
    steps: [-20, 2.3],
    bowTaper: 0.46,
    bowFullness: 1.9,
    sternTaper: 0.2,
    sternWidth: 0.4,
    rake: 7,
    deckColor: '#8a806c',
  });
  const dk = h.deckHeight;
  points([55, 0], [45, 1], [-49, 0]).forEach(([x, u]) =>
    turret(g, x, dk(x) + (u ? 3.6 : 1), x > 0 ? 1 : -1, 3, {
      length: 8.4,
      width: 7.4,
      height: 2.3,
      barrelLength: 9.4,
      barrelRadius: 0.26,
      barbette: u ? 3.6 : 1,
      isSmall: true,
    }),
  );
  let y = dk(20);
  house(g, -6, 34, 10, y, 2.6);
  let q = house(g, 22, 34, 9, y + 2.6, 2.5, { isRounded: true, hasWindows: true, hasLip: true });
  q = house(g, 24, 33, 7.6, q, 2.4, { isRounded: true, hasWindows: true, hasLip: true });
  g.cylinder(28, q, 0, 1.9, 3.2, LIGHT_GREY, { sides: 10 });
  g.box(28, q + 3.2, 0, 1, 1.2, 4.4, LIGHT_GREY);
  tripodMast(g, 24, y + 4, 22, 1, { top: 0, platforms: [0.7] });
  g.tube([24, y + 25, 0], [24, y + 36, 0], 0.2, LIGHT_GREY);
  funnel(g, 11, y + 2.6, 2.4, 12.5, { stretch: 1.45 });
  funnel(g, -3, y + 2.6, 2.1, 12, { stretch: 1.35 });
  house(g, -34, -17, 13.5, dk(-30), 6.4, { hasLip: true });
  tripodMast(g, -26, dk(-30) + 6, 16, -1, { top: 0 });
  g.mirror((m) => {
    catapult(g, -12, y + 1.2, m * 5.3, m > 0 ? 0.1 : Math.PI - 0.1, 1);
    for (let i = 0; i < 4; i++) gun(g, 30 - i * 8, y + 2.6, m * 4.7, m * 1.3);
    crane(g, -15, dk(-15), m * 6, 13, 2, 9);
  });
  flags(g, -88, dk(-88));
  return g.build();
}

export function omaha() {
  const g = new ModelBuilder();
  const L = 169;
  const B = 16.8;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 4.6,
    freeboard: 5.2,
    bowFreeboard: 8.2,
    sternFreeboard: 4.8,
    steps: [-46, 2.2],
    bowTaper: 0.5,
    bowFullness: 1.7,
    sternTaper: 0.22,
    sternWidth: 0.2,
    rake: 2,
    deckColor: '#7d776b',
  });
  const dk = h.deckHeight;
  const y = dk(20);
  turret(g, 55, dk(55) + 0.9, 1, 2, {
    length: 6.6,
    width: 5.8,
    height: 2.2,
    barrelLength: 6.8,
    barrelRadius: 0.19,
    barbette: 0.9,
    isSmall: true,
  });
  turret(g, -52, dk(-52) + 3, -1, 2, {
    length: 6.6,
    width: 5.8,
    height: 2.2,
    barrelLength: 6.8,
    barrelRadius: 0.19,
    barbette: 3,
    isSmall: true,
  });
  let q = house(g, 34, 46, 9.6, y, 5, { isRounded: true });
  q = house(g, 35, 45, 8, q, 2.4, { isRounded: true, hasWindows: true, hasLip: true });
  q = house(g, 36, 43, 6.4, q, 2.3, { isRounded: true, hasWindows: true, hasLip: true });
  g.mirror((m) => {
    for (const x of [47, -42])
      for (const k of [0, 2.7]) {
        g.cylinder(x, y + k, m * 4.4, 1.9, 2.5, GREY, { sides: 9 });
        g.tube(
          [x + (x > 0 ? 1 : -1), y + k + 1.3, m * 4.4],
          [x + (x > 0 ? 7 : -7), y + k + 1.4, m * 5.6],
          0.18,
          STEEL,
          5,
        );
      }
  });
  tripodMast(g, 37, y + 3, 23, 1, { top: 0 });
  g.cylinder(37, y + 24, 0, 2.6, 2.4, LIGHT_GREY, { sides: 9 });
  g.tube([37, y + 26, 0], [37, y + 37, 0], 0.18, LIGHT_GREY);
  [24, 14, -3, -13].forEach((x) => funnel(g, x, y, 1.75, 14.5, { stretch: 1.15 }));
  house(g, -46, -37, 8, y, 5);
  g.tube([-40, y + 5, 0], [-40, y + 29, 0], 0.4, LIGHT_GREY, 6, 0.15);
  g.line([37, y + 36, 0], [-40, y + 29, 0]);
  g.line([-40, y + 29, 0], [-80, dk(-80) + 2, 0]);
  g.mirror((m) => {
    catapult(g, -27, y, m * 5.4, m * 2.9, m > 0);
    boat(g, 6, y + 0.5, m * 6.6, 8, 2.3);
    boat(g, 31, y + 0.5, m * 6.8, 7, 2.1);
    gun(g, -20, y, m * 3, m * 1.3, 0.8);
  });
  flags(g, -82, dk(-82));
  return g.build();
}

/* 豪重巡オーストラリア：3本煙突 */
export function australia() {
  const g = new ModelBuilder();
  const L = 192;
  const B = 20.8;
  const col = '#6f7c80';
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 6.3,
    freeboard: 8.6,
    bowFreeboard: 11,
    sternFreeboard: 8.4,
    steps: [-52, 2.4],
    bowTaper: 0.42,
    bowFullness: 2,
    sternTaper: 0.24,
    sternWidth: 0.3,
    rake: 6,
    color: col,
    deckColor: TEAK,
    portholes: [2.4, 4.6, 6.6],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  points([62, 0, 1], [50, 1, 1], [-48, 1, -1], [-60, 0, -1]).forEach(([x, u, d]) =>
    turret(g, x, dk(x) + (u ? 3.2 : 0.8), d, 2, {
      length: 8.4,
      width: 7,
      height: 2.6,
      barrelLength: 8.6,
      barrelRadius: 0.26,
      barbette: u ? 3.2 : 0.8,
      isSmall: true,
      color: col,
      topColor: '#626e72',
    }),
  );
  house(g, -34, 38, 10, y, 2.6, { color: col });
  let q = house(g, 25, 38, 10, y + 2.6, 2.6, { isRounded: true, hasWindows: true, hasLip: true, color: col });
  q = house(g, 26, 37, 9, q, 2.5, { isRounded: true, hasWindows: true, hasLip: true, color: col });
  q = house(g, 27, 36, 8, q, 2.4, { isRounded: true, hasWindows: true, hasLip: true, color: col });
  g.cylinder(31, q, 0, 1.8, 2.4, LIGHT_GREY, { sides: 10 });
  for (const x of [13, 1, -10]) funnel(g, x, y + 2.6, 2.1, 15, { stretch: 1.4, color: col, capColor: col });
  tripodMast(g, 20, y + 3, 25, 1, { top: 0, color: col });
  g.tube([20, y + 27, 0], [20, y + 37, 0], 0.2, LIGHT_GREY);
  tripodMast(g, -20, y + 3, 23, -1, { top: 0, color: col });
  g.tube([-20, y + 25, 0], [-20, y + 34, 0], 0.18, LIGHT_GREY);
  g.line([20, y + 36, 0], [-20, y + 33, 0]);
  g.line([20, y + 34, 0], [88, dk(88) + 1, 0]);
  g.mirror((m) => {
    for (let i = 0; i < 2; i++) gun(g, 8 - i * 8, y + 2.6, m * 5.6, m * 1.3);
    for (let i = 0; i < 3; i++) boat(g, 2 - i * 10, y + 2.8, m * 7.4, 9, 2.4, WHITE);
    gun(g, -26, y + 2.6, m * 4.5, m * 1.3);
  });
  flags(g, -93, dk(-93), 'jp');
  return g.build();
}

/* アトランタ級防空巡洋艦：連装の5インチ砲塔を前後に3段ずつ重ねる */
export function atlanta() {
  const g = new ModelBuilder();
  const L = 165;
  const paint = { color: SEA_BLUE };
  const h = hull(g, {
    length: L,
    beam: 16.2,
    draft: 6.2,
    freeboard: 5.8,
    bowFreeboard: 9.4,
    sternFreeboard: 5,
    bowTaper: 0.5,
    bowFullness: 1.8,
    sternTaper: 0.2,
    sternWidth: 0.4,
    rake: 6,
    color: SEA_BLUE,
    deckColor: DECK_BLUE,
    portholes: [2.4],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  const addTwin = (x, z, up, direction, options) =>
    turret(g, x, dk(x) + up, direction, 2, {
      length: 5.4,
      width: 4.9,
      height: 2.6,
      barrelLength: 5.2,
      barrelRadius: 0.15,
      barbette: up,
      isSmall: true,
      color: SEA_BLUE,
      topColor: DARK_SEA_BLUE,
      z,
      ...options,
    });
  points([53, 0.7], [44.5, 3.2], [36, 5.7], [-55, 0.7], [-46.5, 3.2], [-38, 5.7]).forEach(([x, up]) =>
    addTwin(x, 0, up, x > 0 ? 1 : -1),
  );
  g.mirror((m) => addTwin(-29, m * 5.2, 2.8, -1, { train: m * 0.5 }));
  house(g, -42, 40, 9, y, 2.7, paint);
  house(g, 14, 32, 8, y + 2.7, 2.6, paint);
  let top = y + 5.3;
  for (const [length, width] of points([13, 8.6], [11, 7.4]))
    top = house(g, 24 - length / 2, 24 + length / 2, width, top, 2.5, {
      isRounded: true,
      hasWindows: true,
      hasLip: true,
      ...paint,
    });
  g.cylinder(24, top, 0, 1.8, 3, SEA_BLUE, { sides: 10 });
  g.box(24, top + 3, 0, 1.4, 1.5, 4.6, LIGHT_GREY);
  tripodMast(g, 18, y + 4, 22, 1, { top: 0, color: SEA_BLUE });
  g.tube([18, y + 25, 0], [18, y + 34, 0], 0.18, LIGHT_GREY);
  g.box(18.4, y + 27, 0, 0.3, 2.4, 3.4, LIGHT_GREY);
  for (const x of [8, -9]) funnel(g, x, y + 2.7, 2.2, 12, { stretch: 1.5, ...paint, capColor: '#1b2024' });
  house(g, -36, -18, 7, y + 2.7, 2.8, paint);
  g.cylinder(-24, y + 5.5, 0, 1.8, 3.4, SEA_BLUE, { sides: 10 });
  g.box(-24, y + 8.9, 0, 1.4, 1.5, 4.6, LIGHT_GREY);
  g.tube([-19, y + 5, 0], [-19.6, y + 25, 0], 0.3, LIGHT_GREY, 5, 0.12);
  g.mirror((m) => {
    // 魚雷発射管
    for (let i = 0; i < 4; i++)
      g.tube([-4, y + 0.9, m * (5.4 + i * 0.6)], [3.6, y + 0.9, m * (5.4 + i * 0.6)], 0.28, STEEL, 6);
    for (let i = 0; i < 2; i++) boat(g, 13 - i * 9, y + 2.8, m * 6, 7.4, 2.1);
    for (const x of [28, 4, -16]) gun(g, x, y + 2.7, m * 4.2, m * 1.3, 0.7);
  });
  g.line([18, y + 33, 0], [-19.6, y + 24, 0]);
  g.line([18, y + 30, 0], [L * 0.46, dk(L * 0.46) + 1, 0]);
  flags(g, -L * 0.488, dk(-L * 0.488));
  return g.build();
}
