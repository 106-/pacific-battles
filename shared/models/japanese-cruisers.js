/* 日本の巡洋艦 */
import { kingfisher2 } from './american-aircraft.js';
import { LIGHT_GREY, STEEL } from './colors.js';
import { ModelBuilder, attachRotated, points } from './geometry.js';
import { boat, catapult, flags, funnel, gun, house, hull, splitInTwo, tripodMast, turret } from './ship-parts.js';

/* 日本重巡：妙高型・青葉型 */
function japaneseCruiser(o) {
  const g = new ModelBuilder();
  const { length: L, beam: B } = o;
  const col = '#525d64';
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 6.3,
    freeboard: 6,
    bowFreeboard: 9.4,
    sternFreeboard: 5.2,
    steps: [-L * 0.12, 1.8],
    bowTaper: 0.48,
    bowFullness: 1.8,
    sternTaper: 0.24,
    sternWidth: 0.22,
    rake: 9,
    color: col,
    deckColor: '#6b5446',
    sections: 32,
    portholes: [2.2, 4.2],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  for (const [x, u, d] of o.turrets)
    turret(g, x, dk(x) + (u ? 3.4 : 0.8), d, 2, {
      length: 7.6,
      width: 6.6,
      height: 2.3,
      barrelLength: 8.6,
      barrelRadius: 0.26,
      barbette: u ? 3.4 : 0.8,
      isSmall: true,
      color: col,
      topColor: '#47525a',
    });
  const bx = o.bridge;
  let q = y;
  for (const [l, w, hh] of points(
    [17, 9.6, 2.6],
    [15, 9, 2.4],
    [13.5, 8.6, 2.4],
    [12, 8.8, 2.3],
    [10, 7.6, 2.2],
    [7.4, 6.4, 2],
  ).slice(0, o.bridgeLevels))
    q = house(
      g,
      bx - l * 0.55 * (o.bridgeWidth || 1),
      bx + l * 0.45 * (o.bridgeWidth || 1),
      w * (o.bridgeWidth ? 1.2 : 1),
      q,
      hh * (o.bridgeWidth ? 1.08 : 1),
      { isRounded: true, hasWindows: true, hasLip: true, color: col },
    );
  g.box(bx - 1, q, 0, 1.1, 1.5, 6.2, LIGHT_GREY);
  g.cylinder(bx - 3, q, 0, 1.4, 2.6, LIGHT_GREY, { sides: 9 });
  tripodMast(g, bx - 10, y + 4, 21, 1, { top: 0, color: col });
  g.tube([bx - 10, y + 24, 0], [bx - 10, y + 34, 0], 0.2, LIGHT_GREY);
  g.tube([bx - 10, y + 27, -4.4], [bx - 10, y + 27, 4.4], 0.12, LIGHT_GREY, 3);
  const [f1, f2] = o.funnels;
  funnel(g, f1, y + 2.6, 2.7, 12.5, { stretch: 1.7, rake: -3.4, color: col });
  g.tube([f1 + 5, y + 3, 0], [f1 - 1, y + 11, 0], 1.9, col, 10, 1.7);
  funnel(g, f2, y + 2.6, 2, 11.5, { stretch: 1.3, rake: -2.6, color: col });
  house(g, f2 - 24, f1 + 5, 9, y, 2.6, { color: col });
  tripodMast(g, f2 - 13, y + 2.6, 19, -1, { top: 0, color: col });
  g.tube([f2 - 13, y + 20, 0], [f2 - 13, y + 29, 0], 0.18, LIGHT_GREY);
  g.mirror((m) => {
    for (let i = 0; i < 2; i++) {
      gun(g, f1 - 3 - i * 9, y + 2.6, m * 5.4, m * 1.3, 1);
    }
    for (let i = 0; i < 2; i++) boat(g, f2 - 3 - i * 10, y + 0.6, m * (B * 0.38), 8, 2.2, col);
    catapult(g, f2 - 22, dk(f2 - 22) + 1, m * 6, Math.PI + m * -0.2, 0);
  });
  for (let i = 0; i < 4; i++)
    g.mirror((m) =>
      g.tube([f2 - 8 + i * 1, y + 1.2, m * 3], [f2 - 8 + i * 1 + 0.3, y + 1.2, m * (B * 0.5 + 1)], 0.3, STEEL, 6),
    );
  g.line([bx - 10, y + 33, 0], [f2 - 13, y + 28, 0]);
  g.line([bx - 10, y + 31, 0], [L * 0.46, dk(L * 0.46) + 1.5, 0]);
  g.line([f2 - 13, y + 28, 0], [-L * 0.46, dk(-L * 0.46) + 2, 0]);
  if (o.hasFlightDeck) {
    g.box(-L * 0.33, dk(-L * 0.33) + 0.05, 0, L * 0.26, 0.3, B * 0.74, '#565c58');
    for (let i = 0; i < 4; i++)
      attachRotated(g, kingfisher2, -L * 0.24 - i * 11, dk(-L * 0.33) + 2.6, (i % 2 ? 1 : -1) * 4, 0.3, 0.9);
  }
  flags(g, -L * 0.485, dk(-L * 0.485), 'jp');
  return o.asBuilder ? g : g.build();
}

export const myoko = () =>
  japaneseCruiser({
    length: 203.8,
    beam: 19.5,
    turrets: points([70, 0, 1], [59, 1, 1], [48, 0, -1], [-52, 1, -1], [-63, 0, -1]),
    bridge: 33,
    bridgeLevels: 6,
    funnels: [12, -8],
  });

export const aoba = () =>
  japaneseCruiser({
    length: 185,
    beam: 17.6,
    turrets: points([62, 0, 1], [51, 1, 1], [-52, 0, -1]),
    bridge: 36,
    bridgeLevels: 5,
    funnels: [14, -4],
  });

export const atago = () =>
  japaneseCruiser({
    length: 203.8,
    beam: 20.7,
    turrets: points([71, 0, 1], [60, 1, 1], [49, 0, -1], [-52, 1, -1], [-63, 0, -1]),
    bridge: 31,
    bridgeLevels: 6,
    bridgeWidth: 1.32,
    funnels: [11, -9],
  });

export const tone = () =>
  japaneseCruiser({
    length: 201.6,
    beam: 19.4,
    turrets: points([72, 0, 1], [61, 1, 1], [50, 0, -1], [39, 0, -1]),
    bridge: 24,
    bridgeLevels: 5,
    funnels: [5, -10],
    hasFlightDeck: true,
  });

export const mogami = () =>
  japaneseCruiser({
    length: 200.6,
    beam: 20.2,
    turrets: points([70, 0, 1], [59, 1, 1], [48, 0, 1]),
    bridge: 30,
    bridgeLevels: 5,
    funnels: [12, 1],
    hasFlightDeck: true,
  });

/* 軽巡 長良：3本煙突、単装砲7門 */
export function nagara() {
  const g = new ModelBuilder();
  const L = 162.2;
  const B = 14.2;
  const col = '#525d64';
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 4.8,
    freeboard: 4.6,
    bowFreeboard: 7.4,
    sternFreeboard: 4,
    steps: [L * 0.19, 2.2],
    bowTaper: 0.5,
    bowFullness: 1.8,
    sternTaper: 0.24,
    sternWidth: 0.2,
    rake: 7,
    color: col,
    deckColor: '#6b5446',
    sections: 30,
    portholes: [2],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  const T = (x, yy, d, z = 0) =>
    turret(g, x, yy + 0.4, d, 1, {
      length: 4.4,
      width: 3.8,
      height: 2.2,
      barrelLength: 6,
      barrelRadius: 0.16,
      barbette: 0.4,
      isSmall: true,
      color: col,
      z,
    });
  T(66, dk(66), 1);
  T(56, dk(56) + 2.2, 1);
  house(g, 51, 58, 6, dk(54), 2.2, { color: col });
  T(20, y + 2.4, 1, 4.6);
  T(20, y + 2.4, 1, -4.6);
  T(-34, y + 2.4, -1);
  T(-54, y + 2.4, -1);
  T(-66, dk(-66), -1);
  house(g, -58, 46, 6.4, y, 2.4, { color: col });
  let q = dk(42);
  for (const [l, w, hh] of points([11, 8.4, 2.6], [10, 7.6, 2.5], [8.6, 7, 2.4], [6.4, 5.4, 2.1]))
    q = house(g, 40 - l * 0.45, 40 + l * 0.5, w, q, hh, {
      isRounded: true,
      hasWindows: true,
      hasLip: true,
      color: col,
    });
  g.cylinder(40, q, 0, 1.6, 1.8, col, { sides: 10 });
  g.tube([34, y + 4, 0], [31, y + 31, 0], 0.42, LIGHT_GREY, 6, 0.16);
  g.mirror((m) => g.tube([29, y + 4, m * 2.6], [32, y + 22, m * 0.3], 0.3, LIGHT_GREY, 5));
  g.box(32, y + 22, 0, 2.4, 2, 3, col);
  for (const x of [21, 10, -1]) funnel(g, x, y + 2.2, 1.75, 12.4, { stretch: 1.25, rake: -0.8, color: col });
  g.tube([-26, y + 4, 0], [-29, y + 24, 0], 0.36, LIGHT_GREY, 6, 0.15);
  g.line([31, y + 30, 0], [-29, y + 24, 0]);
  g.line([-29, y + 24, 0], [-77, dk(-77) + 2, 0]);
  g.line([31, y + 28, 0], [74, dk(74) + 1.5, 0]);
  catapult(g, -42, y + 2.4, 0, Math.PI + 0.2, 1);
  g.mirror((m) => {
    for (const x of [30, -14]) g.box(x, y + 0.2, m * 5.4, 7.4, 1.3, 2.2, STEEL);
    boat(g, 8, y + 2.6, m * 4.6, 8, 2.1);
    boat(g, -10, y + 2.6, m * 4.6, 8, 2.1);
  });
  flags(g, -L * 0.485, dk(-L * 0.485), 'jp');
  return g.build();
}

/* 軽巡 阿賀野型：1本煙突、連装砲3基、後部に水偵の甲板 */
export function agano() {
  const g = new ModelBuilder();
  const L = 174.5;
  const B = 15.2;
  const col = '#525d64';
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 5.6,
    freeboard: 5.4,
    bowFreeboard: 8.6,
    sternFreeboard: 4.6,
    steps: [-L * 0.1, 1.6],
    bowTaper: 0.5,
    bowFullness: 1.75,
    sternTaper: 0.24,
    sternWidth: 0.24,
    rake: 9,
    color: col,
    deckColor: '#6b5446',
    sections: 32,
    portholes: [2.2],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  for (const [x, lift, direction] of points([58, 0, 1], [47, 1, 1], [-50, 0, -1]))
    turret(g, x, dk(x) + (lift ? 3.2 : 0.7), direction, 2, {
      length: 7,
      width: 6,
      height: 2.2,
      barrelLength: 7.6,
      barrelRadius: 0.21,
      barbette: lift ? 3.2 : 0.7,
      isSmall: true,
      color: col,
      topColor: '#47525a',
    });
  const bridge = 31;
  let top = y;
  for (const [l, w, height] of points(
    [15, 9, 2.6],
    [13, 8.4, 2.5],
    [11, 7.8, 2.4],
    [9.4, 7.4, 2.3],
    [7.4, 6, 2.1],
    [5, 4.6, 1.9],
  ))
    top = house(g, bridge - l * 0.52, bridge + l * 0.48, w, top, height, {
      isRounded: true,
      hasWindows: true,
      hasLip: true,
      color: col,
    });
  g.box(bridge, top, 0, 1.1, 1.5, 5.6, LIGHT_GREY);
  g.cylinder(bridge - 1.4, top, 0, 1.2, 2.4, LIGHT_GREY, { sides: 9 });
  tripodMast(g, bridge - 9, y + 4, 20, 1, { top: 0, color: col });
  g.tube([bridge - 9, y + 23, 0], [bridge - 9, y + 31, 0], 0.18, LIGHT_GREY);
  g.tube([bridge - 9, y + 26, -4], [bridge - 9, y + 26, 4], 0.12, LIGHT_GREY, 3);
  house(g, -20, 23, 7.4, y, 2.6, { color: col });
  funnel(g, 9, y + 2.6, 2.7, 12.4, { stretch: 2, rake: -2.8, color: col });
  // 煙突の後ろの魚雷発射管と、水偵を載せる甲板
  for (const x of [-7, -17])
    for (let i = 0; i < 4; i++) g.tube([x - 4, y + 3.4, i - 1.5], [x + 4, y + 3.4, i - 1.5], 0.36, STEEL, 6);
  g.box(-26, y + 3.4, 0, 17, 0.35, 11, '#565c58');
  g.mirror((m) => {
    for (const x of [-33, -19]) g.tube([x, y, m * 4.6], [x, y + 3.5, m * 4.6], 0.24, STEEL);
    for (const x of [17, 1]) gun(g, x, y + 2.6, m * 5, m * 1.3, 1);
    boat(g, 22, y + 0.6, m * 5.6, 8, 2.2, col);
    boat(g, -3, y + 0.6, m * 5.6, 8, 2.2, col);
  });
  catapult(g, -39, dk(-39) + 1, 0, Math.PI, 0);
  attachRotated(g, kingfisher2, -25, y + 5.9, -2.2, 0.35, 0.9);
  tripodMast(g, -32, y, 16, -1, { top: 0, color: col });
  g.line([bridge - 9, y + 30, 0], [-32, y + 16, 0]);
  g.line([-32, y + 16, 0], [-L * 0.46, dk(-L * 0.46) + 2, 0]);
  g.line([bridge - 9, y + 28, 0], [L * 0.46, dk(L * 0.46) + 1.5, 0]);
  flags(g, -L * 0.485, dk(-L * 0.485), 'jp');
  return g.build();
}

export const mikumaClass = (asBuilder) =>
  japaneseCruiser({
    length: 200.6,
    beam: 20.2,
    turrets: points([70, 0, 1], [59, 1, 1], [48, 0, -1], [-51, 1, -1], [-62, 0, -1]),
    bridge: 30,
    bridgeLevels: 4,
    funnels: [12, -7],
    asBuilder,
  });

/* 艦首を失った最上 */
export const mogamiWithoutBow = () => splitInTwo(mikumaClass(true), 82, 20.2, 7, 6.3)[0];

/** 船体が折れた摩耶。[艦尾側, 艦首側] */
export const mayaHalves = () =>
  splitInTwo(
    japaneseCruiser({
      length: 203.8,
      beam: 20.7,
      turrets: points([71, 0, 1], [60, 1, 1], [49, 0, -1], [-52, 1, -1], [-63, 0, -1]),
      bridge: 31,
      bridgeLevels: 6,
      bridgeWidth: 1.32,
      funnels: [11, -9],
      asBuilder: true,
    }),
    46,
    20.7,
    8,
    6.3,
  );
