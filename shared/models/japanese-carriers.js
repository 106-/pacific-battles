/* 日本の航空母艦 */
import { addDisc } from './aircraft-parts.js';
import { GLASS, LIGHT_GREY, STEEL } from './colors.js';
import { ModelBuilder, WOOD, attachRotated, points } from './geometry.js';
import { kate, val, zero } from './japanese-aircraft.js';
import { flags, hull, windowBand } from './ship-parts.js';

/* ---- 日本空母 ---- */
export function carrier(o) {
  const g = new ModelBuilder();
  const { length: L, beam: B, deckLength: dL, deckWidth: dW, deckHeight: H } = o;
  const col = '#5d686e';
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 8.7,
    freeboard: o.freeboard || 8,
    bowFreeboard: (o.freeboard || 8) * 1.35,
    sternFreeboard: (o.freeboard || 8) * 0.9,
    bowTaper: 0.46,
    bowFullness: 1.9,
    sternTaper: 0.24,
    sternWidth: 0.2,
    rake: 10,
    color: col,
    deckColor: '#4f5658',
    portholes: [2.4, 5],
  });
  const y = h.deckHeight(0);
  const a = -dL * 0.5 + (o.deckOffset || 0);
  const b = a + dL;
  g.box((a + b) / 2 - 6, y, 0, dL * 0.76, H - y - 0.7, B * 0.78, col);
  for (let i = 0; i < 26; i++)
    g.mirror((m) => g.box(a + 18 + i * ((dL * 0.8) / 26), y, m * (B * 0.39 + 0.3), 0.6, H - y - 1, 0.6, '#5d676c'));
  // 飛行甲板：木張り、白帯、艦首の日の丸
  const P = points(
    [b, -dW * 0.32],
    [b, dW * 0.32],
    [b - dL * 0.2, dW * 0.5],
    [a + dL * 0.08, dW * 0.5],
    [a, dW * 0.38],
    [a, -dW * 0.38],
    [a + dL * 0.08, -dW * 0.5],
    [b - dL * 0.2, -dW * 0.5],
  );
  g.extrude(P, H - 0.7, H, col, { surface: WOOD, topColor: o.deckColor || '#a98d62', bottomColor: '#4a5256' });
  if (o.hasCamouflage)
    for (let i = 0; i < 14; i++)
      g.box(
        a + 18 + i * dL * 0.068,
        H + 0.005,
        (((i * 37) % 11) - 5) * dW * 0.05,
        dL * 0.04 + (i % 4) * 4,
        0.03,
        dW * (0.22 + (i % 3) * 0.14),
        i % 2 ? '#4c5f3e' : '#7a7f56',
        { rotation: ((i % 5) - 2) * 0.22 },
      );
  const S = (x, z, l, w, c = '#e8e2d0') => g.box(x, H, z, l, 0.05, w, c);
  for (let i = 0; i < Math.floor(dL / 11); i++) S(a + 10 + i * 11, 0, 6.4, 0.55);
  g.mirror((m) => {
    for (let i = 0; i < 9; i++) S(b - dL * 0.3 - i * 11, m * dW * 0.3, 6, 0.35);
  });
  S(b - dL * 0.035, 0, 0.6, dW * 0.6);
  addDisc(g, b - dL * 0.09, H + 0.09, 0, dW * 0.23, '#ece6d6', 24);
  addDisc(g, b - dL * 0.09, H + 0.12, 0, dW * 0.19, '#b8352c', 24);
  for (let i = 0; i < 5; i++) S(a + 4 + i * 2.4, -dW * 0.18, 1.2, dW * 0.2, i % 2 ? '#b8352c' : '#e8e2d0');
  for (const x of [a + dL * 0.2, a + dL * 0.47, a + dL * 0.72]) {
    g.box(x, H, 0, 12.4, 0.04, 12.6, '#7f6a4a');
    for (const z of [-6.3, 6.3]) S(x, z, 12.6, 0.18);
  }
  for (let i = 0; i < 9; i++) g.box(a + 16 + i * 9, H + 0.06, 0, 0.12, 0.07, dW * 0.86, STEEL);
  g.mirror((m) => {
    for (let i = 0; i < 5; i++)
      g.tube(
        [b - 3 - i * 7, h.deckHeight(b - 14) + 0, m * 4.5],
        [b - 2 - i * 7, H - 0.7, m * (6 + i * 1.2)],
        0.45,
        col,
        5,
      );
    for (let i = 0; i < 4; i++)
      g.tube([a + 3 + i * 6, h.deckHeight(a + 14), m * 4], [a + 2 + i * 6, H - 0.7, m * (7 + i)], 0.4, col, 5);
    for (let i = 0; i < (o.gunsPerSide || 4); i++) {
      const x = (i < (o.gunsPerSide || 4) / 2 ? dL * 0.24 : -dL * 0.18) + (i % 2) * 9 + (o.deckOffset || 0);
      const z = m * (dW * 0.5 + 1.6);
      g.cylinder(x, H - 3.6, z, 2.6, 1.4, col, { sides: 10 });
      g.tube([x, H - 3, z - m * 1.8], [x, H - 9, z - m * 6], 0.4, col, 4);
      g.box(x, H - 2.2, z, 2.6, 1.7, 2.6, col);
      for (const q of [-0.6, 0.6]) g.tube([x + q, H - 1.3, z], [x + q + 1, H + 0.8, z + m * 4.6], 0.15, STEEL, 5);
    }
    for (let i = 0; i < 24; i++)
      g.line([a + 8 + (i * dL) / 26, H - 0.4, m * dW * 0.5], [a + 8 + (i * dL) / 26, H - 0.9, m * (dW * 0.5 + 1.7)]);
  });
  // 艦橋
  const k = o.island[1];
  const ix = o.island[0];
  const iz = k * (dW * 0.5 - 1.2);
  let q = H;
  for (const [l, w, hh] of points([12, 4.8, 2.8], [10.5, 5, 2.5], [9.5, 5.6, 2.5], [7, 4.2, 2.1])) {
    g.box(ix, q, iz, l, hh, w, col, { topColor: '#5d676c' });
    g.box(ix, q + hh * 0.5, iz, l + 0.1, hh * 0.26, w + 0.1, GLASS);
    g.box(ix, q + hh, iz, l + 0.9, 0.15, w + 1, '#5d676c', { hasBottom: true });
    q += hh + 0.15;
  }
  g.cylinder(ix + 1, q, iz, 1, 1.5, col, { sides: 8 });
  g.box(ix + 1, q + 1.5, iz, 0.7, 0.7, 3.8, LIGHT_GREY);
  g.tube([ix - 3, q, iz], [ix - 3.4, q + 12, iz], 0.24, LIGHT_GREY, 5, 0.1);
  g.tube([ix - 3.2, q + 8, iz - 2.6], [ix - 3.2, q + 8, iz + 2.6], 0.1, LIGHT_GREY, 3);
  g.mirror((m) => g.box(ix, H + 2.8, iz + m * 2.75, 9, 1.7, 0.5, '#c9bea2'));
  // 右舷に下向きに曲がる煙突
  for (const [x, r] of o.funnels) {
    const z = dW * 0.42;
    g.tube([x, H - 5, z], [x - 3, H - 3.4, z + r * 2.2], r, col, 12, r);
    g.tube([x - 3, H - 3.4, z + r * 2.2], [x - 7, H - 8.5, z + r * 3.6], r, col, 12, r * 0.95);
    g.tube([x - 7, H - 8.5, z + r * 3.6], [x - 7.2, H - 8.8, z + r * 3.7], r * 0.85, '#0c0d0e', 12, r * 0.85);
  }
  for (const [x, z] of points([b - dL * 0.42, -dW * 0.5], [a + dL * 0.3, dW * 0.5]))
    g.tube([x, H, z], [x - 2, H + 13, z * 1.12], 0.2, LIGHT_GREY, 4, 0.1);
  // 甲板後部の待機機
  for (let i = 0; i < (o.parkedPlanes ?? 10); i++) {
    const x = a + 17 + i * 9.5;
    const z = (i % 2 ? 1 : -1) * dW * 0.17 + ((i % 3) - 1);
    attachRotated(g, [kate, val, zero][i < 4 ? 0 : i < 8 ? 1 : 2], x, H + 1.75, z, 0, 0.92);
  }
  flags(g, -L * 0.492, h.deckHeight(-L * 0.492), 'jp');
  return o.asBuilder ? g : g.build();
}

export const JAPANESE_CARRIERS = {
  akagi: {
    length: 260,
    beam: 31.3,
    deckLength: 249,
    deckWidth: 30.5,
    deckHeight: 21,
    freeboard: 9,
    island: [4, -1],
    funnels: [[8, 4.4]],
    gunsPerSide: 6,
  },
  kaga: {
    length: 247,
    beam: 32.5,
    deckLength: 240,
    deckWidth: 30.5,
    deckHeight: 21.4,
    freeboard: 9,
    island: [52, 1],
    funnels: [[24, 3.8]],
    gunsPerSide: 8,
  },
  soryu: {
    length: 227,
    beam: 21.3,
    deckLength: 216,
    deckWidth: 26,
    deckHeight: 18,
    freeboard: 7,
    island: [38, 1],
    funnels: points([20, 2.3], [10, 2.3]),
    gunsPerSide: 6,
  },
  hiryu: {
    length: 227,
    beam: 22.3,
    deckLength: 216,
    deckWidth: 27,
    deckHeight: 18.4,
    freeboard: 7.4,
    island: [2, -1],
    funnels: points([20, 2.3], [10, 2.3]),
    gunsPerSide: 6,
  },
  shokaku: {
    length: 257,
    beam: 26,
    deckLength: 242,
    deckWidth: 29,
    deckHeight: 19.4,
    freeboard: 8,
    island: [44, 1],
    funnels: points([22, 2.7], [9, 2.7]),
    gunsPerSide: 8,
  },
};

/* 祥鳳：艦橋のない平らな甲板 */
export function shoho(o = {}) {
  const g = new ModelBuilder();
  const L = 205.5;
  const B = 18.2;
  const H = 15.4;
  const col = o.color || '#5d686e';
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 6.6,
    freeboard: 6.6,
    bowFreeboard: 9.4,
    sternFreeboard: 6.4,
    bowTaper: 0.48,
    bowFullness: 1.8,
    sternTaper: 0.24,
    sternWidth: 0.2,
    rake: 8,
    color: col,
    deckColor: '#4f5658',
    portholes: [2.2, 4.4],
  });
  const dW = 23;
  const a = -97;
  const b = 83;
  g.box(-10, h.deckHeight(0), 0, 146, H - h.deckHeight(0) - 0.7, B * 0.84, col);
  g.box(66, h.deckHeight(60), 0, 12, H - h.deckHeight(60) - 1.4, B * 0.6, col, { taper: 0.95 });
  windowBand(g, 60, 72.2, B * 0.6, H - 2.6, 1);
  for (let i = 0; i < 20; i++)
    g.mirror((m) =>
      g.box(-80 + i * 7.4, h.deckHeight(0), m * (B * 0.42 + 0.3), 0.55, H - h.deckHeight(0) - 1, 0.55, '#4d585d'),
    );
  const P = points(
    [b, -dW * 0.3],
    [b, dW * 0.3],
    [b - 30, dW * 0.5],
    [a + 12, dW * 0.5],
    [a, dW * 0.38],
    [a, -dW * 0.38],
    [a + 12, -dW * 0.5],
    [b - 30, -dW * 0.5],
  );
  g.extrude(P, H - 0.7, H, col, {
    surface: WOOD,
    topColor: o.hasCamouflage ? '#5f6d47' : '#a98d62',
    bottomColor: '#4a5256',
  });
  if (o.hasCamouflage)
    for (let i = 0; i < 12; i++)
      g.box(
        a + 16 + i * 13.4,
        H + 0.005,
        (((i * 37) % 11) - 5) * dW * 0.05,
        9 + (i % 4) * 3,
        0.03,
        dW * (0.22 + (i % 3) * 0.14),
        i % 2 ? '#4c5f3e' : '#7a7f56',
        { rotation: ((i % 5) - 2) * 0.22 },
      );
  const S = (x, z, l, w, c = '#e8e2d0') => g.box(x, H, z, l, 0.05, w, c);
  for (let i = 0; i < 16; i++) S(a + 9 + i * 10.6, 0, 6, 0.5);
  g.mirror((m) => {
    for (let i = 0; i < 8; i++) S(b - 54 - i * 10, m * dW * 0.3, 5.6, 0.32);
  });
  addDisc(g, b - 16, H + 0.09, 0, 5.4, '#ece6d6', 24);
  addDisc(g, b - 16, H + 0.12, 0, 4.4, '#b8352c', 24);
  for (let i = 0; i < 5; i++) S(a + 4 + i * 2.2, -dW * 0.18, 1.1, dW * 0.2, i % 2 ? '#b8352c' : '#e8e2d0');
  for (const x of [-56, 34]) {
    g.box(x, H, 0, 12, 0.04, 12, '#7f6a4a');
    for (const z of [-6, 6]) S(x, z, 12, 0.16);
  }
  for (let i = 0; i < 8; i++) g.box(a + 15 + i * 8, H + 0.06, 0, 0.12, 0.07, dW * 0.86, STEEL);
  g.mirror((m) => {
    for (let i = 0; i < 4; i++) {
      g.tube([b - 3 - i * 5, h.deckHeight(80), m * 3.6], [b - 2 - i * 5, H - 0.7, m * (5 + i)], 0.4, col, 5);
      g.tube([a + 3 + i * 5, h.deckHeight(-90), m * 3], [a + 2 + i * 5, H - 0.7, m * (6 + i * 0.7)], 0.36, col, 5);
    }
    for (const x of [44, -42]) {
      const z = m * (dW * 0.5 + 1.3);
      g.cylinder(x, H - 3.2, z, 2.4, 1.3, col, { sides: 10 });
      g.box(x, H - 1.9, z, 2.4, 1.5, 2.4, col);
      for (const q of [-0.5, 0.5]) g.tube([x + q, H - 1.1, z], [x + q + 1, H + 0.9, z + m * 4.2], 0.14, STEEL, 5);
    }
    for (let i = 0; i < 20; i++)
      g.line([a + 8 + i * 8, H - 0.4, m * dW * 0.5], [a + 8 + i * 8, H - 0.9, m * (dW * 0.5 + 1.6)]);
  });
  const z = dW * 0.42;
  g.tube([8, H - 4.4, z], [5, H - 3, z + 4], 1.9, col, 12);
  g.tube([5, H - 3, z + 4], [1, H - 7.4, z + 6.4], 1.9, col, 12, 1.8);
  g.tube([1, H - 7.4, z + 6.4], [0.8, H - 7.7, z + 6.6], 1.6, '#0c0d0e', 12);
  for (const [x, zz] of points([b - 70, -dW * 0.5], [a + 46, dW * 0.5]))
    g.tube([x, H, zz], [x - 2, H + 11, zz * 1.12], 0.18, LIGHT_GREY, 4, 0.1);
  if (!o.hasCamouflage)
    for (let i = 0; i < 6; i++)
      attachRotated(g, [kate, zero][i % 2], a + 16 + i * 9, H + 1.7, (i % 2 ? 1 : -1) * dW * 0.17, 0, 0.9);
  flags(g, -101, h.deckHeight(-100), 'jp');
  return g;
}

/* 被弾後の飛龍：前部飛行甲板が崩れ、昇降機が艦橋の前に突き立つ */
export function burntCarrier(o, x0, x1) {
  const g = carrier({ ...o, parkedPlanes: 0, asBuilder: true });
  const H = o.deckHeight;
  const keep = new ModelBuilder();
  for (let i = 0; i < g.positions.length; i += 9) {
    const m = (g.positions[i] + g.positions[i + 3] + g.positions[i + 6]) / 3;
    const y = Math.min(g.positions[i + 1], g.positions[i + 4], g.positions[i + 7]);
    const lo = Math.min(g.positions[i], g.positions[i + 3], g.positions[i + 6]);
    const hi = Math.max(g.positions[i], g.positions[i + 3], g.positions[i + 6]);
    if (y > H - 1.4 && m > x0 - 4 && m < x1 + 4) continue;
    if (y > H - 1.4 && hi > x0 && lo < x1) continue;
    for (let k = 0; k < 9; k++) {
      keep.positions.push(g.positions[i + k]);
      keep.normals.push(g.normals[i + k]);
      keep.colors.push(g.colors[i + k]);
    }
    for (let k = 0; k < 3; k++) keep.surfaces.push(g.surfaces[i / 3 + k]);
  }
  for (let i = 0; i < g.linePositions.length; i += 6) {
    if (g.linePositions[i + 1] > H - 2 && g.linePositions[i] > x0 - 30) continue;
    keep.linePositions.push(...g.linePositions.slice(i, i + 6));
    keep.lineColors.push(...g.lineColors.slice(i, i + 6));
  }
  const W = o.deckWidth;
  let q = 9;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const BK = ['#17130f', '#241c16', '#30251c', '#3b3029']; // 失われた甲板を張り直す（無事な後部）と焼けた格納庫
  const a = -o.deckLength / 2 - 2;
  keep.extrude(
    points(
      [x0, -W * 0.5],
      [x0, W * 0.5],
      [a + o.deckLength * 0.08, W * 0.5],
      [a, W * 0.38],
      [a, -W * 0.38],
      [a + o.deckLength * 0.08, -W * 0.5],
    ),
    H - 0.7,
    H + 0.01,
    '#5d686e',
    { surface: WOOD, topColor: '#8f7a56', bottomColor: '#4a5256' },
  );
  for (let i = 0; i < Math.floor((x0 - a) / 11); i++)
    keep.box(a + 10 + i * 11, H + 0.01, 0, 6.4, 0.05, 0.55, '#d8d2c2');
  keep.box((x0 + x1) / 2, H - 8.6, 0, x1 - x0, 2.4, W * 0.7, '#1b1612', { topColor: '#0f0c0a' });
  for (let i = 0; i < 150; i++) {
    const x = x0 + r() * (x1 - x0);
    const z = (r() - 0.5) * W * 0.92;
    keep.box(
      x,
      H - 6.4 + r() * 3.4 * (Math.abs(z) / W + 0.35),
      z,
      1.5 + r() * 6,
      0.25 + r() * 1.3,
      0.7 + r() * 4,
      BK[i % 4],
      { rotation: r() * 3 },
    );
  }
  for (let i = 0; i < 46; i++) {
    const x = x0 + r() * (x1 - x0);
    const m = i % 2 ? 1 : -1;
    keep.tube(
      [x, H - 7, m * W * 0.4],
      [x + (r() - 0.5) * 5, H - 1.5 + r() * 2.8, m * W * (0.34 + r() * 0.2)],
      0.18 + r() * 0.16,
      BK[1 + (i % 3)],
      4,
    );
  }
  for (let i = 0; i < 26; i++) {
    const z = (i / 25 - 0.5) * W * 0.96;
    keep.box(x0 + r() * 2.4, H - 0.9 - r() * 0.7, z, 3 + r() * 4, 0.5, 1.4, i % 3 ? '#5a4a35' : BK[2], {
      rotation: (r() - 0.5) * 0.6,
    });
  }
  const sx = x0 + 3;
  for (let i = 0; i < 8; i++) {
    const z0 = -6.4 + i * 1.6;
    keep.quad(
      [sx + 4, H - 3, z0],
      [sx + 1.2, H + 9.4, z0],
      [sx + 1.2, H + 9.4, z0 + 1.6],
      [sx + 4, H - 3, z0 + 1.6],
      i % 2 ? '#51432f' : '#463a29',
    );
    keep.quad(
      [sx + 4.4, H - 3, z0 + 1.6],
      [sx + 1.6, H + 9.4, z0 + 1.6],
      [sx + 1.6, H + 9.4, z0],
      [sx + 4.4, H - 3, z0],
      i % 2 ? '#2f2820' : '#3a3126',
    );
  }
  return keep.build();
}
