/* 補助艦艇、潜水艦、小型艇 */
import { fuselage } from './aircraft-parts.js';
import { pby } from './american-aircraft.js';
import { GLASS, GREY, HAZE_GREY, LIGHT_GREY, PALE_GREY, STEEL, TEAK, WHITE } from './colors.js';
import { ModelBuilder, attachRotated, points } from './geometry.js';
import { boat, crane, flags, funnel, gun, house, hull } from './ship-parts.js';

/* ---- 補助艦 ---- */
function auxiliary(o) {
  const g = new ModelBuilder();
  const { length: L, beam: B } = o;
  const col = o.color || GREY;
  const F = o.freeboard || 6.5;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: o.draft || 6.5,
    freeboard: F,
    bowFreeboard: F * 1.45,
    sternFreeboard: F * 1.15,
    steps: o.steps,
    bowTaper: 0.36,
    bowFullness: 2,
    sternTaper: 0.24,
    sternWidth: 0.3,
    rake: o.rake ?? 3,
    color: col,
    sections: 26,
    deckColor: o.deckColor,
  });
  const dk = h.deckHeight;
  const y = dk(0);
  for (const [x0, x1, w, lv] of o.houses) {
    let q = dk((x0 + x1) / 2);
    for (let i = 0; i < lv; i++)
      q = house(g, x0 + i * 1.2, x1 - i * 1.2, w * B - i * 1.2, q, 2.6, {
        hasWindows: true,
        hasLip: true,
        isRounded: x0 > 0,
        color: col,
        topColor: o.houseTopColor,
      });
  }
  for (const [x, r, hh] of o.funnels)
    funnel(g, x, y + (o.funnelBase ?? 5), r, hh, { color: o.funnelColor || col, stretch: 1.2 });
  for (const [x, hh] of o.masts) {
    g.tube([x, dk(x), 0], [x, dk(x) + hh, 0], 0.5, o.color || LIGHT_GREY, 6, 0.2);
    if (o.hasBooms)
      for (const s of [1, -1]) {
        const e = [x + s * 13, dk(x) + hh * 0.42, 2.5 * s];
        g.tube([x, dk(x) + 3, 0], e, 0.24, LIGHT_GREY, 4);
        g.line([x, dk(x) + hh * 0.9, 0], e);
      }
  }
  g.line([o.masts[0][0], dk(o.masts[0][0]) + o.masts[0][1], 0], [o.masts[1][0], dk(o.masts[1][0]) + o.masts[1][1], 0]);
  g.mirror((m) => {
    for (let i = 0; i < (o.boats ?? 4); i++)
      boat(g, -L * 0.12 + i * L * 0.085, y + (o.boatHeight ?? 5.4), m * B * 0.4, 8, 2.4, o.boatColor || GREY);
  });
  if (o.addExtras) o.addExtras(g, dk, h);
  if (o.guns !== 0) for (const x of [L * 0.42, -L * 0.42]) gun(g, x, dk(x), 0, x > 0 ? 0 : Math.PI, 1.1);
  flags(g, -L * 0.485, dk(-L * 0.485), o.flag);
  return g.build();
}

export const vestal = () =>
  auxiliary({
    length: 142,
    beam: 18.3,
    freeboard: 6.8,
    houses: points([14, 34, 0.6, 3], [-34, 8, 0.55, 2]),
    funnels: [[-4, 2, 13]],
    masts: points([42, 32], [-42, 32]),
    hasBooms: true,
    addExtras(g, dk) {
      crane(g, -14, dk(0) + 5, 5, 12, 1, 12);
      crane(g, 10, dk(0) + 3, -5, 12, -1, 12);
    },
  });

export const destroyerTender = () =>
  auxiliary({
    length: 147,
    beam: 18.6,
    freeboard: 7.4,
    houses: points([8, 34, 0.7, 3], [-46, 6, 0.66, 2]),
    funnels: [[2, 2.3, 14]],
    masts: points([36, 28], [-40, 28]),
    hasBooms: true,
  });

export const curtiss = () =>
  auxiliary({
    length: 161,
    beam: 21,
    freeboard: 8,
    rake: 7,
    houses: points([12, 42, 0.62, 4], [-30, 12, 0.6, 3]),
    funnels: points([14, 2.2, 13], [-2, 2.2, 13]),
    funnelBase: 9,
    masts: points([24, 34], [-30, 30]),
    addExtras(g, dk) {
      g.box(-52, dk(-52), 0, 44, 0.3, 17, STEEL);
      crane(g, -31, dk(-31), 6, 15, 2.6, 16);
      crane(g, -31, dk(-31), -6, 15, -2.6, 16);
      attachRotated(g, pby, -56, dk(-56) + 3.4, 0, Math.PI, 0.95);
    },
  });

export const cargo = () =>
  auxiliary({
    length: 150,
    beam: 21,
    freeboard: 8,
    houses: points([-6, 20, 0.75, 4], [-68, -58, 0.6, 2]),
    funnels: [[2, 2.4, 11]],
    funnelBase: 10,
    masts: points([42, 26], [-38, 26]),
    hasBooms: true,
  });

export const neosho = () =>
  auxiliary({
    length: 168.6,
    beam: 22.9,
    freeboard: 5.2,
    draft: 9,
    rake: 6,
    steps: points([56, -0], [-40, -2.6]),
    houses: points([12, 28, 0.8, 4], [-70, -44, 0.7, 2]),
    funnels: [[-56, 2.6, 12]],
    funnelBase: 6,
    masts: points([38, 24], [-22, 24]),
    hasBooms: true,
    boats: 0,
    addExtras(g, dk) {
      g.box(-6, dk(-6) + 2.4, 0, 96, 0.3, 2, STEEL, { hasBottom: true });
      g.mirror((m) => {
        for (let i = 0; i < 3; i++)
          g.tube(
            [-38, dk(0) + 1 + (i % 2) * 0.5, m * (2 + i * 0.9)],
            [50, dk(0) + 1 + (i % 2) * 0.5, m * (2 + i * 0.9)],
            0.26,
            '#6b4a3a',
            5,
          );
      });
      for (let i = 0; i < 7; i++) g.mirror((m) => g.cylinder(-34 + i * 12, dk(0), m * 7, 1, 1, STEEL, { sides: 8 }));
    },
  });

export const solace = () =>
  auxiliary({
    length: 125,
    beam: 18.9,
    freeboard: 7,
    color: WHITE,
    houseTopColor: '#d8d6cc',
    deckColor: TEAK,
    houses: [[-34, 32, 0.8, 3]],
    funnels: [[2, 2.6, 11]],
    funnelColor: '#d9b65a',
    funnelBase: 8,
    masts: points([36, 28], [-36, 28]),
    boatHeight: 8.5,
    boatColor: WHITE,
    guns: 0,
    addExtras(g, dk, h) {
      g.mirror((m) => {
        for (const x of [34, -34]) {
          const z = (h.halfBeam(x) + 0.12) * m;
          g.box(x, 3.1, z, 5, 1.5, 0.12, '#c23a30');
          g.box(x, 1.4, z, 1.5, 5, 0.12, '#c23a30');
        }
        g.box(0, 3.2, (9.5 + 0.08) * m, 110, 0.9, 0.1, '#2e7d4f');
      });
      g.box(2, 18, 0, 1.4, 3.6, 6.7, '#c23a30');
    },
  });

export const japaneseTransport = () =>
  auxiliary({
    length: 128,
    beam: 17.5,
    freeboard: 7,
    flag: 'jp',
    color: '#5a5f5c',
    houses: points([-6, 16, 0.75, 3], [-56, -48, 0.6, 1]),
    funnels: [[2, 2.1, 10]],
    funnelBase: 8,
    masts: points([36, 24], [-34, 24]),
    hasBooms: true,
    guns: 0,
  });

export const japaneseMinelayer = () =>
  auxiliary({
    length: 124,
    beam: 15.7,
    freeboard: 6.2,
    flag: 'jp',
    color: '#535d63',
    houses: points([14, 34, 0.7, 4], [-30, 8, 0.55, 2]),
    funnels: [[2, 2.2, 12]],
    funnelBase: 6,
    masts: points([30, 26], [-34, 22]),
  });

export const oglala = () =>
  auxiliary({
    length: 118,
    beam: 16,
    freeboard: 6.4,
    rake: 1,
    houses: points([10, 30, 0.7, 3], [-40, 8, 0.62, 2]),
    funnels: points([10, 1.7, 14], [-4, 1.7, 14]),
    masts: points([34, 28], [-34, 28]),
  });

export function submarine(L = 93, fl = 1) {
  const g = new ModelBuilder();
  const h = hull(g, {
    length: L,
    beam: 8.2,
    draft: 4.4,
    freeboard: 1.6,
    bowFreeboard: 3.2,
    sternFreeboard: 1.3,
    bowTaper: 0.55,
    bowFullness: 1.6,
    sternTaper: 0.45,
    sternWidth: 0.04,
    rake: 3,
    sections: 22,
    color: '#2b2f33',
    deckColor: '#33383c',
    noPortholes: true,
  });
  const y = h.deckHeight(2);
  g.extrude(points([9, 0], [6, 1.5], [-5, 1.5], [-8, 0.5], [-8, -0.5], [-5, -1.5], [6, -1.5]), y, y + 4.4, '#2b2f33', {
    taper: 0.95,
  });
  g.tube([1, y + 4, 0], [1, y + 11, 0], 0.22, STEEL);
  g.tube([3, y + 4, 0], [3, y + 9.5, 0], 0.18, STEEL);
  gun(g, 14, y, 0, 0, 0.8);
  if (fl) flags(g, -L * 0.47, h.deckHeight(-L * 0.47));
  return g.build();
}

export function midgetSubmarine() {
  const g = new ModelBuilder();
  fuselage(
    g,
    points([-12, 0.1, 0, 1], [-10, 0.6, 0, 1], [-6, 0.95, 0, 1], [7, 0.95, 0, 1], [10.5, 0.7, 0, 1], [11.8, 0.2, 0, 1]),
    '#23282b',
  );
  g.extrude(points([1.4, 0], [0.8, 0.5], [-1, 0.5], [-1.5, 0], [-1, -0.5], [0.8, -0.5]), 0.8, 2.7, '#23282b');
  g.tube([0.2, 2.6, 0], [0.2, 5, 0], 0.08, STEEL);
  return g.build();
}

/* ---- 浮きドック YFD-2 ---- */
export function floatingDock() {
  const g = new ModelBuilder();
  g.box(0, -3, 0, 122, 4, 37, '#6d6f6a', { topColor: '#84857d' });
  g.mirror((m) => {
    g.box(0, 1, m * 16.4, 122, 11, 4.2, '#7b7e79', { topColor: '#8d8f86' });
    for (let i = 0; i < 20; i++) g.box(-57 + i * 6, 1, m * 18.6, 0.5, 10.5, 0.5, STEEL);
    crane(g, m * 30, 12, m * 16.4, 11, m * -1.8, 12);
  });
  for (let i = 0; i < 20; i++) g.box(-48 + i * 5, 1, 0, 1.5, 1.3, 4, '#6b5335');
  return g.build();
}

/* 魚雷艇・上陸用舟艇・戦車揚陸艦 */
export function torpedoBoat() {
  const g = new ModelBuilder();
  const h = hull(g, {
    length: 24.4,
    beam: 6.3,
    draft: 1.4,
    freeboard: 1.7,
    bowFreeboard: 2.7,
    sternFreeboard: 1.4,
    bowTaper: 0.5,
    bowFullness: 1.9,
    sternTaper: 0.1,
    sternWidth: 0.86,
    rake: 1.6,
    sections: 14,
    color: '#3d4b44',
    deckColor: '#48564d',
    noPortholes: true,
    noRails: true,
  });
  const y = h.deckHeight(0);
  g.box(1.6, y, 0, 7.4, 1.5, 2.9, '#3d4b44', { taper: 0.92, topColor: '#48564d' });
  g.box(3.2, y + 1.5, 0, 2.8, 1.1, 2.4, '#3d4b44', { taper: 0.86 });
  g.box(4.4, y + 1.7, 0, 0.5, 0.6, 2.2, GLASS);
  g.tube([0.6, y + 1.4, 0], [0, y + 7, 0], 0.1, PALE_GREY, 4);
  g.box(0, y + 6.4, 0, 0.7, 0.7, 1.2, HAZE_GREY);
  g.mirror((m) => {
    for (const x of [4.6, -3.6]) g.tube([x - 3, y + 0.5, m * 2.3], [x + 3, y + 0.8, m * 2.9], 0.33, '#2e3a35', 7);
    g.cylinder(-1.6, y, m * 1.3, 0.7, 1, STEEL, { sides: 8 });
    g.tube([-1.6, y + 1.2, m * 1.3], [-0.2, y + 1.7, m * 1.8], 0.08, STEEL, 4);
  });
  g.cylinder(-8.6, y - 0.2, 0, 0.9, 0.8, STEEL, { sides: 8 });
  g.tube([-8.6, y + 1, 0], [-11.6, y + 1.7, 0], 0.12, STEEL, 5);
  return g.build();
}

export function landingCraft() {
  const g = new ModelBuilder();
  g.extrude(points([5.4, -1.5], [5.4, 1.5], [-5.2, 1.6], [-5.2, -1.6]), -0.6, 0.4, '#4b5a50', { taper: 1.04 });
  g.mirror((m) => g.box(0, 0.4, m * 1.55, 10.6, 1.3, 0.2, '#53635a'));
  g.box(5.3, 0.3, 0, 0.25, 1.9, 3, '#5d6d63');
  g.box(-4.4, 0.4, 0, 1.8, 1.2, 3, '#53635a');
  for (let i = 0; i < 10; i++) g.box(3.6 - (i >> 1) * 1.35, 0.5, i % 2 ? 0.65 : -0.65, 0.55, 1.25, 0.6, '#6b6a4a');
  return g.build();
}

export function landingShip() {
  const g = new ModelBuilder();
  const col = '#51616a';
  const h = hull(g, {
    length: 100,
    beam: 15.2,
    draft: 2.6,
    freeboard: 6.6,
    bowFreeboard: 8.6,
    sternFreeboard: 6.6,
    bowTaper: 0.18,
    bowFullness: 2.6,
    sternTaper: 0.16,
    sternWidth: 0.7,
    rake: 2.4,
    sections: 22,
    color: col,
    deckColor: '#4a565d',
    portholes: [2.4],
  });
  const y = h.deckHeight(0);
  house(g, -40, -26, 11, y, 2.8, { color: col });
  house(g, -38, -29, 9, y + 2.8, 2.8, { hasWindows: true, hasLip: true, color: col });
  g.tube([-34, y + 5, 0], [-34, y + 17, 0], 0.3, PALE_GREY, 5);
  for (let i = 0; i < 14; i++)
    g.box(-18 + (i % 7) * 8.4, y, (i < 7 ? -1 : 1) * 3.2, 5.4, 2.1, 2.4, i % 3 ? '#5b6247' : '#4d5a49');
  for (const x of [44, -46]) g.mirror((m) => gun(g, x, h.deckHeight(x), m * 3.6, m * 1.2, 0.8));
  g.mirror((m) => boat(g, -16, y + 2, m * 7.4, 10, 2.8, col));
  flags(g, -49, h.deckHeight(-49));
  return g.build();
}

/** 水陸両用車（LVT）。水面に浮かんだ高さで作り、履帯の下端は -1.1 */
export function amphibiousTractor() {
  const g = new ModelBuilder();
  const color = '#4f5d62';
  g.extrude(points([3.9, -1.1], [3.9, 1.1], [-3.8, 1.1], [-3.8, -1.1]), -0.9, 1, color, { taper: 1.04 });
  g.mirror((m) => {
    // 履帯は前後が丸く持ち上がる
    const profile = points([-3.4, -1.1], [3, -1.1], [4, -0.1], [3.5, 0.9], [-3.7, 0.9], [-4, 0]);
    const inner = m * 1.1;
    const outer = m * 1.65;
    profile.forEach(([x, y], i) => {
      const [nextX, nextY] = profile[(i + 1) % profile.length];
      const face = [
        [x, y, inner],
        [nextX, nextY, inner],
        [nextX, nextY, outer],
        [x, y, outer],
      ];
      g.quad(...(m > 0 ? face.reverse() : face), i % 2 ? '#30383a' : '#3a4345');
      const side = [
        [0, 0, outer],
        [x, y, outer],
        [nextX, nextY, outer],
      ];
      if (m > 0) g.tri(...side, '#465257');
      else g.tri(side[0], side[2], side[1], '#465257');
    });
    g.box(-0.6, 1, m * 1.05, 5.6, 0.55, 0.14, color);
  });
  g.box(2.6, 1, 0, 1.8, 0.7, 1.9, color, { taper: 0.8 });
  g.box(3.3, 1.2, 0, 0.5, 0.3, 1.5, GLASS);
  g.box(-0.8, 0.95, 0, 4.8, 0.1, 1.9, '#2d3231');
  for (let i = 0; i < 8; i++) g.box(1 - (i >> 1) * 1.15, 1, i % 2 ? 0.5 : -0.5, 0.5, 0.75, 0.5, '#6b6a4a');
  g.mirror((m) => g.tube([1.4, 1.6, m * 1.05], [2.9, 1.8, m * 1.05], 0.06, STEEL, 4));
  return g.build();
}
