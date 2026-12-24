/* 駆逐艦 */
import { GREY, LIGHT_GREY, SEA_BLUE, STEEL } from './colors.js';
import { ModelBuilder, points } from './geometry.js';
import { boat, flags, funnel, gun, house, hull, splitInTwo, turret } from './ship-parts.js';

/* ---- 駆逐艦 ---- */
export function destroyer(o = {}, part) {
  const g = new ModelBuilder();
  const L = o.length || 104;
  const B = o.beam || 10.9;
  const jp = o.isJapanese;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 3.6,
    freeboard: o.hasFlushDeck ? 4.9 : 4,
    bowFreeboard: o.hasFlushDeck ? 6.6 : 7,
    sternFreeboard: o.hasFlushDeck ? 3.9 : 3.6,
    steps: o.hasFlushDeck ? undefined : [L * 0.13, 2.3],
    bowTaper: 0.5,
    bowFullness: 1.75,
    sternTaper: 0.24,
    sternWidth: 0.3,
    rake: 4.5,
    sections: 26,
    deckColor: jp ? '#6a5a48' : '#5a6167',
    portholes: [2],
    color: o.color || GREY,
    from: part === 'aft' ? undefined : part === 'bow' ? L * 0.23 : undefined,
    to: part === 'aft' ? L * 0.23 : undefined,
    isCut: !!part,
  });
  const dk = h.deckHeight;
  const y = dk(0);
  const f = dk(L * 0.2);
  const G5 = (x, yy, d) => {
    if (jp)
      turret(g, x, yy + 0.4, d, 2, {
        length: 4.6,
        width: 4,
        height: 2.1,
        barrelLength: 5.4,
        barrelRadius: 0.15,
        barbette: 0.4,
        isSmall: true,
      });
    else {
      g.cylinder(x, yy, 0, 1.6, 0.6, STEEL, { sides: 10 });
      turret(g, x, yy + 0.4, d, 1, {
        length: 3.6,
        width: 3.4,
        height: 2.3,
        barrelLength: 4.6,
        barrelRadius: 0.15,
        isSmall: true,
      });
    }
  };
  if (part !== 'aft') {
    G5(L * 0.355, dk(L * 0.355), 1);
    if (!jp && !o.isEscort) {
      G5(L * 0.29, dk(L * 0.29) + 2.4, 1);
      house(g, L * 0.255, L * 0.32, 4.6, dk(L * 0.29), 2.3);
    }
  }
  if (o.hasSuperfiringBow) {
    G5(L * 0.285, dk(L * 0.285) + 2.4, 1);
    house(g, L * 0.255, L * 0.315, 4.8, dk(L * 0.285), 2.3);
  }
  if (part === 'bow') return g.build();
  let q = house(g, L * 0.17, L * 0.245, 6.4, f, 2.5, { isRounded: true });
  q = house(g, L * 0.175, L * 0.24, 6.8, q, 2.3, { isRounded: true, hasWindows: true, hasLip: true });
  g.cylinder(L * 0.205, q, 0, 1.4, 2, LIGHT_GREY, { sides: 9 });
  g.box(L * 0.205, q + 2, 0, 0.8, 0.8, 3, LIGHT_GREY);
  const mt = L * 0.16;
  g.tube([mt, f, 0], [mt - 1, f + 20, 0], 0.28, LIGHT_GREY, 5, 0.1);
  g.tube([mt - 0.7, f + 15, -3.4], [mt - 0.7, f + 15, 3.4], 0.1, LIGHT_GREY, 3);
  house(g, -L * 0.1, L * 0.13, 4.6, y, 2.2);
  if (o.hasOneFunnel) funnel(g, L * 0.06, y + 2, 2.6, 9.5, { stretch: 1.45, rake: -0.8 });
  else {
    funnel(g, L * 0.085, y + 2, 1.5, 10, { stretch: 1.5, rake: -0.8 });
    funnel(g, -L * 0.045, y + 2, 1.45, 9, { stretch: 1.5, rake: -0.8 });
  }
  // 魚雷発射管
  const tt = (x, z, yy, n, a) => {
    g.cylinder(x, yy, z, 1, 0.7, STEEL, { sides: 8 });
    for (let i = 0; i < n; i++) {
      const o2 = (i - (n - 1) / 2) * 0.68;
      const c = Math.cos(a);
      const s = Math.sin(a);
      g.tube(
        [x - c * 3.6 - s * o2, yy + 1.1, z - s * 3.6 + c * o2],
        [x + c * 3.6 - s * o2, yy + 1.1, z + s * 3.6 + c * o2],
        0.31,
        STEEL,
        6,
      );
    }
  };
  tt(L * 0.018, 0, y + 2.3, 4, 0);
  g.mirror((m) => {
    tt(-L * 0.12, m * 3, y, 4, m * 0.06);
    boat(g, L * 0.11, y + 0.6, m * 4.1, 6.5, 1.9);
    boat(g, -L * 0.02, y + 0.6, m * 4.2, 6.5, 1.9);
  });
  house(g, -L * 0.27, -L * 0.17, 4.8, y, 2.3);
  if (!o.isEscort) G5(-L * 0.24, y + 2.3, -1);
  G5(-L * 0.355, dk(-L * 0.355), -1);
  if (!jp && !o.hasFourGuns) G5(-L * 0.16, y + 2.3, -1);
  g.tube([-L * 0.14, y + 2, 0], [-L * 0.14, y + 13, 0], 0.2, LIGHT_GREY, 4, 0.1);
  g.line([mt - 1, f + 19, 0], [-L * 0.14, y + 13, 0]);
  g.line([-L * 0.14, y + 13, 0], [-L * 0.45, dk(-L * 0.45) + 1.5, 0]);
  g.mirror((m) => {
    for (let i = 0; i < 4; i++) g.cylinder(-L * 0.46 + i * 1, dk(-L * 0.46), m * 1.5, 0.38, 0.9, STEEL, { sides: 7 });
  });
  flags(g, -L * 0.485, dk(-L * 0.485), jp ? 'jp' : 'us');
  return o.asBuilder ? g : g.build();
}

/** 防空駆逐艦の秋月型。連装高角砲を前後に2基ずつ積む */
export const akizuki = () =>
  destroyer({
    isJapanese: true,
    hasOneFunnel: true,
    hasSuperfiringBow: true,
    length: 134.2,
    beam: 11.6,
    color: '#67727a',
  });

export function fourStackDestroyer() {
  const g = new ModelBuilder();
  const L = 95.8;
  const B = 9.4;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 3,
    freeboard: 4,
    bowFreeboard: 5.8,
    sternFreeboard: 2.8,
    bowTaper: 0.52,
    bowFullness: 1.7,
    sternTaper: 0.26,
    sternWidth: 0.12,
    rake: 1.6,
    sections: 24,
    deckColor: '#5a6167',
    portholes: [2],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  let q = house(g, 24, 32, 5.6, dk(27), 2.3, { isRounded: true });
  house(g, 24.5, 31.5, 6, q, 2.3, { isRounded: true, hasWindows: true, hasLip: true });
  g.tube([22, y, 0], [21, y + 20, 0], 0.24, LIGHT_GREY, 5, 0.1);
  house(g, -14, 20, 4.4, y, 1.8);
  [15, 8, 1, -6].forEach((x) => funnel(g, x, y + 1.6, 1.15, 8.6, { stretch: 1.1 }));
  for (const [x, d] of points([37, 1], [-40, -1])) gun(g, x, dk(x), 0, d > 0 ? 0 : Math.PI, 1.1);
  g.mirror((m) => {
    gun(g, 10, y + 1.9, m * 2.6, m * 1.1, 1);
    for (const x of [-14, -22])
      for (let i = 0; i < 3; i++)
        g.tube(
          [x - 3.3, y + 1 + (i % 2) * 0.6, m * (2.4 + i * 0.45)],
          [x + 3.3, y + 1 + (i % 2) * 0.6, m * (2.4 + i * 0.45)],
          0.27,
          STEEL,
          5,
        );
    boat(g, 18, y + 0.5, m * 3.8, 6, 1.7);
  });
  house(g, -34, -28, 4, dk(-31), 2.2);
  g.tube([-27, y, 0], [-27, y + 14, 0], 0.2, LIGHT_GREY, 4, 0.1);
  g.line([21, y + 19, 0], [-27, y + 14, 0]);
  flags(g, -46, dk(-46));
  return g.build();
}

/** 船体が折れたシムス。[艦尾側, 艦首側] */
export const simsHalves = () =>
  splitInTwo(destroyer({ hasOneFunnel: true, asBuilder: true, length: 106, color: SEA_BLUE }), 8, 10.9, 5, 3.6);
