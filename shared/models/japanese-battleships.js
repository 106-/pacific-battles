/* 日本の戦艦 */
import { mix } from '../math.js';
import { DARK_JAPANESE_GREY, GLASS, JAPANESE_GREY, LIGHT_GREY, STEEL, TEAK } from './colors.js';
import { ModelBuilder, points } from './geometry.js';
import { catapult, crane, flags, funnel, house, hull, roundedOutline, turret } from './ship-parts.js';

/* 日本戦艦：砲塔・煙突・檣楼を艦型ごとに指定 */
function japaneseBattleship(o) {
  const g = new ModelBuilder();
  const { length: L, beam: B } = o;
  const h = hull(g, {
    length: L,
    beam: B,
    draft: o.draft || 9.6,
    freeboard: o.freeboard || 7.4,
    bowFreeboard: o.bowFreeboard || 11.4,
    sternFreeboard: o.sternFreeboard || 6.6,
    steps: o.steps,
    bowTaper: o.bowTaper || 0.42,
    bowFullness: o.bowFullness || 2.1,
    sternTaper: o.sternTaper || 0.28,
    sternWidth: o.sternWidth ?? 0.14,
    rake: o.rake || 7,
    color: JAPANESE_GREY,
    sections: 42,
    portholes: o.isYamato ? [] : [3.4, 5.8],
    noPortholes: o.isYamato,
    deckColor: TEAK,
  });
  const dk = h.deckHeight;
  const y = dk(0);
  const tw = o.turretWidth || 10;
  const tl = o.turretLength || 12.6;
  for (const [x, u, d] of o.turrets) {
    const bb = u * (o.barbetteHeight || 5) + 1.5;
    turret(g, x, dk(x) + bb, d, o.barrels || 2, {
      length: tl,
      width: tw,
      height: o.turretHeight || 3.5,
      barrelLength: o.barrelLength || 14.6,
      barrelRadius: o.barrelRadius || 0.5,
      barbette: bb,
      color: JAPANESE_GREY,
      topColor: DARK_JAPANESE_GREY,
      barrelSpacing: o.barrelSpacing || tw * 0.27,
    });
  }
  const [s0, s1] = o.superstructure;
  house(g, s0, s1, B * 0.46, y, 3, { color: JAPANESE_GREY });
  house(g, s0 + 7, s1 - 4, B * 0.36, y + 3, 2.8, { color: JAPANESE_GREY });
  if (!o.isYamato)
    g.mirror((m) => {
      for (let i = 0; i < 7; i++) {
        const x = mix(s0 + 2, s1 + 10, i / 6);
        g.cylinder(x, y - 2.6, h.halfBeam(x) * 0.93 * m, 2, 2.4, JAPANESE_GREY, { sides: 9 });
        g.tube(
          [x + 0.4, y - 1.4, h.halfBeam(x) * 0.95 * m],
          [x + 3.6, y - 1.3, (h.halfBeam(x) * 0.95 + 4) * m],
          0.17,
          STEEL,
          5,
        );
      }
    });
  // 高角砲・機銃
  g.mirror((m) => {
    for (let i = 0; i < (o.antiAirMounts || 4); i++) {
      const x = mix(s0 + 5, s1 - 8, i / ((o.antiAirMounts || 4) - 1));
      const z = m * (o.isYamato ? B * 0.3 : B * 0.25);
      g.cylinder(x, y + 3, z, 2.2, 1.6, JAPANESE_GREY, { sides: 10 });
      g.box(x, y + 4.6, z, 3.4, 1.7, 3.2, JAPANESE_GREY, { taper: 0.85 });
      for (const q of [-0.55, 0.55])
        g.tube([x + q, y + 5.4, z + m * 1], [x + q + 0.6, y + 7.8, z + m * 4.6], 0.16, STEEL, 5);
      if (o.isYamato) {
        g.cylinder(x + 3.6, y + 3, m * B * 0.4, 1.5, 1, JAPANESE_GREY, { sides: 9 });
        g.box(x + 3.6, y + 4, m * B * 0.4, 2, 1.2, 2, JAPANESE_GREY);
      }
    }
    for (let i = 0; i < 12; i++) {
      const x = mix(-L * 0.36, L * 0.36, i / 11);
      const z = h.halfBeam(x) * 0.82 * m;
      g.cylinder(x, dk(x), z, 0.9, 0.9, STEEL, { sides: 7 });
      g.tube([x, dk(x) + 1, z], [x + 0.3, dk(x) + 2.2, z + m * 1.6], 0.12, STEEL, 4);
    }
  });
  // 檣楼（パゴダ・マスト）
  const bx = o.bridge;
  let q = y + 2;
  if (o.isYamato) {
    g.cylinder(bx, y, 0, 5.6, 26, JAPANESE_GREY, { sides: 16, stretch: 1.15, topRadius: 4.4 });
    for (const [hh, w, l] of points([6, 15, 16], [11, 13, 13], [15.5, 11, 11.5], [20, 10, 10.5], [24, 9.4, 9.6])) {
      g.extrude(roundedOutline(bx + 0.6, l, w), y + hh, y + hh + 1.9, JAPANESE_GREY, {
        topColor: DARK_JAPANESE_GREY,
        bottomColor: DARK_JAPANESE_GREY,
      });
      g.extrude(roundedOutline(bx + 0.7, l + 0.12, w + 0.1), y + hh + 0.9, y + hh + 1.5, GLASS);
    }
    g.cylinder(bx, y + 27, 0, 3.2, 2.2, JAPANESE_GREY, { sides: 12 });
    g.tube([bx, y + 29.8, -7.6], [bx, y + 29.8, 7.6], 0.9, DARK_JAPANESE_GREY, 8);
    g.box(bx, y + 30.6, 0, 2.4, 2.4, 3, JAPANESE_GREY);
    g.tube([bx - 3, y + 29, 0], [bx - 4, y + 38, 0], 0.18, LIGHT_GREY, 4);
  } else {
    const lv = o.bridgeLevels || 8;
    for (let i = 0; i < lv; i++) {
      const f = i / lv;
      const w = mix(13, 6.4, f) + (i % 3 === 1 ? 1.6 : 0);
      const l = mix(15, 7, f) + (i % 2 ? 1.4 : 0);
      const x = bx + (((i * 7) % 3) - 1) * 0.8;
      g.extrude(roundedOutline(x, l, w), q, q + 3.1, JAPANESE_GREY, {
        topColor: DARK_JAPANESE_GREY,
        bottomColor: DARK_JAPANESE_GREY,
      });
      g.extrude(roundedOutline(x + 0.06, l + 0.12, w + 0.1), q + 1.4, q + 2.3, GLASS);
      g.extrude(roundedOutline(x, l + 1.6, w + 1.8), q + 3.1, q + 3.3, DARK_JAPANESE_GREY, {
        bottomColor: DARK_JAPANESE_GREY,
      });
      q += 3.5;
    }
    g.mirror((m) => g.tube([bx - 9, y + 2, m * 4.4], [bx - 2, q - 4, m * 2], 0.75, JAPANESE_GREY, 7, 0.5));
    g.cylinder(bx, q, 0, 2.6, 2, JAPANESE_GREY, { sides: 12 });
    g.tube([bx, q + 2.6, -5], [bx, q + 2.6, 5], 0.62, DARK_JAPANESE_GREY, 8);
    g.tube([bx - 2, q, 0], [bx - 2.6, q + 11, 0], 0.17, LIGHT_GREY, 4);
  }
  for (const [x, r, hh, s] of o.funnels)
    funnel(g, x, y + 3, r, hh, {
      stretch: 1.5,
      rake: s ?? -1.6,
      color: JAPANESE_GREY,
      hasSearchlights: !o.isYamato && o.funnels.length < 2,
    });
  const mx = o.mainmast;
  g.tube([mx, y + 4, 0], [mx - (o.isYamato ? 9 : 2), y + (o.isYamato ? 30 : 28), 0], 0.85, JAPANESE_GREY, 8, 0.35);
  g.mirror((m) =>
    g.tube(
      [mx + (o.isYamato ? 3 : 5), y + 4, m * 3.4],
      [mx - (o.isYamato ? 6.5 : 1.4), y + (o.isYamato ? 23 : 20), m * 0.4],
      0.5,
      JAPANESE_GREY,
      6,
    ),
  );
  house(g, mx - 6, mx + 3, 8, y + 5.6, 3, { color: JAPANESE_GREY });
  g.line([bx - 3, y + (o.isYamato ? 37 : 35), 0], [mx - (o.isYamato ? 9 : 2), y + 28, 0]);
  g.line([mx - (o.isYamato ? 9 : 2), y + 28, 0], [-L * 0.47, dk(-L * 0.47) + 3, 0]);
  g.line([bx, y + 33, 0], [L * 0.46, dk(L * 0.46) + 1.5, 0]);
  if (o.isYamato) {
    for (const [x, d] of points([33, 1], [-34, -1]))
      turret(g, x, y + (d > 0 ? 9.4 : 8), d, 3, {
        length: 8.4,
        width: 8,
        height: 2.8,
        barrelLength: 9,
        barrelRadius: 0.22,
        barbette: d > 0 ? 4 : 3,
        color: JAPANESE_GREY,
        isSmall: true,
      });
    g.mirror((m) => {
      catapult(g, -L * 0.44, dk(-L * 0.44), m * 9.5, Math.PI + m * 0.12, m > 0);
    });
    crane(g, -L * 0.49, dk(-L * 0.49), 0, 9, 1.2, 9);
    g.box(-L * 0.4, dk(-L * 0.4) + 0.04, 0, 34, 0.05, 18, '#6d6a62');
  } else if (!o.hasFlightDeck)
    g.mirror((m) => {
      if (m > 0) catapult(g, -L * 0.42, dk(-L * 0.42), 6, Math.PI - 0.3, 1);
    });
  if (o.hasFlightDeck) {
    const f0 = -L * 0.5 + 1;
    const f1 = o.hasFlightDeck;
    g.extrude(
      points([f1, -B * 0.36], [f1, B * 0.36], [f0 + 14, B * 0.42], [f0, B * 0.3], [f0, -B * 0.3], [f0 + 14, -B * 0.42]),
      dk(f1 - 10) + 6.4,
      dk(f1 - 10) + 7.2,
      JAPANESE_GREY,
      { topColor: '#5b5f5c', bottomColor: DARK_JAPANESE_GREY },
    );
    g.box((f0 + f1) / 2, dk(f1 - 10) - 2, 0, f1 - f0 - 14, 8.4, B * 0.6, JAPANESE_GREY);
    g.mirror((m) => {
      for (let i = 0; i < 4; i++) g.box(f0 + 8 + i * 12, dk(f1 - 10) + 7.2, m * B * 0.3, 1.8, 1.1, 1.8, STEEL);
      catapult(g, f1 + 9, y + 2, m * B * 0.4, 0.06 * m, 0);
    });
    g.box(f0 + 24, dk(f1 - 10) + 7.22, 0, 13, 0.05, 10, '#4c504e');
  }
  if (o.addExtras) o.addExtras(g, dk, h);
  flags(g, -L * 0.485, dk(-L * 0.485) + (o.hasFlightDeck ? 7 : 0), 'jp');
  return g.build();
}

export const yamato = () =>
  japaneseBattleship({
    isYamato: true,
    length: 263,
    beam: 38.9,
    draft: 10.4,
    freeboard: 7.6,
    bowFreeboard: 13.6,
    sternFreeboard: 7,
    bowTaper: 0.4,
    bowFullness: 1.9,
    rake: 12,
    sternTaper: 0.24,
    sternWidth: 0.3,
    turrets: points([72, 0, 1], [48, 1, 1], [-60, 0, -1]),
    barrels: 3,
    turretWidth: 15.4,
    turretLength: 17,
    turretHeight: 4.4,
    barrelLength: 20,
    barrelRadius: 0.78,
    barbetteHeight: 4.2,
    barrelSpacing: 3.6,
    superstructure: [-46, 38],
    bridge: 20,
    funnels: [[-3, 3.7, 19, -6]],
    mainmast: -19,
    antiAirMounts: 6,
  });

export const nagato = () =>
  japaneseBattleship({
    length: 224.9,
    beam: 34.6,
    turrets: points([66, 0, 1], [52, 1, 1], [-46, 1, -1], [-62, 0, -1]),
    barrelRadius: 0.6,
    barrelLength: 16.4,
    turretWidth: 11,
    superstructure: [-34, 40],
    bridge: 32,
    bridgeLevels: 9,
    funnels: [[4, 3.4, 17]],
    mainmast: -20,
  });

export const kongo = () =>
  japaneseBattleship({
    length: 222,
    beam: 31,
    freeboard: 7.8,
    bowFreeboard: 11.6,
    bowTaper: 0.46,
    bowFullness: 1.9,
    turrets: points([64, 0, 1], [50, 1, 1], [-30, 0, -1], [-64, 0, -1]),
    superstructure: [-22, 40],
    bridge: 30,
    bridgeLevels: 9,
    funnels: points([13, 3, 16], [-6, 2.8, 15]),
    mainmast: -17,
  });

export const fuso = () =>
  japaneseBattleship({
    length: 212.8,
    beam: 33.1,
    turrets: points([66, 0, 1], [53, 1, 1], [8, 1.1, -1], [-24, 1.1, -1], [-50, 1, -1], [-64, 0, -1]),
    superstructure: [-18, 42],
    bridge: 33,
    bridgeLevels: 11,
    funnels: [[-8, 3, 17]],
    mainmast: -36,
    antiAirMounts: 3,
  });

export const ise = () =>
  japaneseBattleship({
    length: 219.6,
    beam: 33.8,
    turrets: points([68, 0, 1], [54, 1, 1], [-8, 1.1, -1], [-22, 0, -1]),
    superstructure: [-32, 44],
    bridge: 35,
    bridgeLevels: 9,
    funnels: [[10, 3.2, 17]],
    mainmast: -34,
    hasFlightDeck: -38,
  });
