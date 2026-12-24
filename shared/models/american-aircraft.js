/* 米国の航空機 */
import { fuselage, insignia, insigniaWithBars, propeller, wing } from './aircraft-parts.js';
import {
  AIRCRAFT_BLUE,
  AIRCRAFT_LIGHT_GREY,
  AIRCRAFT_MID_BLUE,
  AIRCRAFT_NAVY,
  AIRCRAFT_NEUTRAL_GREY,
  AIRCRAFT_WHITE,
  GLASS,
  OLIVE_DRAB,
} from './colors.js';
import { ModelBuilder, attachRotated, points } from './geometry.js';

export function kingfisher(g) {
  const w = '#8fa3b3';
  const u = '#c6cbc9';
  fuselage(g, points([-5, 0.12, 0.3], [-3, 0.32, 0.2], [0, 0.62, 0.1], [2.6, 0.7, 0], [3.7, 0.58, 0]), w);
  wing(g, 0.6, -0.05, 2.1, 1.5, 5.5, 0.35, w);
  wing(g, -4.4, 0.35, 1.2, 0.8, 1.9, 0.05, w);
  g.extrude(points([-5, -0.05], [-3.7, -0.05], [-3.7, 0.05], [-5, 0.05]), 0.4, 1.7, w);
  g.box(-0.5, 0.55, 0, 3.6, 0.65, 0.75, GLASS, { taper: 0.7 });
  fuselage(g, points([-3.4, 0.1, -1.5], [-1.5, 0.45, -1.6], [2.5, 0.5, -1.6], [4.4, 0.12, -1.3]), u);
  g.mirror((m) => {
    g.tube([1.6, -0.5, 0.3 * m], [1.6, -1.3, 0.2 * m], 0.08, u, 3);
    g.box(1, -1, 4.6 * m, 1.8, 0.4, 0.4, u);
  });
  insignia(g, 0.5, 0.24, 3.9);
}

export function kingfisher2(g) {
  const w = '#4a5a42';
  fuselage(g, points([-4.4, 0.1, 0.25], [-2.6, 0.3, 0.16], [0.4, 0.52, 0.05], [2.6, 0.55, 0], [3.2, 0.42, 0]), w);
  wing(g, 0.3, -0.2, 2, 1.2, 5.4, 0.3, w);
  wing(g, -3.8, 0.3, 1, 0.6, 1.7, 0.02, w);
  g.extrude(points([-4.4, -0.05], [-3.2, -0.05], [-3, 0.05], [-4.4, 0.05]), 0.3, 1.4, w);
  g.box(-0.4, 0.45, 0, 2.8, 0.6, 0.7, GLASS, { taper: 0.75 });
  g.mirror((m) =>
    fuselage(
      g,
      points([-3, 0.08, -1.5], [-1, 0.34, -1.5], [2, 0.36, -1.5], [3.4, 0.08, -1.3]).map((q) => q.slice()),
      '#8d9384',
    ),
  );
}

export function pby(g) {
  const u = '#5f7486';
  const l = '#b8bfc0';
  fuselage(
    g,
    points([-9.4, 0.1, 1], [-6, 0.55, 0.6], [-2, 1.25, 0], [3, 1.35, -0.1], [6.2, 1.1, 0.05], [8.2, 0.35, 0.3]),
    u,
    { lowerFrom: -0.2, lowerColor: l },
  );
  g.box(0.6, 1.2, 0, 2.4, 1.7, 0.7, u);
  const w = (x, y, c0, c1, sp) => wing(g, x, y, c0, c1, sp, 0.1, u, l);
  w(0.8, 2.9, 4.3, 3, 15.8);
  g.mirror((m) => {
    fuselage(g, points([0, 0.3, 2.9], [1.5, 0.65, 2.95], [3.6, 0.66, 2.95]), u);
  });
  const E = new ModelBuilder();
  fuselage(E, points([0, 0.3, 0], [1.5, 0.7, 0], [3.6, 0.7, 0]), u);
  g.mirror((m) => {
    for (let i = 0; i < E.positions.length; i += 3) {
      g.positions.push(E.positions[i], E.positions[i + 1] + 2.95, E.positions[i + 2] + 3.4 * m);
      g.normals.push(E.normals[i], E.normals[i + 1], E.normals[i + 2]);
    }
    g.colors.push(...E.colors);
    g.surfaces.push(...E.surfaces);
  });
  g.extrude(points([-9.3, -0.1], [-6.4, -0.1], [-6, 0.1], [-9.3, 0.1]), 0.9, 4.2, u, { taper: 0.7 });
  w(-8, 2.5, 2.2, 1.5, 4.6);
  insignia(g, 0.8, 3.12, 11);
}

export function sbd(g, o = {}) {
  fuselage(
    g,
    points(
      [-4.9, 0.1, 0.25],
      [-3.3, 0.36, 0.18],
      [-1, 0.62, 0.05],
      [1.6, 0.72, 0],
      [2.8, 0.76, 0],
      [3.8, 0.74, 0],
      [4.4, 0.56, 0],
    ),
    AIRCRAFT_BLUE,
    { lowerFrom: -0.25, lowerColor: AIRCRAFT_LIGHT_GREY, cowlColor: '#46596a' },
  );
  wing(g, 0.6, -0.45, 2.9, 1.3, 6.33, 0.62, AIRCRAFT_BLUE, AIRCRAFT_LIGHT_GREY);
  wing(g, -4.1, 0.3, 1.5, 0.8, 2.9, 0.03, AIRCRAFT_BLUE, AIRCRAFT_LIGHT_GREY);
  g.extrude(points([-5, -0.06], [-3.5, -0.06], [-3, 0.06], [-5, 0.06]), 0.35, 2.05, AIRCRAFT_BLUE, { taper: 0.72 });
  g.box(-0.4, 0.6, 0, 4.8, 0.74, 0.86, GLASS, { taper: 0.8, taperWidth: 0.6 });
  for (let i = 0; i < 5; i++) g.box(-2.4 + i * 1, 0.64, 0, 0.07, 0.77, 0.9, AIRCRAFT_BLUE, { taperWidth: 0.6 });
  insignia(g, 0.5, 0.18, 4.3);
  g.mirror((m) => {
    for (let i = 0; i < 4; i++) g.box(-0.75, -0.33 + i * 0.03, m * (1.4 + i * 0.75), 0.5, 0.14, 0.45, '#8d3a34');
  });
  propeller(g, 4.5, 1.55);
  if (o.load)
    fuselage(
      g,
      points([-1.1, 0.14, -0.98, 1], [-0.5, 0.24, -0.98, 1], [0.8, 0.24, -0.98, 1], [1.4, 0.04, -0.98, 1]),
      '#5a5f55',
    );
}

export function tbd(g, o = {}) {
  fuselage(
    g,
    points(
      [-5.2, 0.12, 0.3],
      [-3.6, 0.42, 0.2],
      [-1.2, 0.7, 0.08],
      [2, 0.8, 0],
      [3.4, 0.82, 0],
      [4.3, 0.8, 0],
      [4.9, 0.6, 0],
    ),
    AIRCRAFT_BLUE,
    { lowerFrom: -0.25, lowerColor: AIRCRAFT_LIGHT_GREY, cowlColor: '#46596a' },
  );
  wing(g, 0.9, -0.5, 3.5, 1.7, 7.62, 0.5, AIRCRAFT_BLUE, AIRCRAFT_LIGHT_GREY);
  wing(g, -4.4, 0.35, 1.7, 1, 3.2, 0.03, AIRCRAFT_BLUE, AIRCRAFT_LIGHT_GREY);
  g.extrude(points([-5.3, -0.06], [-3.6, -0.06], [-3.1, 0.06], [-5.3, 0.06]), 0.4, 2.3, AIRCRAFT_BLUE, { taper: 0.72 });
  g.box(-0.2, 0.72, 0, 6.2, 0.8, 0.92, GLASS, { taper: 0.86, taperWidth: 0.6 });
  for (let i = 0; i < 7; i++) g.box(-2.9 + i * 0.95, 0.76, 0, 0.07, 0.83, 0.96, AIRCRAFT_BLUE, { taperWidth: 0.6 });
  insignia(g, 0.7, 0.18, 5.4);
  propeller(g, 5, 1.6);
  if (o.load)
    fuselage(
      g,
      points([-2, 0.1, -1.2, 1], [-1.5, 0.28, -1.2, 1], [2.2, 0.28, -1.2, 1], [2.7, 0.1, -1.2, 1]),
      '#8f8a80',
    );
}

export function f4f(g) {
  fuselage(
    g,
    points(
      [-4.3, 0.12, 0.22],
      [-2.8, 0.44, 0.12],
      [-0.8, 0.74, 0],
      [1.2, 0.84, 0],
      [2.4, 0.82, 0],
      [3.3, 0.78, 0],
      [3.8, 0.55, 0],
    ),
    AIRCRAFT_BLUE,
    { lowerFrom: -0.25, lowerColor: AIRCRAFT_LIGHT_GREY, cowlColor: '#46596a' },
  );
  wing(g, 0.8, 0.05, 2.4, 1.7, 5.8, 0.12, AIRCRAFT_BLUE, AIRCRAFT_LIGHT_GREY);
  wing(g, -3.7, 0.35, 1.3, 0.8, 2.1, 0.02, AIRCRAFT_BLUE, AIRCRAFT_LIGHT_GREY);
  g.extrude(points([-4.4, -0.06], [-3, -0.06], [-2.5, 0.06], [-4.4, 0.06]), 0.35, 1.9, AIRCRAFT_BLUE, { taper: 0.75 });
  g.box(-0.2, 0.72, 0, 2.1, 0.7, 0.8, GLASS, { taper: 0.7, taperWidth: 0.6 });
  insignia(g, 0.7, 0.3, 3.9);
  propeller(g, 3.9, 1.5);
}

export function f6f(g, o = {}) {
  fuselage(
    g,
    points(
      [-4.9, 0.14, 0.25],
      [-3.2, 0.5, 0.16],
      [-0.9, 0.82, 0],
      [1.4, 0.94, 0],
      [2.8, 0.92, 0],
      [3.8, 0.88, 0],
      [4.3, 0.62, 0],
    ),
    AIRCRAFT_NAVY,
    { lowerFrom: -0.1, lowerColor: AIRCRAFT_WHITE, cowlColor: '#26374a' },
  );
  wing(g, 0.7, -0.5, 3.1, 1.8, 6.53, 0.62, AIRCRAFT_NAVY, AIRCRAFT_MID_BLUE);
  wing(g, -4.1, 0.35, 1.6, 1, 2.8, 0.03, AIRCRAFT_NAVY, AIRCRAFT_MID_BLUE);
  g.extrude(points([-5, -0.06], [-3.4, -0.06], [-2.8, 0.06], [-5, 0.06]), 0.4, 2.15, AIRCRAFT_NAVY, { taper: 0.75 });
  g.box(-0.3, 0.82, 0, 2.3, 0.8, 0.86, GLASS, { taper: 0.7, taperWidth: 0.6 });
  insigniaWithBars(g, 0.6, 0.2, 4.2);
  propeller(g, 4.4, 2);
}

/** 逆ガル翼の戦闘機 F4U コルセア */
export function f4u(g) {
  fuselage(
    g,
    points(
      [-4.9, 0.14, 0.2],
      [-3.2, 0.46, 0.14],
      [-1, 0.72, 0],
      [1.4, 0.82, 0],
      [3.4, 0.84, 0],
      [4.6, 0.82, 0],
      [5.1, 0.6, 0],
    ),
    AIRCRAFT_NAVY,
    { cowlColor: '#26374a' },
  );
  // 根元は下がり、途中の折れ目から先が上がる翼。[横, 高さ, 前縁, 後縁]
  const sections = points(
    [0, -0.25, 2.1, -0.7],
    [1.75, -1, 2, -0.7],
    [5.1, -0.35, 1.5, -0.45],
    [6.24, -0.1, 0.8, -0.1],
  );
  g.mirror((m) => {
    for (let i = 0; i < sections.length - 1; i++) {
      const [inner, outer] = [sections[i], sections[i + 1]].map(([z, y, front, back]) => [
        [front, y + 0.1, z * m],
        [back, y + 0.1, z * m],
        [back, y - 0.1, z * m],
        [front, y - 0.1, z * m],
      ]);
      const face = (a, b, c, d) => (m > 0 ? g.quad(a, b, c, d, AIRCRAFT_NAVY) : g.quad(d, c, b, a, AIRCRAFT_NAVY));
      face(inner[1], outer[1], outer[0], inner[0]);
      face(inner[3], outer[3], outer[2], inner[2]);
      face(inner[0], outer[0], outer[3], inner[3]);
      face(inner[2], outer[2], outer[1], inner[1]);
    }
  });
  wing(g, -4, 0.3, 1.5, 1, 2.5, 0.03, AIRCRAFT_NAVY, AIRCRAFT_NAVY);
  g.extrude(points([-4.9, -0.06], [-3.5, -0.06], [-2.9, 0.06], [-4.9, 0.06]), 0.35, 1.95, AIRCRAFT_NAVY, {
    taper: 0.75,
  });
  g.box(-0.9, 0.7, 0, 2, 0.72, 0.84, GLASS, { taper: 0.68, taperWidth: 0.6 });
  insigniaWithBars(g, 0.5, -0.12, 4.4);
  propeller(g, 5.2, 2);
}

export function sb2c(g, o = {}) {
  fuselage(
    g,
    points(
      [-5.4, 0.16, 0.25],
      [-3.4, 0.5, 0.16],
      [-1, 0.78, 0],
      [1.8, 0.86, 0],
      [3.2, 0.86, 0],
      [4.4, 0.84, 0],
      [5.1, 0.6, 0],
    ),
    AIRCRAFT_NAVY,
    { lowerFrom: -0.1, lowerColor: AIRCRAFT_WHITE, cowlColor: '#26374a' },
  );
  wing(g, 0.8, -0.5, 3.3, 1.8, 7.58, 0.7, AIRCRAFT_NAVY, AIRCRAFT_MID_BLUE);
  wing(g, -4.5, 0.35, 1.9, 1.2, 3.3, 0.03, AIRCRAFT_NAVY, AIRCRAFT_MID_BLUE);
  g.extrude(points([-5.6, -0.06], [-3.6, -0.06], [-2.9, 0.06], [-5.6, 0.06]), 0.4, 2.7, AIRCRAFT_NAVY, { taper: 0.78 });
  g.box(-0.4, 0.76, 0, 5.4, 0.82, 0.92, GLASS, { taper: 0.84, taperWidth: 0.6 });
  for (let i = 0; i < 5; i++) g.box(-2.6 + i * 1.1, 0.8, 0, 0.07, 0.85, 0.96, AIRCRAFT_NAVY, { taperWidth: 0.6 });
  insigniaWithBars(g, 0.7, 0.22, 5.2);
  propeller(g, 5.2, 1.9);
  if (o.load)
    fuselage(
      g,
      points([-1.2, 0.14, -1.05, 1], [-0.5, 0.26, -1.05, 1], [0.9, 0.26, -1.05, 1], [1.6, 0.04, -1.05, 1]),
      '#5a5f55',
    );
}

export function tbf(g, o = {}) {
  fuselage(
    g,
    points(
      [-5.9, 0.2, 0.3],
      [-3.8, 0.62, 0.2],
      [-1.2, 1, 0],
      [2, 1.08, 0],
      [3.6, 1, 0.05],
      [4.6, 0.92, 0.05],
      [5.2, 0.62, 0.05],
    ),
    AIRCRAFT_NAVY,
    { lowerFrom: -0.1, lowerColor: AIRCRAFT_WHITE, cowlColor: '#26374a' },
  );
  wing(g, 0.9, -0.2, 3.7, 1.9, 8.25, 0.7, AIRCRAFT_NAVY, AIRCRAFT_MID_BLUE);
  wing(g, -4.9, 0.5, 2, 1.3, 3.3, 0.03, AIRCRAFT_NAVY, AIRCRAFT_MID_BLUE);
  g.extrude(points([-6.1, -0.07], [-4, -0.07], [-3.2, 0.07], [-6.1, 0.07]), 0.55, 2.9, AIRCRAFT_NAVY, { taper: 0.76 });
  g.box(0.2, 1, 0, 5.6, 0.85, 1, GLASS, { taper: 0.84, taperWidth: 0.6 });
  for (let i = 0; i < 5; i++) g.box(-2 + i * 1.1, 1.04, 0, 0.07, 0.88, 1.04, AIRCRAFT_NAVY, { taperWidth: 0.6 });
  g.cylinder(-3, 0.95, 0, 0.62, 0.75, GLASS, { sides: 9, topRadius: 0.35 });
  insigniaWithBars(g, 0.8, 0.42, 5.6);
  propeller(g, 5.3, 2);
  if (o.load)
    fuselage(
      g,
      points([-2.2, 0.1, -1.35, 1], [-1.6, 0.29, -1.35, 1], [2.2, 0.29, -1.35, 1], [2.8, 0.12, -1.35, 1]),
      '#8f8a80',
    );
}

/* ==== ミッドウェー海戦で追加した艦と航空機 ==== */
export function tbf42(g, o = {}) {
  fuselage(
    g,
    points(
      [-5.9, 0.2, 0.3],
      [-3.8, 0.62, 0.2],
      [-1.2, 1, 0],
      [2, 1.08, 0],
      [3.6, 1, 0.05],
      [4.6, 0.92, 0.05],
      [5.2, 0.62, 0.05],
    ),
    AIRCRAFT_BLUE,
    { lowerFrom: -0.1, lowerColor: AIRCRAFT_LIGHT_GREY, cowlColor: '#46596a' },
  );
  wing(g, 0.9, -0.2, 3.7, 1.9, 8.25, 0.7, AIRCRAFT_BLUE, AIRCRAFT_BLUE);
  wing(g, -4.9, 0.5, 2, 1.3, 3.3, 0.03, AIRCRAFT_BLUE, AIRCRAFT_BLUE);
  g.extrude(points([-6.1, -0.07], [-4, -0.07], [-3.2, 0.07], [-6.1, 0.07]), 0.55, 2.9, AIRCRAFT_BLUE, { taper: 0.76 });
  g.box(0.2, 1, 0, 5.6, 0.85, 1, GLASS, { taper: 0.84, taperWidth: 0.6 });
  for (let i = 0; i < 5; i++) g.box(-2 + i * 1.1, 1.04, 0, 0.07, 0.88, 1.04, AIRCRAFT_BLUE, { taperWidth: 0.6 });
  g.cylinder(-3, 0.95, 0, 0.62, 0.75, GLASS, { sides: 9, topRadius: 0.35 });
  insignia(g, 0.8, 0.42, 5.6);
  propeller(g, 5.3, 2);
  if (o.load)
    fuselage(
      g,
      points([-2.2, 0.1, -1.35, 1], [-1.6, 0.29, -1.35, 1], [2.2, 0.29, -1.35, 1], [2.8, 0.12, -1.35, 1]),
      '#8f8a80',
    );
}

/* 4発・双発の陸上機：エンジンを翼に並べる */
function multiEngineBomber(g, o) {
  const { fuselage: S, upperColor: u, lowerColor: l, mainWing: w } = o;
  fuselage(g, S, u, { lowerFrom: -0.2, lowerColor: l });
  wing(g, ...w, u, l);
  wing(g, ...o.tailWing, u, l);
  for (const [x, y, z] of o.engines)
    g.mirror((m) => {
      const e = new ModelBuilder();
      fuselage(e, points([-1.9, 0.2, 0], [-0.4, 0.62, 0], [1.2, 0.72, 0], [1.9, 0.6, 0]), u, { cowlColor: '#3a4038' });
      propeller(e, 2, 1.7);
      attachRotated(
        g,
        (q) => {
          Object.assign(q, { positions: e.positions, normals: e.normals, colors: e.colors, surfaces: e.surfaces });
        },
        x,
        y,
        z * m,
        0,
      );
    });
  for (const f of o.fins) g.extrude(f[0], f[1], f[2], u, { taper: 0.62 });
  o.addExtras && o.addExtras(g);
}

export function b17(g) {
  multiEngineBomber(g, {
    upperColor: OLIVE_DRAB,
    lowerColor: AIRCRAFT_NEUTRAL_GREY,
    fuselage: points(
      [-10.6, 0.3, 0.7],
      [-8, 0.75, 0.45],
      [-3, 1.15, 0.1],
      [3, 1.25, 0],
      [7, 1.15, -0.05],
      [9.4, 0.75, -0.15],
      [10.4, 0.35, -0.2],
    ),
    mainWing: [2, -0.35, 5.4, 2.2, 15.8, 1.5],
    tailWing: [-8, 0.55, 3, 1.4, 6.6, 0.1],
    engines: points([4.7, -0.1, 4.6], [4, 0.35, 8.8]),
    fins: [[points([-10.8, -0.12], [-5.4, -0.12], [-3, 0.12], [-10.8, 0.12]), 1, 5.4]],
    addExtras: (g) => {
      g.box(5.6, 1, 0, 2.6, 0.9, 1.6, GLASS, { taper: 0.7 });
      g.cylinder(2.6, 1.05, 0, 0.7, 0.7, GLASS, { sides: 10 });
      fuselage(g, points([9.6, 0.7, -0.18], [10.9, 0.3, -0.24]), GLASS);
      insignia(g, 1, 0.62, 8.6);
    },
  });
}

/** B-29。無塗装の銀色で、細長い翼と丸い機首が目印 */
export function b29(g) {
  const SILVER = '#aeb6ba';
  multiEngineBomber(g, {
    upperColor: SILVER,
    lowerColor: '#8d969b',
    fuselage: points(
      [-15, 0.35, 0.9],
      [-11, 0.85, 0.5],
      [-6, 1.35, 0.1],
      [2, 1.45, 0],
      [11, 1.45, 0],
      [13.6, 1.15, 0],
      [15, 0.55, 0],
    ),
    mainWing: [3.4, 0.1, 5.2, 2.2, 21.5, 1.5],
    tailWing: [-12.4, 0.75, 3.4, 1.8, 6.6, 0.1],
    engines: points([6.6, 0.1, 4.6], [6, 0.5, 10]),
    fins: [[points([-15.4, -0.14], [-10.2, -0.14], [-7, 0.14], [-15.4, 0.14]), 1.1, 7.6]],
    addExtras: (g) => {
      fuselage(g, points([13.4, 1.2, 0.02], [14.6, 0.85, 0.02], [15.3, 0.4, 0.02]), GLASS);
      insigniaWithBars(g, 2.6, 0.95, 13);
    },
  });
}

export function b26(g) {
  multiEngineBomber(g, {
    upperColor: OLIVE_DRAB,
    lowerColor: AIRCRAFT_NEUTRAL_GREY,
    fuselage: points(
      [-8.6, 0.2, 0.4],
      [-6, 0.7, 0.25],
      [-2, 1.05, 0.05],
      [3, 1.1, 0],
      [6.4, 0.95, 0],
      [8.2, 0.4, -0.05],
    ),
    mainWing: [1.2, 0.6, 3.6, 1.6, 9.9, 0.1],
    tailWing: [-7, 0.55, 2.2, 1.2, 4.6, 0.5],
    engines: [[3, 0.1, 3.3]],
    fins: [[points([-8.8, -0.1], [-5.6, -0.1], [-4.2, 0.1], [-8.8, 0.1]), 0.7, 3.9]],
    addExtras: (g) => {
      g.box(4.4, 0.85, 0, 2.4, 0.75, 1.4, GLASS, { taper: 0.7 });
      insignia(g, 0.9, 0.86, 6.4);
      g.tube([-2, -1.25, 0], [3.4, -1.25, 0], 0.27, '#3a4146', 8);
    },
  });
}
