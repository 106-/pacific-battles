/* マリアナ沖海戦の日本空母：大鳳と飛鷹。どちらも煙突を外へ傾けて艦橋と一体にしている */
import { addDisc } from './aircraft-parts.js';
import { GLASS, LIGHT_GREY, NEAR_BLACK, STEEL } from './colors.js';
import { ModelBuilder, WOOD, points } from './geometry.js';
import { flags, hull } from './ship-parts.js';

const PAINT = '#59646a';
const DARK_PAINT = '#4b555b';
const FUNNEL_TILT = 26 * (Math.PI / 180);

/** 煙突一体の大型艦橋。x=中心, z=艦の中心線からの距離（右舷）, deck=飛行甲板の高さ, size=倍率 */
function islandWithFunnel(g, x, z, deck, size) {
  const at = (forward) => x + forward * size;
  const block = (forward, y, length, height, width, isBridge = false) => {
    g.box(at(forward), deck + y * size, z, length * size, height * size, width * size, PAINT, { topColor: DARK_PAINT });
    if (!isBridge) return;
    const top = deck + (y + height) * size;
    g.box(at(forward), top - 1.35 * size, z, (length + 0.15) * size, 0.75 * size, (width + 0.15) * size, GLASS);
    g.box(at(forward), top, z, (length + 1) * size, 0.16, (width + 1) * size, DARK_PAINT, { hasBottom: true });
  };
  block(0, 0, 44, 3.2, 5.6);
  block(3, 3.2, 32, 2.8, 5.4);
  block(11, 6, 15, 2.7, 5.6, true);
  block(11.5, 8.7, 12.5, 2.6, 5.2, true);
  block(12, 11.3, 9, 2.3, 4.6, true);
  g.cylinder(at(12), deck + 13.6 * size, z, 1.6 * size, 1.5 * size, PAINT, { sides: 10 });
  g.box(at(12), deck + 15.1 * size, z, 1 * size, 0.9 * size, 5 * size, LIGHT_GREY);

  // 外へ傾いた煙突
  const height = 17 * size;
  const foot = [at(-6), deck + 2.4 * size, z + 0.4];
  const mouth = [at(-7.4), foot[1] + height * Math.cos(FUNNEL_TILT), foot[2] + height * Math.sin(FUNNEL_TILT)];
  for (const shift of [-2.1, 0, 2.1]) {
    const move = ([px, py, pz]) => [px + shift * size, py, pz];
    g.tube(move(foot), move(mouth), 2.5 * size, PAINT, 12, 2.3 * size);
    const lip = move(mouth);
    g.tube(lip, [lip[0], lip[1] + 0.5, lip[2] + 0.25], 2.35 * size, NEAR_BLACK, 12, 2.1 * size);
  }

  // マストと電探
  const mast = [at(4), deck + 6 * size, z];
  g.tube(mast, [mast[0] - 1, deck + 27 * size, z], 0.34, LIGHT_GREY, 6, 0.12);
  g.mirror((m) => g.tube([mast[0] - 4, mast[1], z + m * 2], [mast[0] - 0.6, deck + 19 * size, z], 0.2, LIGHT_GREY, 5));
  g.tube([mast[0] - 0.8, deck + 21 * size, z - 4], [mast[0] - 0.8, deck + 21 * size, z + 4], 0.12, LIGHT_GREY, 4);
  g.box(mast[0] + 0.4, deck + 16 * size, z, 0.3, 3.4 * size, 5 * size, STEEL);
  for (const forward of [-19, 19]) {
    g.cylinder(at(forward), deck + 3.2 * size, z, 1.8 * size, 0.9, DARK_PAINT, { sides: 9 });
    for (const side of [-0.4, 0.4])
      g.tube(
        [at(forward) + side, deck + 3.2 * size + 1, z],
        [at(forward) + side, deck + 3.2 * size + 2.8, z + 2.6],
        0.1,
        STEEL,
        4,
      );
  }
}

/** 舷側に張り出した連装高角砲 */
function sideGun(g, x, edge, m, deck, barrel) {
  const z = m * (edge + 1.9);
  g.cylinder(x, deck - 3.4, z, 2.7, 1.3, PAINT, { sides: 10 });
  g.tube([x, deck - 3, z - m * 1.6], [x, deck - 8.6, z - m * 6], 0.42, PAINT, 4);
  g.box(x, deck - 2.1, z, 3, 1.8, 3, PAINT, { taper: 0.86 });
  for (const side of [-0.6, 0.6])
    g.tube([x + side, deck - 1.2, z], [x + side + 1, deck + 0.9, z + m * barrel], 0.14, STEEL, 5);
}

/** 甲板の縁の機銃座 */
function deckEdgeTubs(g, positions, edge, deck) {
  g.mirror((m) => {
    for (const x of positions) {
      const z = m * (edge + 1);
      g.cylinder(x, deck - 1.5, z, 1.7, 1, DARK_PAINT, { sides: 9 });
      for (const side of [-0.5, 0, 0.5])
        g.tube([x + side, deck - 0.3, z], [x + side, deck + 0.9, z + m * 1.8], 0.08, STEEL, 4);
    }
  });
}

/* 大鳳：装甲を張った飛行甲板と、飛行甲板まで外板が続く艦首（ハリケーン・バウ） */
const TAIHO = { length: 253, beam: 27.4, deckHeight: 13.6, deckWidth: 30, portShift: -2 };

/**
 * isExploded: 爆発のあと。前後の昇降機の間の甲板が山のように盛り上がり、割れ目から中が見える
 */
export function taiho({ isExploded = false } = {}) {
  const g = new ModelBuilder();
  const { length, beam, deckHeight, deckWidth, portShift } = TAIHO;
  const h = hull(g, {
    length,
    beam,
    draft: 9.6,
    freeboard: 7.6,
    bowFreeboard: 9.6,
    sternFreeboard: 7,
    bowTaper: 0.42,
    bowFullness: 1.9,
    sternTaper: 0.26,
    sternWidth: 0.26,
    rake: 7,
    color: PAINT,
    deckColor: '#4f5658',
    portholes: [2.2, 4.4],
    noRails: true,
  });
  const stern = -128;
  const bow = 129;
  const underside = deckHeight - 1.1;
  /** 飛行甲板の幅の半分。艦首側は丸くすぼまる */
  const halfWidth = (x) => {
    if (x > 78) {
      const roundedCorner = Math.sqrt(1 - 0.72 * Math.max(0, (x - 113) / (bow - 113)) ** 2);
      return deckWidth * (0.5 - 0.14 * ((x - 78) / (bow - 78)) ** 1.6) * roundedCorner;
    }
    if (x < -104) return deckWidth * (0.5 - 0.09 * ((-104 - x) / 24) ** 1.6);
    return deckWidth * 0.5;
  };

  // 盛り上がった甲板。0 なら平ら
  const bulge = (x, z) => {
    if (!isExploded) return 0;
    const across = 1 - 0.55 * Math.min(1, Math.abs(z) / 15) ** 2;
    const main = 6.2 * Math.exp(-(((x - 12) / 24) ** 2));
    const aft = 3.4 * Math.exp(-(((x + 34) / 15) ** 2));
    return (main + aft) * across + (main > 0.8 ? Math.sin(x * 0.7 + z * 0.9) * 0.35 : 0);
  };

  // 飛行甲板。盛り上げられるように細かい格子で張る
  const COLUMNS = 104;
  const ROWS = 12;
  const deckPoint = (i, j) => {
    const x = stern + ((bow - stern) * i) / COLUMNS;
    const z = halfWidth(x) * ((j / ROWS) * 2 - 1) + portShift;
    return [x, deckHeight + bulge(x, z), z];
  };
  const isTorn = (i, j) => isExploded && Math.abs(i - 57) < 13 && (i * 7 + j * 13 + ((i * j) % 5)) % 11 < 3;
  for (let i = 0; i < COLUMNS; i++)
    for (let j = 0; j < ROWS; j++) {
      const corners = [deckPoint(i, j), deckPoint(i, j + 1), deckPoint(i + 1, j + 1), deckPoint(i + 1, j)];
      const isScorched = isExploded && Math.abs(i - 55) < 17 + ((i + j) % 4);
      const color = isTorn(i, j) ? '#120e0c' : isScorched ? ['#35312d', '#2a2623'][(i + j) % 2] : '#5c6468';
      g.quad(...corners, color);
      if (isTorn(i, j) && (i + j) % 2) {
        // めくれた甲板の板
        const [a, b] = corners;
        const rise = 0.9 + ((i * 5 + j * 3) % 4) * 0.45;
        const top = [a[0] + 2.2, a[1] + rise, a[2]];
        const topB = [b[0] + 2.2, b[1] + rise * 0.7, b[2]];
        g.quad(a, b, topB, top, '#3f3a35');
        g.quad(b, a, top, topB, '#24201d');
      }
    }
  for (let i = 0; i < COLUMNS; i++) {
    for (const j of [0, ROWS]) {
      const a = deckPoint(i, j);
      const b = deckPoint(i + 1, j);
      const lower = ([x, , z]) => [x, underside, z];
      if (j) g.quad(lower(a), lower(b), b, a, PAINT);
      else g.quad(lower(b), lower(a), a, b, PAINT);
    }
    const [a, b] = [deckPoint(i, 0), deckPoint(i + 1, 0)];
    const [c, d] = [deckPoint(i, ROWS), deckPoint(i + 1, ROWS)];
    const lower = ([x, , z]) => [x, underside, z];
    g.quad(lower(a), lower(b), lower(d), lower(c), '#3f474b');
  }
  for (const [x, facing] of [
    [stern, -1],
    [bow, 1],
  ]) {
    const w = halfWidth(x);
    const [z0, z1] = [portShift - w, portShift + w];
    const face = [
      [x, underside, z0],
      [x, underside, z1],
      [x, deckHeight, z1],
      [x, deckHeight, z0],
    ];
    g.quad(...(facing > 0 ? face.reverse() : face), PAINT);
  }

  // 格納庫の側壁。艦首では外板が飛行甲板の前端まで続く
  const wall = (m) => {
    const STEPS = 60;
    const lowerAt = (x) => {
      const rake = 7 * Math.min(1, Math.max(0, (x / length + 0.5 - 0.86) / 0.14));
      return [x + rake, h.deckHeight(x), m * h.halfBeam(x) * 0.985];
    };
    const upperAt = (x) => {
      const nearBow = Math.max(0, (x - 40) / (length / 2 - 40));
      const edge = halfWidth(x) - 0.6;
      const hangar = beam * 0.46;
      const reach = hangar + (edge - hangar) * Math.min(1, nearBow * 1.5);
      return [Math.min(x + 5 * nearBow ** 2, bow - 0.4), underside, m * reach + portShift * Math.min(1, nearBow * 1.5)];
    };
    for (let i = 0; i < STEPS; i++) {
      const [x0, x1] = [i, i + 1].map((k) => -112 + ((length / 2 + 112) * k) / STEPS);
      const quad = [lowerAt(x0), lowerAt(x1), upperAt(x1), upperAt(x0)];
      g.quad(...(m > 0 ? quad : quad.reverse()), PAINT);
    }
    return [lowerAt(length / 2), upperAt(length / 2)];
  };
  const [tip, starboardEdge] = wall(1);
  const [, portEdge] = wall(-1);
  g.quad([tip[0], tip[1], 0.2], [tip[0], tip[1], -0.2], portEdge, starboardEdge, PAINT);
  g.box(-112, h.deckHeight(-112), 0, 0.5, underside - h.deckHeight(-112), beam * 0.86, '#2b3135');

  // 甲板の標識
  const y = deckHeight + 0.02;
  const stripe = (x, z, l, w, color) => {
    if (isExploded && Math.abs(x - 2) < 62) return;
    g.box(x, y, z, l, 0.05, w, color || '#d9d6c9');
  };
  for (let i = 0; i < 23; i++) stripe(stern + 10 + i * 10.6, portShift, 6, 0.5);
  g.mirror((m) => {
    for (let i = 0; i < 9; i++) stripe(bow - 62 - i * 10.6, portShift + m * 9, 5.6, 0.34);
  });
  addDisc(g, bow - 23, y + 0.06, portShift, 6.6, '#e6e1d2', 28);
  addDisc(g, bow - 23, y + 0.09, portShift, 5.5, '#b8352c', 28);
  for (let i = 0; i < 5; i++) stripe(stern + 4 + i * 2.4, portShift - 5.4, 1.2, 6, i % 2 ? '#b8352c' : '#e0dccd');
  for (const x of [72, -72]) {
    g.box(x, y - 0.01, portShift, 14, 0.04, 13.6, '#4d5559');
    for (const z of [-6.8, 6.8]) stripe(x, portShift + z, 14, 0.2);
  }
  for (let i = 0; i < 8; i++) if (!isExploded || i < 2) g.box(stern + 18 + i * 9, y, portShift, 0.12, 0.08, 26, STEEL);

  islandWithFunnel(g, 14, deckWidth * 0.5 - 0.6, deckHeight, 1);
  for (const x of [64, -46, -92]) g.mirror((m) => sideGun(g, x, halfWidth(x) + m * portShift, m, deckHeight, 4.6));
  deckEdgeTubs(g, [88, 50, -14, -64, -108], deckWidth * 0.5 - 1, deckHeight);
  flags(g, -length * 0.492, h.deckHeight(-length * 0.492), 'jp');
  return g.build();
}

/* 飛鷹・隼鷹：客船の船体に載せた広い飛行甲板 */
export function hiyo() {
  const g = new ModelBuilder();
  const length = 216;
  const beam = 26.7;
  const deckHeight = 17.6;
  const deckWidth = 27.3;
  const h = hull(g, {
    length,
    beam,
    draft: 8.2,
    freeboard: 10.4,
    bowFreeboard: 12.6,
    sternFreeboard: 10.6,
    bowTaper: 0.38,
    bowFullness: 1.9,
    sternTaper: 0.24,
    sternWidth: 0.3,
    rake: 5,
    color: PAINT,
    deckColor: '#4f5658',
    portholes: [2.2, 4.6, 7],
  });
  const stern = -106;
  const bow = 104;
  const middle = h.deckHeight(0);
  g.box(-6, middle, 0, 164, deckHeight - middle - 0.7, beam * 0.84, PAINT);
  for (let i = 0; i < 20; i++)
    g.mirror((m) =>
      g.box(-84 + i * 8.2, middle, m * (beam * 0.42 + 0.3), 0.6, deckHeight - middle - 0.9, 0.6, DARK_PAINT),
    );
  const outline = points(
    [bow, -deckWidth * 0.33],
    [bow, deckWidth * 0.33],
    [bow - 34, deckWidth * 0.5],
    [stern + 16, deckWidth * 0.5],
    [stern, deckWidth * 0.4],
    [stern, -deckWidth * 0.4],
    [stern + 16, -deckWidth * 0.5],
    [bow - 34, -deckWidth * 0.5],
  );
  g.extrude(outline, deckHeight - 0.8, deckHeight, PAINT, {
    surface: WOOD,
    topColor: '#a08a63',
    bottomColor: '#4a5256',
  });
  const stripe = (x, z, l, w, color = '#e8e2d0') => g.box(x, deckHeight, z, l, 0.05, w, color);
  for (let i = 0; i < 19; i++) stripe(stern + 9 + i * 10.8, 0, 6.2, 0.5);
  g.mirror((m) => {
    for (let i = 0; i < 9; i++) stripe(bow - 58 - i * 10.8, m * 8.2, 5.8, 0.34);
  });
  addDisc(g, bow - 20, deckHeight + 0.09, 0, 6, '#ece6d6', 24);
  addDisc(g, bow - 20, deckHeight + 0.12, 0, 5, '#b8352c', 24);
  for (let i = 0; i < 5; i++) stripe(stern + 4 + i * 2.3, -5, 1.15, 5.6, i % 2 ? '#b8352c' : '#e8e2d0');
  for (const x of [48, -48]) {
    g.box(x, deckHeight, 0, 14, 0.04, 14, '#7f6a4a');
    for (const z of [-7, 7]) stripe(x, z, 14, 0.18);
  }
  for (let i = 0; i < 9; i++) g.box(stern + 14 + i * 8, deckHeight + 0.05, 0, 0.12, 0.08, deckWidth * 0.86, STEEL);
  g.mirror((m) => {
    for (let i = 0; i < 4; i++) {
      g.tube([bow - 4 - i * 7, h.deckHeight(92), m * 4.4], [bow - 3 - i * 7, deckHeight - 0.8, m * 7], 0.42, PAINT, 5);
      g.tube(
        [stern + 3 + i * 5, h.deckHeight(-96), m * 4],
        [stern + 2 + i * 5, deckHeight - 0.8, m * 8],
        0.4,
        PAINT,
        5,
      );
    }
  });
  islandWithFunnel(g, 12, deckWidth * 0.5 - 0.4, deckHeight, 0.92);
  for (const x of [62, -22, -66]) g.mirror((m) => sideGun(g, x, deckWidth * 0.5, m, deckHeight, 4.4));
  deckEdgeTubs(g, [76, 38, -40, -84], deckWidth * 0.5 - 0.4, deckHeight);
  flags(g, -length * 0.492, h.deckHeight(-length * 0.492), 'jp');
  return g.build();
}
