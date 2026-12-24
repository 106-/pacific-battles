/* 米国の戦艦と標的艦 */
import { mix } from '../math.js';
import {
  ANTIFOULING_RED,
  CANVAS,
  DARK_GREY,
  DARK_NAVY_BLUE,
  DARK_SEA_BLUE,
  DECK_BLUE,
  GLASS,
  GREY,
  HAZE_GREY,
  LIGHT_GREY,
  NAVY_BLUE,
  PALE_GREY,
  SEA_BLUE,
  STEEL,
  TEAK,
  WATERLINE_BLACK,
  WHITE,
} from './colors.js';
import { ModelBuilder, WOOD, points } from './geometry.js';
import { boat, cageMast, catapult, crane, flags, funnel, gun, house, hull, tripodMast, turret } from './ship-parts.js';

/* ---- 米戦艦 ---- */
export function battleship(o, part) {
  const g = new ModelBuilder();
  const { length: L, beam: B } = o;
  const F = o.freeboard || 6.6;
  const fwd = part === 'fore';
  const main = part !== 'fore';
  let h;
  const tmp = main ? g : new ModelBuilder();
  h = hull(tmp, {
    length: L,
    beam: B,
    draft: 9.4,
    freeboard: F,
    bowFreeboard: o.bowFreeboard || 9.2,
    sternFreeboard: F + 0.2,
    steps: [o.deckBreak, 2.5],
    bowTaper: 0.36,
    bowFullness: 2.3,
    sternTaper: 0.3,
    sternWidth: 0.12,
    rake: o.rake || 3,
    portholes: [4.6, 6.8],
  });
  const T = o.turrets;
  const sup = h.deckHeight(10);
  const dk = h.deckHeight;
  if (main) {
    if (o.hasBulge)
      g.mirror((m) => {
        const n = 18;
        const f = (x) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / (L * 0.33), 4))) * 1.5 - 0.15;
        const Q = (a, b, c, d, k) => (m > 0 ? g.quad(d, c, b, a, k) : g.quad(a, b, c, d, k));
        for (let i = 0; i < n; i++) {
          const p = [i, i + 1].map((j) => {
            const x = mix(-L * 0.33, L * 0.33, j / n);
            const w = h.waterlineHalfBeam(x);
            const e = f(x);
            return points(
              [x, 2.6, w * m],
              [x, 1.1, (w + e) * m],
              [x, -1.2, (w + e + 0.1) * m],
              [x, -7, (w * 0.96 + e * 0.5) * m],
            );
          });
          for (let k = 0; k < 3; k++)
            Q(p[0][k], p[1][k], p[1][k + 1], p[0][k + 1], k === 0 ? GREY : k === 1 ? WATERLINE_BLACK : ANTIFOULING_RED);
        }
      });
    // 主砲
    const tl = o.turretLength || 12.4;
    const tw = o.turretWidth || 10;
    const H = {
      height: 3.1,
      length: tl,
      width: tw,
      barrelLength: o.barrelLength || 14.5,
      barrelRadius: o.barrelRadius || 0.44,
    };
    T.forEach(([x, n, up]) => {
      const y = dk(x) + (up ? 6 : 1.6);
      turret(g, x, y, x > 0 ? 1 : -1, n, {
        ...H,
        barbette: up ? 6 : 1.6,
        width: n === 3 ? tw : tw * 0.88,
        barrelSpacing: n === 3 ? tw * 0.235 : tw * 0.28,
      });
    });
    // 上構
    const a0 = o.superstructure[0];
    const a1 = o.superstructure[1];
    let y = sup;
    house(g, a0, a1, B * 0.52, y, 2.7, { isRounded: true });
    y += 2.7;
    g.box((a0 + a1) / 2, y, 0, a1 - a0 + 3, 0.2, B * 0.62, TEAK, { hasBottom: true, surface: WOOD });
    y += 0.2;
    house(g, a0 + 6, a1 - 6, B * 0.3, y, 2.6);
    // ケースメイト砲
    g.mirror((m) => {
      for (let i = 0; i < (o.casemates ?? 5); i++) {
        const x = mix(a0 + 3, a1 + 2, i / ((o.casemates ?? 5) - 1 || 1));
        const z = B * 0.27 * m;
        g.cylinder(x, sup, z, 2.2, 2.5, GREY, { sides: 10 });
        g.tube([x + 0.5, sup + 1.5, z], [x + 4, sup + 1.6, z + m * 4.5], 0.17, STEEL, 5);
      }
      for (let i = 0; i < 4; i++) gun(g, mix(a0 + 7, a1 - 9, i / 3), sup + 2.9, B * 0.265 * m, m * 1.35, 1.05);
    });
    // 短艇
    g.mirror((m) => {
      for (let i = 0; i < 3; i++)
        boat(g, a0 - 3 + i * 1.2 - (i % 2) * 2, sup + 0.4, m * (B * 0.12 + i * 3), 13 - i * 2, 3.2, i ? GREY : WHITE);
    });
    crane(g, a0 + 3, sup, B * 0.36, 15, 2.6, 13);
    crane(g, a0 + 3, sup, -B * 0.36, 15, -2.6, 13);
    for (const [x, r, hh] of o.funnels)
      funnel(g, x, sup + 2.5, r, hh, { hasSearchlights: o.funnels.length < 2, stretch: o.funnelStretch || 1.3 });
    // 後部マスト
    if (o.mast === 'cage') cageMast(g, o.mastPositions[1], sup + 2.6, 27);
    else
      tripodMast(g, o.mastPositions[1], sup, o.mastHeights?.[1] || 28, -1, {
        tiers: o.aftTopTiers || points([3.7, 2.4], [3.1, 2.2]),
        platforms: [0.55],
      });
    house(g, a0 - 1, a0 + 7, 8, sup + 2.9, 3, { hasWindows: true });
    // カタパルト・水偵
    catapult(g, -L * 0.455, dk(-L * 0.455), 0, 2.7);
    const s3 = T[2];
    catapult(g, s3[0], dk(s3[0]) + 9.3, 0, Math.PI, 0);
    crane(g, -L * 0.487, dk(-L * 0.487), 0, 9, 1.2, 9);
    flags(g, -L * 0.492, dk(-L * 0.492));
    g.tube([L * 0.485, dk(L * 0.485), 0], [L * 0.485, dk(L * 0.485) + 5, 0], 0.09, LIGHT_GREY, 3);
    // 日曜朝の天幕
    if (o.hasAwning) {
      const x0 = -L * 0.44;
      const x1 = -L * 0.345;
      const yy = dk(-L * 0.4) + 3.4;
      g.box((x0 + x1) / 2, yy, 0, x1 - x0, 0.35, B * 0.5, CANVAS, { taper: 0.98, taperWidth: 0.35, hasBottom: true });
      g.mirror((m) => {
        for (let i = 0; i < 4; i++)
          g.line([mix(x0, x1, i / 3), yy - 3.4, B * 0.24 * m], [mix(x0, x1, i / 3), yy, B * 0.24 * m]);
      });
    }
    // 甲板の小物
    for (let i = 0; i < 14; i++) {
      const x = mix(-L * 0.4, L * 0.42, (i * 0.618) % 1);
      const z = (((i * 0.37) % 1) - 0.5) * h.halfBeam(x) * 1.1;
      g.box(x, dk(x), z, 1.3, 0.7, 1.3, DARK_GREY);
    }
    g.mirror((m) => {
      for (let i = 0; i < 9; i++)
        g.box(
          L * (0.02 + 0.04 * i),
          dk(L * (0.02 + 0.04 * i)),
          m * h.halfBeam(L * (0.02 + 0.04 * i)) * 0.94,
          0.7,
          0.75,
          0.5,
          STEEL,
        );
    });
    const mx = o.mastPositions;
    if (o.part !== 'split') g.line([mx[0], sup + 40, 3], [mx[1], sup + 34, 3]);
    g.line([mx[1], sup + 36, 0], [-L * 0.47, dk(-L * 0.47) + 4, 0]);
  }
  if (fwd || !o.isSplit) {
    const x = o.mastPositions[0];
    const y = sup;
    g.cylinder(x + 5.5, y, 0, 3.1, 9.6, GREY, { sides: 14, stretch: 1.15 });
    g.cylinder(x + 5.5, y + 7.6, 0, 3.16, 0.5, GLASS, { sides: 14, stretch: 1.15, topColor: GREY });
    let yy = house(g, x - 5, x + 6, 12.5, y + 2.7, 2.6, { isRounded: true, hasWindows: true, hasLip: true });
    yy = house(g, x - 4, x + 5.4, 11, yy + 0.2, 2.6, { isRounded: true, hasWindows: true, hasLip: true });
    yy = house(g, x - 2.5, x + 4.6, 14.5, yy + 0.2, 2.7, { isRounded: true, hasWindows: true, hasLip: true });
    g.mirror((m) => {
      g.cylinder(x + 2, yy, m * 5.2, 0.9, 1.8, LIGHT_GREY, { sides: 9 });
    });
    g.box(x + 1, yy, 0, 1.2, 1.6, 5, GREY);
    const t = o.mast === 'cage' ? cageMast(g, x - 1.5, y + 4, 30) : tripodMast(g, x, y, o.mastHeights?.[0] || 31, 1);
    g.line([x, t - 2, 0], [L * 0.45, h.deckHeight(L * 0.45) + 1.5, 0]);
    g.line([x, t - 4, 1.5], [L * 0.43, h.deckHeight(L * 0.43) + 1.5, 1.5]);
    g.mirror((m) => {
      g.tube([x, t - 9, 0], [x, t - 9, m * 6], 0.12, LIGHT_GREY, 3);
      g.line([x, t - 9, m * 6], [x - 6, y + 8, m * 6]);
    });
  }
  return g.build();
}

export const nevada = {
  length: 178,
  beam: 32.6,
  freeboard: 6.3,
  deckBreak: -34,
  turrets: points([50, 3], [36, 2, 1], [-39, 2, 1], [-53, 3]),
  superstructure: [-24, 24],
  mastPositions: [18, -19],
  mast: 'tri',
  funnels: [[1, 3.6, 17]],
  hasBulge: true,
  hasAwning: true,
  mastHeights: [30, 27],
};

export const oklahoma = { ...nevada, mastHeights: [31, 28], hasAwning: false, funnels: [[0, 3.4, 16]], casemates: 4 };

export const arizona = {
  length: 185,
  beam: 32.4,
  freeboard: 6.5,
  deckBreak: -26,
  turrets: points([53, 3], [39, 3, 1], [-39, 3, 1], [-54, 3]),
  superstructure: [-23, 27],
  mastPositions: [20, -18],
  mast: 'tri',
  funnels: [[3, 3.5, 16]],
  hasBulge: true,
  hasAwning: true,
  mastHeights: [32, 29],
};

export const tennessee = {
  length: 190.4,
  beam: 29.8,
  freeboard: 7,
  bowFreeboard: 10.4,
  rake: 9,
  deckBreak: -31,
  turrets: points([53, 3], [39, 3, 1], [-40, 3, 1], [-55, 3]),
  superstructure: [-25, 27],
  mastPositions: [20, -20],
  mast: 'cage',
  funnels: points([7, 2.5, 16.5], [-7, 2.5, 16.5]),
  funnelStretch: 1.15,
};

export const colorado = {
  ...tennessee,
  turrets: points([53, 2], [39, 2, 1], [-40, 2, 1], [-55, 2]),
  barrelRadius: 0.58,
  barrelLength: 15.6,
  turretWidth: 11,
  funnels: points([7, 2.7, 16], [-7, 2.7, 16]),
};

/* ---- 標的艦ユタ ---- */
export function utah() {
  const g = new ModelBuilder();
  const L = 159;
  const B = 32;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 8.6,
    freeboard: 5.6,
    bowFreeboard: 7.4,
    sternFreeboard: 5.6,
    steps: [-34, 2.2],
    bowTaper: 0.36,
    bowFullness: 2.3,
    sternTaper: 0.3,
    sternWidth: 0.12,
    rake: 1.5,
    portholes: [4],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  points([49, 0], [36, 1], [-30, 1], [-43, 0], [-58, 0]).forEach(([x, u]) => {
    g.cylinder(x, dk(x), 0, 4.4, u ? 4.2 : 1.4, GREY, { sides: 16, topColor: DARK_GREY });
    g.box(x, dk(x) + (u ? 4.2 : 1.4), 0, 8.4, 2.3, 7.6, GREY, { taper: 0.95 });
  });
  house(g, -20, 23, 14, y, 2.6);
  let q = house(g, 14, 24, 11, y + 2.6, 2.5, { isRounded: true, hasWindows: true, hasLip: true });
  house(g, 15, 23, 9, q, 2.4, { isRounded: true, hasWindows: true, hasLip: true });
  g.cylinder(24, y, 0, 2.7, 8, GREY, { sides: 12 });
  g.tube([14, y, 0], [13, y + 33, 0], 0.8, LIGHT_GREY, 7, 0.35);
  g.cylinder(13, y + 24, 0, 2.4, 2.2, LIGHT_GREY, { sides: 9 });
  funnel(g, 2, y + 2.6, 3.4, 13, { stretch: 1.3 });
  g.tube([-17, y, 0], [-17, y + 22, 0], 0.6, LIGHT_GREY, 6, 0.25);
  g.line([13, y + 32, 0], [-17, y + 22, 0]);
  // 爆撃標的用の角材敷き
  for (let i = 0; i < 26; i++) {
    const x = -70 + i * 5.2;
    if (Math.abs(x - 2) < 25) continue;
    const w = h.halfBeam(x) * 1.5;
    if (w < 4) continue;
    g.box(x, dk(x) + 0.02, 0, 3.6, 0.35, w, i % 2 ? '#b79a6c' : '#a78a5e');
  }
  g.mirror((m) => {
    for (let i = 0; i < 4; i++) {
      gun(g, -14 + i * 10, y + 2.6, m * 6.2, m * 1.3);
      boat(g, -12 + i * 9, y + 0.4, m * 10, 8, 2.4, i % 2 ? WHITE : GREY);
    }
  });
  crane(g, -10, y, 9, 13, 2.4, 11);
  flags(g, -77, dk(-77));
  return g.build();
}

/* 改装後の米旧式戦艦（ウェストバージニア、テネシー、カリフォルニア） */
function rebuiltBattleship(o) {
  const g = new ModelBuilder();
  const L = 190.4;
  const B = 34.7;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 9.8,
    freeboard: 7.2,
    bowFreeboard: 10.4,
    sternFreeboard: 6.6,
    steps: [-34, 2.4],
    bowTaper: 0.36,
    bowFullness: 2.3,
    sternTaper: 0.3,
    sternWidth: 0.12,
    rake: 9,
    color: NAVY_BLUE,
    sections: 36,
    deckColor: '#46525b',
    portholes: [5],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  for (const [x, u] of points([53, 0], [39, 1], [-40, 1], [-55, 0])) {
    const n = o.barrels;
    turret(g, x, dk(x) + (u ? 6 : 1.6), x > 0 ? 1 : -1, n, {
      length: 12.6,
      width: n === 3 ? 10.4 : 10,
      height: 3.2,
      barrelLength: o.barrelLength,
      barrelRadius: o.barrelRadius,
      barbette: u ? 6 : 1.6,
      color: NAVY_BLUE,
      topColor: DARK_NAVY_BLUE,
      barrelSpacing: n === 3 ? 2.4 : 2.9,
    });
  }
  house(g, -27, 28, B * 0.5, y, 3, { color: NAVY_BLUE });
  house(g, -22, 24, B * 0.38, y + 3, 3, { color: NAVY_BLUE });
  let q = y + 6;
  for (const [l, w, hh] of points([17, 12, 3], [15, 11, 3], [13, 10, 3], [10.5, 8.6, 3], [8.6, 7.4, 2.8]))
    q = house(g, 17 - l * 0.5, 17 + l * 0.5, w, q, hh, {
      isRounded: true,
      hasWindows: true,
      hasLip: true,
      color: NAVY_BLUE,
    });
  g.cylinder(17, q, 0, 3, 3, NAVY_BLUE, { sides: 12 });
  g.box(17, q + 3, 0, 2, 1.8, 5.4, HAZE_GREY);
  g.tube([15, q + 4, 0], [15, q + 16, 0], 0.3, PALE_GREY, 5);
  g.box(15, q + 12, 0, 0.4, 3.6, 6, HAZE_GREY);
  funnel(g, 3, y + 6, 3.5, 15, { stretch: 1.5, color: NAVY_BLUE, capColor: '#171c20' });
  g.cylinder(-12, y + 6, 0, 3.4, 12, NAVY_BLUE, { sides: 12, topRadius: 2.6 });
  g.cylinder(-12, y + 18, 0, 3, 2.6, NAVY_BLUE, { sides: 12 });
  g.box(-12, y + 20.6, 0, 1.8, 1.6, 5, HAZE_GREY);
  g.tube([-12, y + 21, 0], [-12, y + 31, 0], 0.24, PALE_GREY, 5);
  g.mirror((m) => {
    for (let i = 0; i < 4; i++)
      turret(g, -17 + i * 10, y + 3.4, 1, 2, {
        length: 4.6,
        width: 4.4,
        height: 2.6,
        barrelLength: 4.6,
        barrelRadius: 0.12,
        barbette: 0.4,
        isSmall: true,
        color: NAVY_BLUE,
        train: m * 1.35,
        z: m * 12.4,
      });
    for (let i = 0; i < 6; i++) {
      const x = -40 + i * 17;
      const z = m * h.halfBeam(x) * 0.8;
      g.cylinder(x, dk(x), z, 1.9, 1.1, NAVY_BLUE, { sides: 9 });
      for (const e of [-0.5, 0.5]) g.tube([x + e, dk(x) + 1.4, z], [x + e + 0.3, dk(x) + 3, z + m * 3], 0.12, STEEL, 5);
    }
  });
  catapult(g, -L * 0.45, dk(-L * 0.45), 0, 2.8, 1);
  crane(g, -L * 0.487, dk(-L * 0.487), 0, 9, 1.2, 9);
  g.line([15, q + 15, 0], [-12, y + 30, 0]);
  flags(g, -L * 0.492, dk(-L * 0.492));
  return g.build();
}

export const wv44 = () => rebuiltBattleship({ barrels: 2, barrelLength: 15.8, barrelRadius: 0.58 });

export const tn44 = () => rebuiltBattleship({ barrels: 3, barrelLength: 14.6, barrelRadius: 0.44 });

/* サウスダコタ級：煙突を塔の後ろにつけた、短く幅の広い新型戦艦 */
export function southDakota() {
  const g = new ModelBuilder();
  const L = 203;
  const B = 33;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 10.6,
    freeboard: 6.6,
    bowFreeboard: 10.6,
    sternFreeboard: 6.4,
    bowTaper: 0.44,
    bowFullness: 1.9,
    sternTaper: 0.24,
    sternWidth: 0.34,
    rake: 7,
    color: NAVY_BLUE,
    sections: 38,
    deckColor: '#46525b',
    portholes: [4.8],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  const paint = { color: NAVY_BLUE };
  for (const [x, barbette] of points([56, 1.6], [37, 6.4], [-45, 1.8]))
    turret(g, x, dk(x) + barbette, x > 0 ? 1 : -1, 3, {
      length: 15.4,
      width: 12.6,
      height: 3.6,
      barrelLength: 15.6,
      barrelRadius: 0.56,
      barrelSpacing: 3.1,
      barbette,
      color: NAVY_BLUE,
      topColor: DARK_NAVY_BLUE,
    });
  house(g, -31, 27, B * 0.56, y, 3.2, paint);
  house(g, -27, 25, B * 0.42, y + 3.2, 3, paint);
  house(g, -22, 23, B * 0.3, y + 6.2, 2.8, paint);
  // 前部の塔
  let top = y + 9;
  for (const [length, width, height] of points([16, 11.4, 3], [14, 10, 3], [11, 8.8, 3], [8.6, 7.4, 3], [7, 6.2, 3]))
    top = house(g, 15 - length / 2, 15 + length / 2, width, top, height, {
      isRounded: true,
      hasWindows: true,
      hasLip: true,
      ...paint,
    });
  g.cylinder(15, top, 0, 3, 3.4, NAVY_BLUE, { sides: 12 });
  g.box(15, top + 3.4, 0, 2.2, 1.9, 8.6, HAZE_GREY);
  g.tube([14, top + 5, 0], [14, top + 17, 0], 0.32, PALE_GREY, 5);
  g.box(14.6, top + 11, 0, 0.4, 4.4, 5.4, HAZE_GREY);
  // 塔に接した煙突と後部の指揮所
  funnel(g, 0, y + 9, 4, 14, { stretch: 1.45, color: NAVY_BLUE, capColor: '#171c20' });
  g.cylinder(-16, y + 9, 0, 3.6, 8.4, NAVY_BLUE, { sides: 12, topRadius: 2.8 });
  g.cylinder(-16, y + 17.4, 0, 3, 2.8, NAVY_BLUE, { sides: 12 });
  g.box(-16, y + 20.2, 0, 2, 1.7, 7.6, HAZE_GREY);
  g.tube([-10, y + 9, 0], [-10.6, y + 34, 0], 0.36, PALE_GREY, 5, 0.14);
  g.box(-10.4, y + 29, 0, 0.4, 3.2, 4.6, HAZE_GREY);
  g.mirror((m) => {
    points([19, 3.4, 13.4], [8, 6.4, 11.4], [-4, 3.4, 13.6], [-15, 6.4, 11.4]).forEach(([x, up, z]) =>
      turret(g, x, y + up, 1, 2, {
        length: 5,
        width: 4.8,
        height: 2.8,
        barrelLength: 5,
        barrelRadius: 0.13,
        barbette: up,
        isSmall: true,
        color: NAVY_BLUE,
        train: m * 1.35,
        z: m * z,
      }),
    );
    for (const x of [72, 26, -26, -60, -72, -84]) {
      const z = m * Math.min(h.halfBeam(x) * 0.78, 13);
      g.cylinder(x, dk(x), z, 2.2, 1.2, NAVY_BLUE, { sides: 9 });
      for (const e of [-0.6, -0.2, 0.2, 0.6])
        g.tube([x + e, dk(x) + 1.5, z], [x + e + 0.2, dk(x) + 3.4, z + m * 2.8], 0.11, STEEL, 5);
    }
  });
  g.mirror((m) => catapult(g, -L * 0.44, dk(-L * 0.44), m * 7, Math.PI - m * 0.12, m > 0 ? 1 : 0));
  crane(g, -L * 0.485, dk(-L * 0.485), 0, 10, 1.2, 9);
  g.line([14, top + 15, 0], [-10.6, y + 33, 0]);
  g.line([14, top + 12, 0], [L * 0.45, dk(L * 0.45) + 1.5, 0]);
  flags(g, -L * 0.492, dk(-L * 0.492));
  return g.build();
}

/* ノースカロライナ級：細長い船体に、円錐形の高い塔と2本の煙突 */
export function northCarolina() {
  const g = new ModelBuilder();
  const L = 222;
  const B = 33;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: 10,
    freeboard: 6.6,
    bowFreeboard: 11,
    sternFreeboard: 6.2,
    bowTaper: 0.48,
    bowFullness: 1.8,
    sternTaper: 0.26,
    sternWidth: 0.34,
    rake: 8,
    color: SEA_BLUE,
    sections: 40,
    deckColor: DECK_BLUE,
    portholes: [4.8],
  });
  const dk = h.deckHeight;
  const y = dk(0);
  const paint = { color: SEA_BLUE };
  for (const [x, barbette] of points([66, 1.6], [46, 6.4], [-56, 1.8]))
    turret(g, x, dk(x) + barbette, x > 0 ? 1 : -1, 3, {
      length: 15.4,
      width: 12.6,
      height: 3.6,
      barrelLength: 15.6,
      barrelRadius: 0.56,
      barrelSpacing: 3.1,
      barbette,
      color: SEA_BLUE,
      topColor: DARK_SEA_BLUE,
    });
  house(g, -40, 35, B * 0.56, y, 3.2, paint);
  house(g, -36, 32, B * 0.4, y + 3.2, 3, paint);
  house(g, 14, 30, B * 0.3, y + 6.2, 2.8, paint);
  // 円錐形の塔
  let top = y + 9;
  for (const [length, width, height] of points([13, 11, 2.8], [11.6, 9.6, 2.8]))
    top = house(g, 24 - length / 2, 24 + length / 2, width, top, height, {
      isRounded: true,
      hasWindows: true,
      hasLip: true,
      ...paint,
    });
  g.cylinder(22, top, 0, 4, 13, SEA_BLUE, { sides: 14, topRadius: 2.7 });
  for (const up of [4, 8.4]) g.cylinder(22, top + up, 0, 4.7, 0.5, PALE_GREY, { sides: 14 });
  g.cylinder(22, top + 13, 0, 3.4, 2.6, SEA_BLUE, { sides: 12 });
  g.box(22, top + 15.6, 0, 2.2, 1.9, 8.6, HAZE_GREY);
  g.tube([21, top + 17, 0], [21, top + 28, 0], 0.3, PALE_GREY, 5);
  g.box(21.6, top + 22, 0, 0.4, 3.6, 4.4, HAZE_GREY);
  // 2本の煙突と後部の指揮所
  for (const x of [8, -10]) funnel(g, x, y + 6, 3.1, 14.5, { stretch: 1.5, ...paint, capColor: '#171c20' });
  g.cylinder(-27, y + 6.2, 0, 3.4, 9, SEA_BLUE, { sides: 12, topRadius: 2.7 });
  g.cylinder(-27, y + 15.2, 0, 3, 2.7, SEA_BLUE, { sides: 12 });
  g.box(-27, y + 17.9, 0, 2, 1.7, 7.6, HAZE_GREY);
  g.tube([-21, y + 6, 0], [-21.6, y + 32, 0], 0.36, PALE_GREY, 5, 0.14);
  g.mirror((m) => {
    points([27, 3.4, 13.4], [16, 6.4, 11.2], [4, 3.4, 13.6], [-8, 6.4, 11.2], [-20, 3.4, 13.4]).forEach(([x, up, z]) =>
      turret(g, x, y + up, 1, 2, {
        length: 5,
        width: 4.8,
        height: 2.8,
        barrelLength: 5,
        barrelRadius: 0.13,
        barbette: up,
        isSmall: true,
        color: SEA_BLUE,
        train: m * 1.35,
        z: m * z,
      }),
    );
    for (let i = 0; i < 2; i++) boat(g, -32 - i * 0.5, y + 3.4 + i * 1.6, m * 8, 9, 2.6);
  });
  g.mirror((m) => catapult(g, -L * 0.44, dk(-L * 0.44), m * 7, Math.PI - m * 0.12, m > 0 ? 1 : 0));
  crane(g, -L * 0.485, dk(-L * 0.485), 0, 10, 1.2, 9);
  g.line([21, top + 27, 0], [-21.6, y + 31, 0]);
  g.line([21, top + 24, 0], [L * 0.45, dk(L * 0.45) + 1.5, 0]);
  flags(g, -L * 0.492, dk(-L * 0.492));
  return g.build();
}
