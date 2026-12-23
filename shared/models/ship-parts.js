/* 艦の部品。g=ModelBuilder, x=艦首方向の位置, y=底の高さ, z=右舷方向の位置 */
import { clamp, mix } from '../math.js';
import { kingfisher } from './american-aircraft.js';
import {
  ANTIFOULING_RED,
  DARK_GREY,
  GLASS,
  GREY,
  LIGHT_GREY,
  NEAR_BLACK,
  STEEL,
  TEAK,
  WATERLINE_BLACK,
} from './colors.js';
import { ModelBuilder, attachRotated, points } from './geometry.js';

/* 船体ロフト：断面を艦尾から艦首へつなぐ。o.step=[x,低い側の落差] で船首楼の段差 */
export function hull(g, o) {
  const { length: L, beam: B, draft: D, freeboard: F } = o;
  const Fb = o.bowFreeboard || F * 1.3;
  const Fs = o.sternFreeboard || F;
  const e = o.bowTaper || 0.4;
  const p = o.bowFullness || 2.1;
  const r = o.sternTaper || 0.26;
  const s = o.sternWidth ?? 0.18;
  const rake = o.rake ?? L * 0.02;
  const col = o.color || GREY;
  const x0 = o.from ?? -L / 2;
  const x1 = o.to ?? L / 2;
  let xs = [];
  const N = o.sections || 34;
  for (let i = 0; i <= N; i++) {
    const a = i / N;
    const t = 0.5 - 0.5 * Math.cos(a * Math.PI);
    xs.push(mix(-L / 2, L / 2, mix(a, t, 0.75)));
  }
  xs = xs.filter((x) => x > x0 && x < x1);
  xs.unshift(x0);
  xs.push(x1);
  const st = o.steps || [];
  const steps = Array.isArray(st[0]) ? st : st.length ? [st] : [];
  for (const q of steps) if (q[0] > x0 && q[0] < x1) xs.push(q[0] - 0.01, q[0] + 0.01);
  xs.sort((a, b) => a - b);
  const pl = (t, e, p, r, s, q) =>
    t > 1 - e
      ? 1 - Math.pow((t - 1 + e) / e, p)
      : t < r
        ? s + (1 - s) * Math.sqrt(Math.max(0, 1 - Math.pow((r - t) / r, q)))
        : 1;
  const dk = (x) => {
    const t = x / L + 0.5;
    let y = F + (Fb - F) * Math.pow(clamp((t - 0.5) / 0.5), 2) + (Fs - F) * Math.pow(clamp((0.35 - t) / 0.35), 1.5);
    for (const q of steps) if (x < q[0]) y -= q[1];
    return y;
  };
  const hbD = (x) => (B / 2) * pl(x / L + 0.5, e, p, r, s, 2);
  const hbW = (x) => (B / 2) * pl(x / L + 0.5, e * 1.06, p * 0.78, r * 1.1, s * 0.45, 1.7);
  const hbK = (x) => (B / 2) * pl(x / L + 0.5, e * 1.15, p * 0.6, r * 1.5, 0.02, 1.3);
  const S = xs.map((x) => {
    const d = dk(x);
    const t = x / L + 0.5;
    const bw = clamp((t - 0.86) / 0.14);
    const lv = points(
      [-D, hbK(x) * 0.62],
      [-D * 0.86, hbK(x) * 0.93],
      [-D * 0.45, mix(hbK(x), hbW(x), 0.7)],
      [-1.3, hbW(x)],
      [0.8, hbW(x)],
      [mix(0.8, d, 0.55), mix(hbW(x), hbD(x), 0.4)],
      [d, hbD(x)],
    );
    return lv.map(([y, h]) => [
      x + (y > 0 ? ((rake * y) / d) * bw : ((rake * 0.9 * y) / D) * bw * bw),
      y,
      Math.max(h, 0.12),
    ]);
  });
  const nl = S[0].length;
  const nr = (i, j) => {
    const a = S[Math.min(i + 1, S.length - 1)][j];
    const b = S[Math.max(i - 1, 0)][j];
    const c = S[i][Math.min(j + 1, nl - 1)];
    const d = S[i][Math.max(j - 1, 0)];
    const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    return n.map((q) => q / l);
  };
  const nn = S.map((q, i) => q.map((_, j) => nr(i, j)));
  for (let i = 0; i < S.length - 1; i++) {
    for (let j = 0; j < nl - 1; j++) {
      const cX = j < 3 ? ANTIFOULING_RED : j < 4 ? WATERLINE_BLACK : col;
      const k = j >= 4 ? 2 : 0;
      const a = S[i][j];
      const b = S[i + 1][j];
      const c = S[i + 1][j + 1];
      const d = S[i][j + 1];
      const A = nn[i][j];
      const Bn = nn[i + 1][j];
      const Cn = nn[i + 1][j + 1];
      const Dn = nn[i][j + 1];
      g.tri(a, b, c, cX, k, A, Bn, Cn);
      g.tri(a, c, d, cX, k, A, Cn, Dn);
      const m = (q) => [q[0], q[1], -q[2]];
      g.tri(m(a), m(c), m(b), cX, k, m(A), m(Cn), m(Bn));
      g.tri(m(a), m(d), m(c), cX, k, m(A), m(Dn), m(Cn));
    }
    const a = S[i][nl - 1];
    const b = S[i + 1][nl - 1];
    const m = (q) => [q[0], q[1], -q[2]];
    if (Math.abs(a[0] - b[0]) > 0.1) g.quad(m(a), a, b, m(b), o.deckColor || TEAK, o.deckColor ? 0 : 1);
    else g.quad(m(a), a, b, m(b), col);
    const y0 = S[i][0];
    const y1 = S[i + 1][0];
    g.quad(m(y0), m(y1), y1, y0, ANTIFOULING_RED);
    if (!o.noRails && Math.abs(a[0] - b[0]) > 0.1)
      for (const f of [(q) => q, m]) {
        const u = f(a);
        const w = f(b);
        for (const h of [0.55, 1.1]) g.line([u[0], u[1] + h, u[2] * 0.985], [w[0], w[1] + h, w[2] * 0.985]);
        g.line([u[0], u[1], u[2] * 0.985], [u[0], u[1] + 1.1, u[2] * 0.985]);
      }
  }
  for (const E of [0, S.length - 1])
    for (let j = 0; j < nl - 1; j++) {
      const a = S[E][j];
      const d = S[E][j + 1];
      const q = [[a[0], a[1], -a[2]], a, d, [d[0], d[1], -d[2]]];
      const cX = j < 3 ? ANTIFOULING_RED : j < 4 ? WATERLINE_BLACK : o.isCut ? NEAR_BLACK : col;
      E ? g.quad(q[0], q[3], q[2], q[1], cX) : g.quad(q[0], q[1], q[2], q[3], cX);
    }
  // 舷窓
  if (!o.noPortholes)
    for (const dy of o.portholes || [2.1, 4.3])
      for (let x = Math.max(x0, -L * 0.44); x < Math.min(x1, L * 0.44); x += 3.1) {
        const d = dk(x);
        if (d - dy < 1.6) continue;
        const f = clamp((d - dy - 0.8) / (d - 0.8));
        const z = mix(hbW(x), hbD(x), f > 0.55 ? 0.4 + (0.6 * (f - 0.55)) / 0.45 : (0.4 * f) / 0.55) + 0.07;
        g.mirror((m) => {
          const a = [x - 0.24, d - dy - 0.24, z * m];
          const b = [x + 0.24, d - dy - 0.24, z * m];
          const c = [x + 0.24, d - dy + 0.24, z * m];
          const e = [x - 0.24, d - dy + 0.24, z * m];
          m > 0 ? g.quad(a, b, c, e, NEAR_BLACK) : g.quad(b, a, e, c, NEAR_BLACK);
        });
      }
  // 舵と推進軸（転覆時に見える）
  if (x0 <= -L / 2 + 1) {
    g.box(-L * 0.455, -D * 0.9, 0, L * 0.022, D * 0.72, 0.6, ANTIFOULING_RED);
    const w = B * 0.16;
    g.mirror((m) => {
      g.tube([-L * 0.34, -D * 0.72, w * m], [-L * 0.435, -D * 0.66, w * m], 0.32, ANTIFOULING_RED);
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094;
        g.box(-L * 0.437, -D * 0.66 + Math.sin(a) * 1.1 - 0.55, w * m + Math.cos(a) * 1.1, 0.18, 1.1, 1.1, '#8a7440');
      }
    });
  }
  // 錨・錨鎖
  if (x1 > L * 0.45) {
    const x = L * 0.43;
    const d = dk(x);
    g.mirror((m) => {
      g.box(x, d - 2.6, (hbD(x) * 0.82 + 0.2) * m, 1.5, 1.9, 0.35, NEAR_BLACK);
      g.box(x - L * 0.025, d + 0.02, 1.2 * m, L * 0.06, 0.14, 0.35, NEAR_BLACK);
    });
    g.cylinder(L * 0.4, dk(L * 0.4), 0, 1, 1.1, STEEL, { sides: 8 });
  }
  return { deckHeight: dk, halfBeam: hbD, waterlineHalfBeam: hbW };
}

/* 主砲塔 */
export function turret(g, x, y, dir, n, o = {}) {
  const l = o.length || 12;
  const w = o.width || 9.6;
  const h = o.height || 3;
  const bl = o.barrelLength || 13;
  const br = o.barrelRadius || 0.42;
  const a = (dir < 0 ? Math.PI : 0) + (o.train || 0);
  const co = Math.cos(a);
  const si = Math.sin(a);
  const R = (u, v) => [x + u * co - v * si, u * si + v * co + (o.z || 0)];
  const col = o.color || GREY;
  if (o.barbette) g.cylinder(x, y - o.barbette, o.z || 0, w * 0.46, o.barbette, o.barbetteColor || col, { sides: 18 });
  const P = points(
    [l * 0.46, -w * 0.33],
    [l * 0.5, 0],
    [l * 0.46, w * 0.33],
    [l * 0.2, w * 0.5],
    [-l * 0.32, w * 0.47],
    [-l * 0.5, w * 0.3],
    [-l * 0.5, -w * 0.3],
    [-l * 0.32, -w * 0.47],
    [l * 0.2, -w * 0.5],
  ).map((q) => R(...q));
  g.extrude(P, y + 0.15, y + h, col, { taper: 0.93, topColor: o.topColor || DARK_GREY });
  for (let i = 0; i < n; i++) {
    const v = (i - (n - 1) / 2) * (o.barrelSpacing || w * 0.25);
    const p = R(l * 0.42, v);
    const q = R(l * 0.42 + bl * 0.35, v);
    const e = R(l * 0.42 + bl, v);
    const yb = y + h * 0.52;
    const el = o.elevation ?? 0.02;
    g.tube([p[0], yb, p[1]], [q[0], yb + bl * 0.35 * el, q[1]], br * 1.7, col, 7, br * 1.25);
    g.tube([q[0], yb + bl * 0.35 * el, q[1]], [e[0], yb + bl * el, e[1]], br * 1.2, col, 7, br);
  }
  if (!o.isSmall) {
    g.mirror((m) => {
      const q = R(-l * 0.12, w * 0.52 * m);
      g.box(q[0], y + h * 0.62, q[1], 1.2, 0.8, 0.9, col, { rotation: -a });
    });
    const q = R(-l * 0.3, 0);
    g.box(q[0], y + h, q[1], 1.1, 0.5, w * 0.8, col, { rotation: -a });
  }
}

export const gun = (g, x, y, z, ang, s = 1) => {
  g.cylinder(x, y, z, 1 * s, 0.9 * s, STEEL, { sides: 8 });
  const c = Math.cos(ang);
  const d = Math.sin(ang);
  g.tube(
    [x - c * 0.8 * s, y + 1.2 * s, z - d * 0.8 * s],
    [x + c * 3.8 * s, y + 2.4 * s, z + d * 3.8 * s],
    0.16 * s,
    STEEL,
    5,
  );
  g.box(x, y + 0.8 * s, z, 1.3 * s, 1.1 * s, 1.1 * s, GREY, { rotation: -ang });
};

export function boat(g, x, y, z, l = 9, w = 2.5, col = GREY, r = 0) {
  const c = Math.cos(r);
  const s = Math.sin(r);
  const P = points(
    [l / 2, 0],
    [l * 0.32, w * 0.42],
    [0, w / 2],
    [-l * 0.42, w * 0.42],
    [-l * 0.5, w * 0.25],
    [-l * 0.5, -w * 0.25],
    [-l * 0.42, -w * 0.42],
    [0, -w / 2],
    [l * 0.32, -w * 0.42],
  ).map(([a, b]) => [x + (a * c - b * s) * 0.8, z + (a * s + b * c) * 0.7]);
  g.extrude(P, y, y + 1.2, col, { taper: 1.2, topColor: '#c2ad88' });
  g.box(x - l * 0.12 * c, y + 1.2, z - l * 0.12 * s, l * 0.3, 0.8, w * 0.55, col, { rotation: -r });
}

export function funnel(g, x, y, r, h, o = {}) {
  const sx = o.stretch || 1.25;
  const s = o.rake || 0;
  g.cylinder(x, y, 0, r, h, o.color || GREY, { stretch: sx, sides: 18, lean: s, topColor: '#0c0d0e' });
  g.cylinder(x + s, y + h - 0.3, 0, r * 1.09, 0.9, o.capColor || '#2c3033', {
    stretch: sx,
    sides: 18,
    topColor: '#0a0a0a',
  });
  g.cylinder(x + s * 0.8, y + h * 0.78, 0, r * 1.03, 0.35, DARK_GREY, { stretch: sx, sides: 18 });
  g.mirror((m) =>
    g.tube([x + r * sx * 0.7, y, m * r * 0.8], [x + s + r * sx * 0.7, y + h * 1.06, m * r * 0.8], 0.22, DARK_GREY, 4),
  );
  if (o.hasSearchlights)
    g.mirror((m) => {
      g.box(x, y + h * 0.55, m * (r + 1.6), 4.5, 0.25, 3.2, DARK_GREY);
      for (const a of [-1.3, 1.3]) {
        g.cylinder(x + a, y + h * 0.55 + 0.25, m * (r + 2.1), 0.85, 1.5, LIGHT_GREY, { sides: 9 });
      }
    });
}

export function windowBand(g, x0, x1, w, y, h = 0.75) {
  const l = x1 - x0;
  const c = (x0 + x1) / 2;
  g.box(c, y, 0, l + 0.14, h, w + 0.14, GLASS);
}

export function house(g, x0, x1, w, y, h, o = {}) {
  const c = (x0 + x1) / 2;
  const l = x1 - x0;
  const col = o.color || GREY;
  if (o.isRounded) {
    const P = points(
      [x1, -w * 0.26],
      [x1 + w * 0.12, 0],
      [x1, w * 0.26],
      [x1 - w * 0.3, w / 2],
      [x0, w / 2],
      [x0, -w / 2],
      [x1 - w * 0.3, -w / 2],
    );
    g.extrude(P, y, y + h, col, { topColor: o.topColor || DARK_GREY });
    if (o.hasWindows)
      g.extrude(
        P.map(([a, b]) => [a + (a > c ? 0.09 : -0.05), b * 1.015]),
        y + h * 0.52,
        y + h * 0.78,
        GLASS,
      );
  } else {
    g.box(c, y, 0, l, h, w, col, { topColor: o.topColor || DARK_GREY });
    if (o.hasWindows) windowBand(g, x0, x1, w, y + h * 0.52, h * 0.24);
  }
  if (o.hasLip) g.box(c, y + h, 0, l + 1.2, 0.18, w + 1.4, DARK_GREY, { hasBottom: true });
  return y + h;
}

/* 三脚檣と射撃指揮所 */
export function tripodMast(g, x, y, h, dir, o = {}) {
  const col = o.color || GREY;
  const T = y + h;
  g.tube([x, y, 0], [x, T, 0], 1.15, col, 9, 0.95);
  g.mirror((m) => g.tube([x - dir * h * 0.27, y, m * h * 0.17], [x - dir * 0.6, T - 1, m * 1], 0.72, col, 7, 0.6));
  for (const f of o.platforms || [0.45]) {
    g.cylinder(x - dir * h * 0.13 * (1 - f), y + h * f, 0, 3.2, 0.3, DARK_GREY, { sides: 12 });
  }
  if (o.top !== 0) {
    const c2 = o.topColor || LIGHT_GREY;
    g.cylinder(x, T - 3.4, 0, 4.6, 0.4, c2, { sides: 12 });
    let yy = T - 3;
    for (const [r, hh] of o.tiers || points([4.3, 2.7], [3.9, 2.6], [3.3, 2.4])) {
      g.cylinder(x, yy, 0, r, hh, c2, { sides: 10, stretch: 1.05 });
      g.cylinder(x, yy + hh * 0.42, 0, r + 0.05, hh * 0.3, GLASS, { sides: 10, stretch: 1.05, topColor: c2 });
      g.cylinder(x, yy + hh, 0, r + 0.35, 0.2, DARK_GREY, { sides: 10, stretch: 1.05 });
      yy += hh + 0.2;
    }
    g.box(x, yy, 0, 1.1, 1.2, 6.4, c2);
    g.tube([x, yy, 0], [x, yy + 9, 0], 0.16, LIGHT_GREY, 4, 0.08);
    return yy + 9;
  }
  return T;
}

/* 籠マスト */
export function cageMast(g, x, y, h, o = {}) {
  const r0 = o.baseRadius || 4.7;
  const r1 = o.topRadius || 3.3;
  const T = y + h;
  const n = 18;
  const col = LIGHT_GREY;
  for (let i = 0; i < n; i++)
    for (const s of [1, -1]) {
      const a = (i / n) * 6.2832;
      const b = a + s * 2.05;
      g.tube([x + Math.cos(a) * r0, y, Math.sin(a) * r0], [x + Math.cos(b) * r1, T, Math.sin(b) * r1], 0.11, col, 3);
    }
  for (let k = 1; k < 9; k++) {
    const f = k / 9;
    const rr = Math.hypot(mix(r0, r1 * Math.cos(2.05), f), r1 * Math.sin(2.05) * f);
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * 6.2832;
      const w = ((i + 1) / 12) * 6.2832;
      g.tube(
        [x + Math.cos(q) * rr, y + h * f, Math.sin(q) * rr],
        [x + Math.cos(w) * rr, y + h * f, Math.sin(w) * rr],
        0.09,
        col,
        3,
      );
    }
  }
  let yy = T;
  for (const [r, hh] of o.tiers || points([4.6, 2.6], [4.2, 2.6])) {
    g.cylinder(x, yy, 0, r + 0.5, 0.25, DARK_GREY, { sides: 12 });
    g.cylinder(x, yy + 0.25, 0, r, hh, LIGHT_GREY, { sides: 12 });
    g.cylinder(x, yy + 0.25 + hh * 0.42, 0, r + 0.05, hh * 0.3, GLASS, { sides: 12, topColor: LIGHT_GREY });
    yy += hh + 0.25;
  }
  g.cylinder(x, yy, 0, 4.6, 0.2, DARK_GREY, { sides: 12 });
  g.box(x, yy + 0.2, 0, 1, 1.1, 5.6, LIGHT_GREY);
  g.tube([x, yy, 0], [x, yy + 11, 0], 0.17, LIGHT_GREY, 4, 0.08);
  g.tube([x, yy + 7, -4.5], [x, yy + 7, 4.5], 0.1, LIGHT_GREY, 3);
  return yy + 11;
}

export function crane(g, x, y, z, h, a, l) {
  g.tube([x, y, z], [x, y + h, z], 0.5, GREY, 6);
  const e = [x + Math.cos(a) * l, y + h * 0.95, z + Math.sin(a) * l];
  g.tube([x, y + h * 0.25, z], e, 0.3, GREY, 4);
  g.line([x, y + h, z], e);
  g.line([x, y + h, z], [(x + e[0]) / 2, y + h * 0.6, (z + e[2]) / 2]);
  g.line(e, [e[0], y + h * 0.5, e[2]]);
}

export function catapult(g, x, y, z, a, pl = 1) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  g.cylinder(x, y, z, 1.6, 1.1, STEEL, { sides: 10 });
  g.box(x, y + 1.1, z, 19, 1, 1.6, STEEL, { rotation: -a });
  if (pl) attachRotated(g, kingfisher, x + c * 2, y + 3.6, z + s * 2, a);
}

export function flags(g, x, y, k = 'us') {
  g.tube([x, y, 0], [x - 1.2, y + 7, 0], 0.09, LIGHT_GREY, 3);
  const Y = y + 4.2;
  for (let s = 0; s < 6; s++) {
    const a = [x - 1.1 - 0, Y + s * 0.42, 0];
    const b = [x - 5.2, Y - 0.4 + s * 0.42, 0.5];
    const c = k === 'us' ? (s % 2 ? '#ece8dd' : '#b23a35') : '#ece8dd';
    for (const f of [0, 1]) {
      const u = [a[0], a[1] + 0.42, 0];
      const v = [b[0], b[1] + 0.42, 0.5];
      f ? g.quad(a, b, v, u, c) : g.quad(b, a, u, v, c);
    }
  }
  if (k === 'us') for (const z of [-0.06, 0.12]) g.box(x - 2.1, Y + 1.2, z, 2, 1.4, 0.05, '#2b3c66');
}

export const roundedOutline = (x, l, w) =>
  points(
    [x + l * 0.5, -w * 0.22],
    [x + l * 0.56, 0],
    [x + l * 0.5, w * 0.22],
    [x + l * 0.24, w * 0.5],
    [x - l * 0.4, w * 0.46],
    [x - l * 0.5, w * 0.28],
    [x - l * 0.5, -w * 0.28],
    [x - l * 0.4, -w * 0.46],
    [x + l * 0.24, -w * 0.5],
  );

/* 船体を縦に二分する（破断面はギザギザになる） */
export function splitInTwo(g, xc, B, F, D) {
  const out = [new ModelBuilder(), new ModelBuilder()];
  for (let i = 0; i < g.positions.length; i += 9) {
    const m = (g.positions[i] + g.positions[i + 3] + g.positions[i + 6]) / 3;
    const o = out[m < xc ? 0 : 1];
    for (let k = 0; k < 9; k++) {
      o.positions.push(g.positions[i + k]);
      o.normals.push(g.normals[i + k]);
      o.colors.push(g.colors[i + k]);
    }
    for (let k = 0; k < 3; k++) o.surfaces.push(g.surfaces[i / 3 + k]);
  }
  for (let i = 0; i < g.linePositions.length; i += 6) {
    const o = out[(g.linePositions[i] + g.linePositions[i + 3]) / 2 < xc ? 0 : 1];
    o.linePositions.push(...g.linePositions.slice(i, i + 6));
    o.lineColors.push(...g.lineColors.slice(i, i + 6));
  }
  out.forEach((o, q) => {
    const s = q ? 1 : -1;
    const x = xc + s * 1.6;
    o.box(x, -D * 0.8, 0, 0.4, F + D * 0.8 - 0.5, B * 0.86, '#15110f');
    for (let i = 0; i < 7; i++)
      o.tube(
        [x, -D * 0.6 + i * 1.6, ((i % 3) - 1) * B * 0.28],
        [xc - s * (1 + (i % 3) * 1.3), -D * 0.6 + i * 1.5, ((i % 3) - 1) * B * 0.3],
        0.16,
        '#3a2f29',
        4,
      );
  });
  return out.map((o) => o.build());
}
