/* 日本の航空機 */
import { fuselage, hinomaru, propeller, wheels, wing } from './aircraft-parts.js';
import { GLASS } from './colors.js';
import { ModelBuilder, points } from './geometry.js';

export function kate(g, o = {}) {
  const u = '#4e6145';
  const l = '#b9bcae';
  fuselage(
    g,
    points(
      [-5.1, 0.1, 0.25],
      [-3.6, 0.36, 0.18],
      [-1.2, 0.62, 0.05],
      [1.8, 0.72, 0],
      [3.1, 0.76, 0],
      [4.2, 0.72, 0],
      [4.9, 0.55, 0],
    ),
    u,
    { lowerFrom: -0.25, lowerColor: l, cowlColor: '#1c1f22' },
  );
  wing(g, 0.9, -0.42, 2.7, 1.5, 7.75, 0.75, u, l);
  wing(g, -4.4, 0.32, 1.5, 0.85, 2.9, 0.04, u, l);
  g.extrude(points([-5.2, -0.06], [-3.8, -0.06], [-3.5, 0.06], [-5.2, 0.06]), 0.35, 2.1, u, { taper: 0.75 });
  g.box(-0.2, 0.62, 0, 5.4, 0.72, 0.86, GLASS, { taper: 0.8, taperWidth: 0.6 });
  for (let i = 0; i < 5; i++) g.box(-2.4 + i * 1.1, 0.66, 0, 0.08, 0.76, 0.9, u, { taperWidth: 0.6 });
  hinomaru(g, 0.75, 0.33, 5.3, 0.82, [-2.5, 0.12, 0.56]);
  propeller(g, 4.95, 1.6);
  if (o.load === 'torp') {
    fuselage(
      g,
      points([-2.7, 0.06, -1.02, 1], [-2.2, 0.22, -1.02, 1], [1.8, 0.23, -1.02, 1], [2.4, 0.14, -1.02, 1]),
      '#9aa0a0',
    );
    g.box(-2.5, -1.32, 0, 0.8, 0.6, 0.08, '#8a6b42');
    g.box(-2.5, -1.06, 0, 0.8, 0.08, 1, '#8a6b42');
  }
  if (o.load === 'bomb')
    fuselage(
      g,
      points([-1.7, 0.12, -0.95, 1], [-1, 0.2, -0.95, 1], [0.7, 0.21, -0.95, 1], [1.2, 0.04, -0.95, 1]),
      '#5f6568',
    );
}

export function val(g, o = {}) {
  const u = '#959b88';
  const l = '#a9ad9c';
  fuselage(
    g,
    points(
      [-5, 0.1, 0.25],
      [-3.4, 0.36, 0.18],
      [-1, 0.6, 0.05],
      [1.6, 0.7, 0],
      [3, 0.74, 0],
      [4, 0.72, 0],
      [4.6, 0.55, 0],
    ),
    u,
    { lowerColor: l, cowlColor: '#1c1f22' },
  );
  wing(g, 0.8, -0.4, 2.9, 1.2, 7.18, 0.7, u, l);
  wing(g, -4.3, 0.28, 1.4, 0.7, 2.4, 0.02, u, l);
  g.extrude(points([-5.1, -0.06], [-3.4, -0.06], [-3, 0.06], [-5.1, 0.06]), 0.35, 2.05, '#b23a30', { taper: 0.7 });
  g.box(-0.2, 0.6, 0, 4.4, 0.75, 0.84, GLASS, { taper: 0.8, taperWidth: 0.6 });
  for (let i = 0; i < 4; i++) g.box(-2 + i * 1.15, 0.64, 0, 0.08, 0.78, 0.88, u, { taperWidth: 0.6 });
  hinomaru(g, 0.6, 0.27, 4.9, 0.86, [-2.5, 0.1, 0.54]);
  propeller(g, 4.65, 1.5);
  wheels(g, 1.3, 1.9);
  if (!o.noBombs)
    fuselage(
      g,
      points([-1, 0.1, -0.85, 1], [-0.4, 0.17, -0.85, 1], [0.8, 0.17, -0.85, 1], [1.3, 0.03, -0.85, 1]),
      '#5f6568',
    );
}

export function zero(g) {
  const u = '#b3b6a6';
  fuselage(
    g,
    points(
      [-4.6, 0.08, 0.2],
      [-3.2, 0.3, 0.14],
      [-1, 0.52, 0.03],
      [1.2, 0.6, 0],
      [2.4, 0.63, 0],
      [3.3, 0.61, 0],
      [3.9, 0.48, 0],
    ),
    u,
    { cowlColor: '#1c1f22' },
  );
  wing(g, 0.55, -0.32, 2.5, 1.2, 6, 0.5, u);
  wing(g, -3.9, 0.26, 1.3, 0.65, 2.2, 0.02, u);
  g.extrude(points([-4.6, -0.05], [-3.3, -0.05], [-2.9, 0.05], [-4.6, 0.05]), 0.3, 1.75, u, { taper: 0.7 });
  g.box(-0.5, 0.5, 0, 2.9, 0.68, 0.74, GLASS, { taper: 0.7, taperWidth: 0.55 });
  hinomaru(g, 0.45, 0.23, 4.1, 0.78, [-2.3, 0.1, 0.45]);
  propeller(g, 3.95, 1.45);
  fuselage(
    g,
    points([-0.7, 0.1, -0.78, 1], [-0.1, 0.28, -0.78, 1], [1.4, 0.28, -0.78, 1], [2, 0.06, -0.78, 1]),
    '#9ea292',
  );
}

export function zeroB(g, o = {}) {
  const u = '#3f5138';
  const l = '#a9ad9c';
  fuselage(
    g,
    points(
      [-4.6, 0.08, 0.2],
      [-3.2, 0.3, 0.14],
      [-1, 0.52, 0.03],
      [1.2, 0.6, 0],
      [2.4, 0.63, 0],
      [3.3, 0.61, 0],
      [3.9, 0.48, 0],
    ),
    u,
    { lowerFrom: -0.25, lowerColor: l, cowlColor: '#1c1f22' },
  );
  wing(g, 0.55, -0.32, 2.5, 1.2, 5.5, 0.45, u, l);
  wing(g, -3.9, 0.26, 1.3, 0.65, 2.2, 0.02, u, l);
  g.extrude(points([-4.6, -0.05], [-3.3, -0.05], [-2.9, 0.05], [-4.6, 0.05]), 0.3, 1.75, u, { taper: 0.7 });
  g.box(-0.5, 0.5, 0, 2.9, 0.68, 0.74, GLASS, { taper: 0.7, taperWidth: 0.55 });
  hinomaru(g, 0.45, 0.2, 3.8, 0.78, [-2.3, 0.1, 0.45]);
  propeller(g, 3.95, 1.45);
  if (o.load === 'tank')
    fuselage(
      g,
      points([-0.7, 0.1, -0.78, 1], [-0.1, 0.28, -0.78, 1], [1.4, 0.28, -0.78, 1], [2, 0.06, -0.78, 1]),
      '#6f7a62',
    );
  else if (o.load !== 'none')
    fuselage(
      g,
      points([-1, 0.1, -0.85, 1], [-0.4, 0.19, -0.85, 1], [0.8, 0.19, -0.85, 1], [1.3, 0.03, -0.85, 1]),
      '#4d5357',
    );
}

export function betty(g) {
  const u = '#4e6145';
  const l = '#a9ad9c';
  fuselage(
    g,
    points([-10, 0.25, 0.5], [-7, 0.8, 0.35], [-2, 1.2, 0.1], [4, 1.25, 0], [7.6, 1.05, -0.1], [9.6, 0.5, -0.2]),
    u,
    { lowerFrom: -0.25, lowerColor: l },
  );
  wing(g, 1.4, -0.2, 5, 2, 12.5, 1, u, l);
  wing(g, -8.6, 0.6, 2.5, 1.2, 4.5, 0.1, u, l);
  g.extrude(points([-10.2, -0.1], [-7, -0.1], [-6.2, 0.1], [-10.2, 0.1]), 0.8, 4.3, u, { taper: 0.66 });
  g.box(5.6, 0.95, 0, 2.6, 0.8, 1.5, GLASS, { taper: 0.7 });
  const e = new ModelBuilder();
  fuselage(e, points([-1.4, 0.3, 0], [1, 0.75, 0], [3.2, 0.8, 0], [4.2, 0.65, 0]), u, { cowlColor: '#1c1f22' });
  propeller(e, 4.3, 1.7);
  g.mirror((m) => {
    for (let i = 0; i < e.positions.length; i += 3) {
      g.positions.push(e.positions[i] + 1.6, e.positions[i + 1] + 0.1, e.positions[i + 2] + 3.6 * m);
      g.normals.push(e.normals[i], e.normals[i + 1], e.normals[i + 2]);
    }
    g.colors.push(...e.colors);
    g.surfaces.push(...e.surfaces);
  });
  hinomaru(g, 1.4, 0.7, 9.3, 1.15, [-4.4, 0.35, 1.1]);
  fuselage(g, points([-3, 0.1, -1.4, 1], [-2.4, 0.24, -1.4, 1], [2.2, 0.24, -1.4, 1], [2.8, 0.1, -1.4, 1]), '#9aa0a0');
}

export function judy(g) {
  const u = '#45563c';
  const l = '#a9ad9c';
  fuselage(
    g,
    points([-5, 0.1, 0.25], [-3.4, 0.36, 0.18], [-1, 0.58, 0.05], [1.8, 0.62, 0], [3.4, 0.6, 0], [4.6, 0.44, -0.05]),
    u,
    { lowerFrom: -0.25, lowerColor: l, cowlColor: '#3a4832' },
  );
  wing(g, 0.6, -0.35, 2.7, 1.2, 5.75, 0.5, u, l);
  wing(g, -4.1, 0.28, 1.4, 0.7, 2.1, 0.02, u, l);
  g.extrude(points([-5.1, -0.06], [-3.5, -0.06], [-3, 0.06], [-5.1, 0.06]), 0.35, 1.95, u, { taper: 0.7 });
  g.box(-0.3, 0.58, 0, 4.4, 0.7, 0.78, GLASS, { taper: 0.8, taperWidth: 0.6 });
  hinomaru(g, 0.5, 0.2, 4, 0.78, [-2.4, 0.1, 0.5]);
  propeller(g, 4.7, 1.5);
  fuselage(
    g,
    points([-1, 0.1, -0.75, 1], [-0.4, 0.17, -0.75, 1], [0.8, 0.17, -0.75, 1], [1.3, 0.03, -0.75, 1]),
    '#5f6568',
  );
}

/* 天山：九七式艦攻の後継。プロペラは4翅で、尾翼の縁が前へ傾く */
export function jill(g, o = {}) {
  const u = '#3f5138';
  const l = '#a9ad9c';
  fuselage(
    g,
    points(
      [-5.3, 0.12, 0.25],
      [-3.7, 0.4, 0.18],
      [-1.2, 0.66, 0.05],
      [1.8, 0.76, 0],
      [3.2, 0.82, 0],
      [4.4, 0.8, 0],
      [5, 0.6, 0],
    ),
    u,
    { lowerFrom: -0.25, lowerColor: l, cowlColor: '#1c1f22' },
  );
  wing(g, 1, -0.42, 2.9, 1.4, 7.45, 0.8, u, l);
  wing(g, -4.3, 0.34, 1.5, 0.85, 2.7, 0.04, u, l);
  g.extrude(points([-5, -0.07], [-3.7, -0.07], [-3.4, 0.07], [-5, 0.07]), 0.38, 2.3, u, { taper: 0.82 });
  g.box(-0.3, 0.64, 0, 5.8, 0.72, 0.86, GLASS, { taper: 0.82, taperWidth: 0.6 });
  for (let i = 0; i < 6; i++) g.box(-2.8 + i * 1.05, 0.68, 0, 0.08, 0.76, 0.9, u, { taperWidth: 0.6 });
  hinomaru(g, 0.85, 0.34, 5.1, 0.84, [-2.7, 0.12, 0.58]);
  g.mirror((m) => propellerBlade(g, 5.05, 1.7, m * 0.78));
  g.mirror((m) => propellerBlade(g, 5.05, 1.7, m * 2.36));
  g.cylinder(4.95, -0.12, 0, 0.24, 0.24, '#7a3b2b', { sides: 7 });
  if (o.load !== 'torp') return;
  fuselage(g, points([-2.5, 0.06, -1.1, 1], [-2, 0.23, -1.1, 1], [2, 0.24, -1.1, 1], [2.6, 0.14, -1.1, 1]), '#9aa0a0');
  g.box(-2.3, -1.4, 0, 0.8, 0.6, 0.08, '#8a6b42');
  g.box(-2.3, -1.14, 0, 0.8, 0.08, 1, '#8a6b42');
}

const propellerBlade = (g, x, radius, angle) =>
  g.tube([x, 0, 0], [x, Math.sin(angle) * radius, Math.cos(angle) * radius], 0.1, '#7a3b2b', 3, 0.05);
