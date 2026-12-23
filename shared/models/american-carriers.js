/* 米国の航空母艦 */
import { f4f, f6f, sb2c, sbd, tbd, tbf } from './american-aircraft.js';
import {
  DARK_NAVY_BLUE,
  DARK_SEA_BLUE,
  DECK_BLUE,
  GLASS,
  HAZE_GREY,
  NAVY_BLUE,
  PALE_GREY,
  SEA_BLUE,
  STEEL,
} from './colors.js';
import { ModelBuilder, WOOD, attachRotated, points } from './geometry.js';
import { flags, gun, hull, turret } from './ship-parts.js';

/* 米空母の共通部品：飛行甲板 */
function americanFlightDeck(g, P, H, a, b, W, o = {}) {
  g.extrude(P, H - 0.8, H, SEA_BLUE, { surface: WOOD, topColor: DECK_BLUE, bottomColor: '#39474f' });
  const S = (x, z, l, w, c = '#9fb0b6') => g.box(x, H, z, l, 0.05, w, c);
  for (let x = a + 10; x < b - 6; x += 9.5) S(x, 0, 4.6, 0.4);
  g.mirror((m) => {
    for (let x = a + 16; x < b - 22; x += 14) S(x, m * W * 0.33, 5, 0.28, '#8597a0');
  });
  for (const x of o.lifts || []) {
    g.box(x, H, 0, 14, 0.045, 14.4, '#44545f');
    for (const z of [-7.2, 7.2]) S(x, z, 14.2, 0.16, '#8597a0');
    for (const e of [-7, 7]) g.box(x + e, H, 0, 0.16, 0.05, 14.4, '#8597a0');
  }
  for (let i = 0; i < 9; i++) g.box(a + 16 + i * 8, H + 0.05, 0, 0.12, 0.07, W * 0.84, STEEL);
  g.mirror((m) => {
    for (let x = a + 10; x < b - 16; x += 8.4) {
      if (o.skip && m > 0 && x > o.skip[0] && x < o.skip[1]) continue;
      g.box(x + 4.2, H - 1.9, m * (W * 0.5 + 0.9), 8.2, 0.25, 1.7, DARK_SEA_BLUE, { hasBottom: true });
      g.line([x, H - 1, m * (W * 0.5 + 1.7)], [x + 8.2, H - 1, m * (W * 0.5 + 1.7)]);
    }
    for (const x of o.guns || []) {
      gun(g, x, H - 1.8, m * (W * 0.5 + 1), m * 1.25, 0.95);
    }
  });
}

const parkAmericanPlanes = (g, a, H, W, n, T3) => {
  for (let i = 0; i < n; i++) {
    const x = a + 14 + i * 8.4;
    const z = (i % 2 ? 1 : -1) * W * 0.18 + ((i % 3) - 1) * 0.8;
    attachRotated(g, (T3 || [tbd, sbd, f4f])[i < 4 ? 0 : i < 11 ? 1 : 2], x, H + 1.8, z, i % 2 ? -0.12 : 0.1, 0.9);
  }
};

/* レキシントン：巡洋戦艦の船体と巨大な煙突 */
export function lexington() {
  const g = new ModelBuilder();
  const L = 270.7;
  const B = 32;
  const H = 19.6;
  hull(g, {
    length: L,
    beam: B,
    draft: 9.6,
    freeboard: 12.4,
    bowFreeboard: 16.6,
    sternFreeboard: 12.4,
    bowTaper: 0.44,
    bowFullness: 1.8,
    sternTaper: 0.24,
    sternWidth: 0.3,
    rake: 9,
    color: SEA_BLUE,
    deckColor: '#46555f',
    sections: 40,
    portholes: [2.6, 5.2, 7.8],
  });
  const W = 32.2;
  const a = -133;
  const b = 131;
  g.box(-4, 12.2, 0, 232, H - 13, B * 0.92, SEA_BLUE);
  g.extrude(points([131, -7], [131, 7], [104, 14.5], [88, 14.5], [88, -14.5], [104, -14.5]), 12, H - 0.8, SEA_BLUE);
  g.mirror((m) => {
    for (let i = 0; i < 30; i++) {
      const x = -116 + i * 7.6;
      g.box(x, 13.6, m * (B * 0.46 + 0.25), 0.5, 5, 0.5, DARK_SEA_BLUE);
    }
    for (let i = 0; i < 7; i++)
      g.box(-84 + i * 28, 13.4, m * (B * 0.46 + 0.12), 10, 3.6, 0.3, i % 2 ? '#2a353c' : '#33414a');
  });
  americanFlightDeck(
    g,
    points(
      [b, -9],
      [b, 9],
      [b - 26, W * 0.47],
      [a + 16, W * 0.5],
      [a, W * 0.34],
      [a, -W * 0.34],
      [a + 16, -W * 0.5],
      [b - 26, -W * 0.47],
    ),
    H,
    a,
    b,
    W,
    { lifts: [62, -18], skip: [-12, 56], guns: [92, 84, -88, -96] },
  );
  const z = W * 0.5 - 3.4;
  /* 煙突 */
  const P = (l, w, x) =>
    points(
      [x + l / 2, z - w * 0.3],
      [x + l / 2, z + w * 0.3],
      [x + l * 0.36, z + w / 2],
      [x - l * 0.36, z + w / 2],
      [x - l / 2, z + w * 0.3],
      [x - l / 2, z - w * 0.3],
      [x - l * 0.36, z - w / 2],
      [x + l * 0.36, z - w / 2],
    );
  g.extrude(P(33, 8.4, 5), H, H + 22, SEA_BLUE, { taper: 0.97, topColor: '#0c0e0f' });
  g.extrude(P(33, 8.7, 5), H + 20.2, H + 22.6, '#262c30', { topColor: '#08090a' });
  for (const y of [7, 14])
    g.extrude(P(34.4, 9.8, 5), H + y, H + y + 0.25, DARK_SEA_BLUE, { bottomColor: DARK_SEA_BLUE });
  g.mirror((m) => {
    for (let i = 0; i < 5; i++) g.box(-7 + i * 6, H + 14.2, z + m * 4.9, 1.3, 1.3, 1.1, STEEL);
  });
  g.box(-13.4, H + 15, z, 3.4, 0.3, 7, DARK_SEA_BLUE, { hasBottom: true });
  g.cylinder(-13.4, H + 15.3, z, 1.6, 2, PALE_GREY, { sides: 10 });
  // 艦橋
  let y = H;
  for (const [l, w, hh, x] of points(
    [17, 7, 2.8, 37],
    [15, 7.4, 2.6, 37],
    [13, 7.8, 2.6, 37.5],
    [10, 6.6, 2.5, 37.5],
  )) {
    g.box(x, y, z, l, hh, w, SEA_BLUE, { topColor: DARK_SEA_BLUE });
    g.box(x + 0.2, y + hh * 0.5, z, l + 0.1, hh * 0.28, w + 0.1, GLASS);
    g.box(x, y + hh, z, l + 1.2, 0.16, w + 1.4, DARK_SEA_BLUE, { hasBottom: true });
    y += hh + 0.16;
  }
  g.tube([36, y, z], [36, y + 13, z], 0.8, PALE_GREY, 8, 0.6);
  for (const m of [1, -1]) g.tube([30.5, y, z + m * 2.6], [35.6, y + 12, z + m * 0.4], 0.45, PALE_GREY, 6);
  g.cylinder(36, y + 12.6, z, 3, 2.2, PALE_GREY, { sides: 10 });
  g.cylinder(36, y + 13.6, z, 3.05, 0.6, GLASS, { sides: 10, topColor: PALE_GREY });
  g.tube([36, y + 14.8, z], [36, y + 24, z], 0.16, PALE_GREY, 4, 0.08);
  g.tube([36, y + 19, z - 3.6], [36, y + 19, z + 3.6], 0.1, PALE_GREY, 3);
  g.box(-13, H + 22.4, z, 0.3, 3.4, 4.6, '#6d7a80');
  g.tube([-13, H + 17, z], [-13, H + 22.6, z], 0.3, PALE_GREY, 5); // CXAMレーダー
  for (const x of [58, 64.5, -20, -27]) {
    g.cylinder(x, H, z + 0.6, 2.1, 1.1, SEA_BLUE, { sides: 10 });
    for (const q of [-0.5, 0.5])
      g.tube([x + q * 0.8, H + 1.4, z + 0.6 + q], [x + q * 0.8 + 0.6, H + 2.8, z + 3.8 + q], 0.13, STEEL, 5);
  }
  parkAmericanPlanes(g, a, H, W, 15);
  g.line([36, y + 23, z], [-13, H + 26, z]);
  flags(g, -134, 12.6);
  return g;
}

/* ヨークタウン */
export function yorktown(o = {}) {
  const g = new ModelBuilder();
  const L = 246.7;
  const B = 25.4;
  const H = 17.4;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 7.9,
    freeboard: 9,
    bowFreeboard: 12.4,
    sternFreeboard: 9,
    bowTaper: 0.47,
    bowFullness: 1.85,
    sternTaper: 0.24,
    sternWidth: 0.25,
    rake: 8,
    color: SEA_BLUE,
    deckColor: '#46555f',
    sections: 38,
    portholes: [2.4, 4.8],
  });
  const W = 26.4;
  const a = -121;
  const b = 123;
  g.box(-2, h.deckHeight(0), 0, 206, H - h.deckHeight(0) - 0.8, B * 0.86, '#26323a');
  g.mirror((m) => {
    for (let i = 0; i < 14; i++) {
      const x = -98 + i * 15;
      if (i % 4 === 2) continue;
      g.box(
        x,
        h.deckHeight(0),
        m * (B * 0.43 + 0.12),
        12.4,
        H - h.deckHeight(0) - 0.9,
        0.35,
        i % 3 ? SEA_BLUE : '#54697a',
      );
    }
    for (let i = 0; i < 28; i++)
      g.box(-104 + i * 7.5, h.deckHeight(0), m * (B * 0.44 + 0.35), 0.5, H - h.deckHeight(0) - 0.9, 0.6, DARK_SEA_BLUE);
    for (let i = 0; i < 5; i++)
      g.tube(
        [b - 4 - i * 7, h.deckHeight(112 - i * 4), m * 3.6],
        [b - 3 - i * 7, H - 0.8, m * (6 + i * 1.1)],
        0.42,
        SEA_BLUE,
        5,
      );
    for (let i = 0; i < 4; i++)
      g.tube([a + 4 + i * 5, h.deckHeight(-112), m * 4], [a + 3 + i * 5, H - 0.8, m * (6.5 + i)], 0.4, SEA_BLUE, 5);
  });
  americanFlightDeck(
    g,
    points(
      [b, -8.4],
      [b, 8.4],
      [b - 14, W * 0.46],
      [a + 12, W * 0.5],
      [a, W * 0.36],
      [a, -W * 0.36],
      [a + 12, -W * 0.5],
      [b - 14, -W * 0.46],
    ),
    H,
    a,
    b,
    W,
    { lifts: [72, 6, -52], skip: [-8, 46], guns: [96, 89, -92, -99] },
  );
  const z = W * 0.5 + 0.6;
  let y = H;
  g.extrude(
    points([41, z - 2.6], [43, z], [41, z + 2.6], [8, z + 3], [-6, z + 2.2], [-6, z - 2.2], [8, z - 3]),
    H - 3,
    H + 3,
    SEA_BLUE,
    { topColor: DARK_SEA_BLUE },
  );
  y = H + 3;
  for (const [l, w, hh, x] of points([17, 6.4, 2.6, 30], [14, 7, 2.5, 31], [11, 6.2, 2.4, 31])) {
    g.box(x, y, z, l, hh, w, SEA_BLUE, { topColor: DARK_SEA_BLUE });
    g.box(x + 0.2, y + hh * 0.5, z, l + 0.1, hh * 0.28, w + 0.1, GLASS);
    g.box(x, y + hh, z, l + 1.2, 0.16, w + 1.2, DARK_SEA_BLUE, { hasBottom: true });
    y += hh + 0.16;
  }
  g.extrude(
    points([17, z - 2.5], [19, z], [17, z + 2.5], [1, z + 2.5], [-1.4, z], [1, z - 2.5]),
    H + 3,
    H + 16.4,
    SEA_BLUE,
    { taper: 0.94, topColor: '#0c0e0f' },
  );
  g.extrude(
    points([17, z - 2.5], [19, z], [17, z + 2.5], [1, z + 2.5], [-1.4, z], [1, z - 2.5]).map((q) => [
      9 + (q[0] - 9) * 0.96,
      z + (q[1] - z) * 0.98,
    ]),
    H + 15.2,
    H + 17,
    '#262c30',
    { topColor: '#08090a' },
  );
  g.tube([26, y - 2, z], [26, y + 16, z], 0.7, PALE_GREY, 8, 0.5);
  for (const m of [1, -1]) g.tube([20.5, H + 10, z + m * 2], [25.6, y + 13, z + m * 0.3], 0.4, PALE_GREY, 6);
  g.cylinder(26, y + 11, z, 2.7, 2, PALE_GREY, { sides: 10 });
  g.cylinder(26, y + 11.9, z, 2.75, 0.55, GLASS, { sides: 10, topColor: PALE_GREY });
  g.box(26, y + 16, z, 0.3, 3.4, 4.8, '#6d7a80');
  g.tube([26, y + 16, z], [26, y + 25, z], 0.14, PALE_GREY, 4, 0.08);
  for (const x of [48, -10, -16]) {
    g.cylinder(x, H, z, 1.9, 1, SEA_BLUE, { sides: 9 });
    for (const q of [-0.5, 0.5])
      g.tube([x + q * 0.8, H + 1.2, z + q], [x + q * 0.8 + 0.5, H + 2.6, z + 3.4 + q], 0.13, STEEL, 5);
  }
  parkAmericanPlanes(g, a, H, W, o.parkedPlanes ?? 14, o.parkedTypes);
  flags(g, -121, 9);
  return g;
}

/* 米空母：エセックス級・軽空母・護衛空母 */
export function essex() {
  // ヨークタウン級の形を伸ばし、紺色に見えるよう暗くして流用する
  const base = yorktown({ parkedTypes: [tbf, sb2c, f6f], parkedPlanes: 16 });
  const scale = 1.055;
  const g = new ModelBuilder();
  g.positions = base.positions.map((value) => value * scale);
  g.normals = base.normals;
  g.colors = base.colors.map((value) => value * 0.62);
  g.surfaces = base.surfaces;
  g.linePositions = base.linePositions.map((value) => value * scale);
  g.lineColors = base.lineColors;

  for (const x of [60, 66.5, -12, -18.5])
    turret(g, x, 18, x > 0 ? 1 : -1, 2, {
      length: 4.8,
      width: 4.4,
      height: 2.6,
      barrelLength: 4.6,
      barrelRadius: 0.12,
      barbette: x === 60 || x === -12 ? 2.4 : 0.3,
      isSmall: true,
      color: NAVY_BLUE,
      z: 13.2,
    });
  return g.build();
}

export function princeton() {
  const g = new ModelBuilder();
  const L = 189.7;
  const B = 21.8;
  const H = 15.6;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 7.4,
    freeboard: 7.4,
    bowFreeboard: 10.6,
    sternFreeboard: 7,
    bowTaper: 0.48,
    bowFullness: 1.8,
    sternTaper: 0.22,
    sternWidth: 0.24,
    rake: 8,
    color: NAVY_BLUE,
    deckColor: '#3c4a55',
    portholes: [2.4, 4.6],
  });
  const a = -86;
  const b = 80;
  const W = 21.8;
  g.box(-8, h.deckHeight(0), 0, 132, H - h.deckHeight(0) - 0.8, B * 0.82, NAVY_BLUE);
  g.mirror((m) => {
    for (let i = 0; i < 12; i++)
      g.box(
        -66 + i * 11,
        h.deckHeight(0),
        m * (B * 0.41 + 0.15),
        8.6,
        H - h.deckHeight(0) - 1,
        0.3,
        i % 3 ? DARK_NAVY_BLUE : '#1f2a33',
      );
    g.tube([b - 6, h.deckHeight(74), m * 3], [b - 4, H - 0.8, m * 6], 0.5, NAVY_BLUE, 5);
  });
  americanFlightDeck(
    g,
    points(
      [b, -7],
      [b, 7],
      [b - 10, W * 0.47],
      [a + 8, W * 0.5],
      [a, W * 0.4],
      [a, -W * 0.4],
      [a + 8, -W * 0.5],
      [b - 10, -W * 0.47],
    ),
    H,
    a,
    b,
    W,
    { lifts: [48, -28], skip: [-34, 44], guns: [62, -70] },
  );
  const z = W * 0.5 + 2.2;
  g.box(38, H - 1, z, 8, 6.4, 3.4, NAVY_BLUE, { topColor: DARK_NAVY_BLUE });
  g.box(38.2, H + 3.4, z, 8.1, 1, 3.5, GLASS);
  g.tube([35, H + 5, z], [35, H + 18, z], 0.34, PALE_GREY, 6);
  g.box(35, H + 15, z, 0.3, 2.4, 3.6, HAZE_GREY);
  for (const x of [16, 5, -8, -19]) {
    g.tube([x, H - 3, z - 1.4], [x, H - 1.4, z + 1.6], 1, NAVY_BLUE, 9);
    g.tube([x, H - 1.4, z + 1.6], [x, H + 5.6, z + 1.6], 1, NAVY_BLUE, 9);
    g.cylinder(x, H + 5.4, z + 1.6, 1.1, 0.4, '#14181b', { sides: 10 });
  }
  parkAmericanPlanes(g, a, H, W, 9, [tbf, f6f, f6f]);
  flags(g, -93, h.deckHeight(-93));
  return g.build();
}

export function escortCarrier() {
  const g = new ModelBuilder();
  const L = 156;
  const B = 19.9;
  const H = 17.2;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 6.3,
    freeboard: 9.4,
    bowFreeboard: 12.4,
    sternFreeboard: 9,
    bowTaper: 0.36,
    bowFullness: 2.1,
    sternTaper: 0.22,
    sternWidth: 0.42,
    rake: 6,
    color: NAVY_BLUE,
    deckColor: '#3c4a55',
    portholes: [2.4, 4.8, 7],
  });
  const a = -74;
  const b = 71;
  const W = 24.4;
  g.box(-4, h.deckHeight(0), 0, 122, H - h.deckHeight(0) - 0.8, B * 0.92, NAVY_BLUE);
  g.mirror((m) => {
    for (let i = 0; i < 10; i++)
      g.box(
        -58 + i * 12,
        h.deckHeight(0),
        m * (B * 0.46 + 0.1),
        7,
        H - h.deckHeight(0) - 1.2,
        0.3,
        i % 2 ? '#1d2830' : DARK_NAVY_BLUE,
      );
    for (let i = 0; i < 3; i++)
      g.tube([b - 3 - i * 5, h.deckHeight(66), m * 3.4], [b - 2 - i * 5, H - 0.8, m * (5.5 + i)], 0.4, NAVY_BLUE, 5);
    for (const x of [6, -4]) g.tube([x, H - 3, m * 11], [x, H + 1.6, m * 14], 0.85, NAVY_BLUE, 8);
  });
  americanFlightDeck(
    g,
    points(
      [b, -10],
      [b, 10],
      [b - 6, W * 0.48],
      [a + 5, W * 0.5],
      [a, W * 0.44],
      [a, -W * 0.44],
      [a + 5, -W * 0.5],
      [b - 6, -W * 0.48],
    ),
    H,
    a,
    b,
    W,
    { lifts: [42, -44], skip: [16, 42], guns: [54, -60] },
  );
  const z = W * 0.5 + 0.8;
  g.box(29, H - 1, z, 11, 6, 4, NAVY_BLUE, { topColor: DARK_NAVY_BLUE });
  g.box(29.2, H + 3, z, 11.1, 1, 4.1, GLASS);
  g.box(28, H + 5, z, 6, 2, 3.4, NAVY_BLUE, { topColor: DARK_NAVY_BLUE });
  g.tube([25, H + 5, z], [25, H + 21, z], 0.34, PALE_GREY, 6);
  g.box(25, H + 17, z, 0.3, 2.6, 4, HAZE_GREY);
  g.tube([25, H + 13, z - 3], [25, H + 13, z + 3], 0.1, PALE_GREY, 3);
  parkAmericanPlanes(g, a, H, W, 9, [tbf, f6f, f6f]);
  flags(g, -76, h.deckHeight(-76));
  return g.build();
}
