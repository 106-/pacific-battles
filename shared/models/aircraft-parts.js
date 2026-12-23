/* 航空機の部品。機首は+x、寸法はメートル */
import { NEAR_BLACK, STEEL } from './colors.js';
import { points } from './geometry.js';

export function fuselage(g, S, col, o = {}) {
  const n = 10;
  const R = S.map(([x, r, y, sy]) => {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const q = (i / n) * 6.2832;
      a.push([x, (y || 0) + Math.sin(q) * r * (sy || 1.12), Math.cos(q) * r]);
    }
    return a;
  });
  for (let k = 0; k < R.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const N = (j) => {
        const q = (j / n) * 6.2832;
        return [0, Math.sin(q), Math.cos(q)];
      };
      const up = Math.sin(((i + 0.5) / n) * 6.2832) > (o.lowerFrom ?? -9);
      const c = o.cowlColor && k >= R.length - 2 ? o.cowlColor : up ? col : o.lowerColor || col;
      g.tri(R[k][i], R[k + 1][i], R[k + 1][i + 1], c, 0, N(i), N(i), N(i + 1));
      g.tri(R[k][i], R[k + 1][i + 1], R[k][i + 1], c, 0, N(i), N(i + 1), N(i + 1));
    }
  const e = R[R.length - 1];
  const m = S[S.length - 1];
  for (let i = 0; i < n; i++) g.tri([m[0] + 0.02, m[2] || 0, 0], e[i + 1], e[i], o.cowlColor || col);
}

export function wing(g, x, y, c0, c1, sp, dh, col, low) {
  g.mirror((m) => {
    const a = [x + c0 * 0.5, y, 0];
    const b = [x - c0 * 0.5, y, 0];
    const t1 = x + c1 * 0.42;
    const t0 = x - c1 * 0.5;
    const z1 = sp * 0.86 * m;
    const z2 = sp * m;
    const y1 = y + dh * 0.86;
    const y2 = y + dh;
    const T = points(
      [a[0], y + 0.16, 0],
      [t1 + 0.05, y1 + 0.08, z1],
      [t1 - c1 * 0.35, y2 + 0.05, z2],
      [t0 + c1 * 0.2, y2 + 0.05, z2],
      [t0, y1 + 0.08, z1],
      [b[0], y + 0.12, 0],
    );
    const L = T.map((q) => [q[0], q[1] - 0.2, q[2]]);
    for (let i = 1; i < 5; i++) {
      m > 0 ? g.tri(T[0], T[i + 1], T[i], col) : g.tri(T[0], T[i], T[i + 1], col);
      m > 0 ? g.tri(L[0], L[i], L[i + 1], low || col) : g.tri(L[0], L[i + 1], L[i], low || col);
    }
    for (let i = 0; i < 5; i++)
      m > 0 ? g.quad(T[i], T[i + 1], L[i + 1], L[i], col) : g.quad(L[i], L[i + 1], T[i + 1], T[i], col);
  });
}

export function addDisc(g, x, y, z, r, col, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832;
    const b = ((i + 1) / n) * 6.2832;
    g.tri([x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], col);
  }
}

/** 米軍機の国籍標識。roundel=開戦時の簡略な円, red=中心に赤丸のある星, plain=赤丸のない星 */
let insigniaStyle = 'red';
export const setInsigniaStyle = (style) => (insigniaStyle = style);

export function insignia(g, x, y, z, hasNoRedCenter = insigniaStyle === 'plain') {
  if (insigniaStyle === 'roundel') {
    g.mirror((m) => {
      addDisc(g, x, y, z * m, 0.72, '#2b3c66');
      addDisc(g, x, y + 0.02, z * m, 0.44, '#e9e9e4');
      addDisc(g, x, y + 0.04, z * m, 0.16, '#b5342c');
    });
    return;
  }
  g.mirror((m) => {
    addDisc(g, x, y, z * m, 0.8, '#2b3c66', 18);
    const P = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.2832;
      const r = i % 2 ? 0.29 : 0.76;
      P.push([x + Math.cos(a) * r, y + 0.025, z * m + Math.sin(a) * r]);
    }
    for (let i = 0; i < 10; i++) g.tri([x, y + 0.025, z * m], P[(i + 1) % 10], P[i], '#ece9df');
    if (!hasNoRedCenter) addDisc(g, x, y + 0.05, z * m, 0.2, '#b5342c', 10);
  });
}

export function insigniaWithBars(g, x, y, z) {
  insignia(g, x, y, z, true);
  g.mirror((m) => {
    for (const d of [-1, 1]) g.box(x, y + 0.03, z * m + d * 1.25, 0.52, 0.03, 0.9, '#ece9df');
  });
}

export const hinomaru = (g, x, y, z, r, f) => {
  g.mirror((m) => {
    addDisc(g, x, y, z * m, r * 1.12, '#e9e4d6', 16);
    addDisc(g, x, y + 0.02, z * m, r, '#bd2f28', 16);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.2832;
      const b = ((i + 1) / 14) * 6.2832;
      const A = [x + Math.cos(a) * r, y - 0.3, z * m + Math.sin(a) * r];
      const B = [x + Math.cos(b) * r, y - 0.3, z * m + Math.sin(b) * r];
      g.tri([x, y - 0.3, z * m], A, B, '#bd2f28');
    }
    const q = f[2] * m;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      const b = ((i + 1) / 12) * 6.2832;
      const A = [f[0] + Math.cos(a) * 0.42, f[1] + Math.sin(a) * 0.42, q];
      const B = [f[0] + Math.cos(b) * 0.42, f[1] + Math.sin(b) * 0.42, q];
      m > 0 ? g.tri([f[0], f[1], q], A, B, '#bd2f28') : g.tri([f[0], f[1], q], B, A, '#bd2f28');
    }
  });
};

/** 固定脚 */
export function wheels(g, x, z, s = 1) {
  g.mirror((m) => {
    g.tube([x, -0.3, z * m], [x + 0.15, -1.35 * s, z * m], 0.12, STEEL, 4);
    g.extrude(
      points([x - 0.65, z * m - 0.24], [x + 0.75, z * m - 0.24], [x + 0.75, z * m + 0.24], [x - 0.65, z * m + 0.24]),
      -1.5 * s,
      -0.65,
      '#8d9384',
      { taper: 0.8, bottomColor: '#8d9384' },
    );
    g.cylinder(x + 0.1, -1.72 * s, z * m, 0.34, 0.3, NEAR_BLACK, { sides: 7 });
  });
}

export function propeller(g, x, r) {
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.5;
    g.tube([x, 0, 0], [x, Math.sin(a) * r, Math.cos(a) * r], 0.09, '#7a3b2b', 3, 0.05);
  }
  g.cylinder(x - 0.2, -0.1, 0, 0.2, 0.2, '#7a3b2b', { sides: 6 });
}
