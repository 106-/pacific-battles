/* 港湾施設：岸壁、乾ドック、戦艦の係留杭、工廠のクレーン */
import { mix } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { FORD_ISLAND_ANGLE, fromFordIsland } from '../geography.js';
import { piers, quayLine } from '../placements.js';
import { dockFrames, shoreDistance } from './land.js';

const CONCRETE = '#a39f92';
const DARK_CONCRETE = '#8a877c';
const SIDES = [-1, 1];

export function addHarborWorks(stage, material) {
  const builder = new ModelBuilder();
  for (let i = 0; i < quayLine.length - 1; i++) addQuayWall(builder, quayLine[i], quayLine[i + 1]);
  for (const corners of piers) corners.forEach((corner, i) => addQuayWall(builder, corner, corners[(i + 1) % 4]));
  for (const frame of dockFrames) addDryDock(builder, frame);
  addMooringQuays(builder);
  addHammerheadCrane(builder);
  const mesh = new THREE.Mesh(builder.build().solid, material);
  mesh.castShadow = mesh.receiveShadow = true;
  stage.add(mesh);
}

/** 表裏どちらからも見える面 */
function addTwoSided(builder, a, b, c, d, color) {
  builder.quad(a, b, c, d, color);
  builder.quad(d, c, b, a, color);
}

/** from〜to の岸壁。12mずつに区切り、水に面したところだけに置く */
function addQuayWall(builder, from, to) {
  const TOP = 3.6;
  const BOTTOM = -5;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const sections = Math.max(1, Math.round(length / 12));
  const normal = [(to[1] - from[1]) / length, -(to[0] - from[0]) / length];
  const pointAt = (t) => [mix(from[0], to[0], t), mix(from[1], to[1], t)];
  for (let i = 0; i < sections; i++) {
    const start = pointAt(i / sections);
    const end = pointAt((i + 1) / sections);
    const shoreOn = (side) =>
      shoreDistance((start[0] + end[0]) / 2 + normal[0] * side, (start[1] + end[1]) / 2 + normal[1] * side);
    const front = shoreOn(7);
    if (front * shoreOn(-7) > 0) continue;
    const seaward = front < 0 ? 1 : -1;
    /** 岸壁の線から海側へ distance ずらした点 */
    const at = ([x, y], distance, height) => [
      x + normal[0] * seaward * distance,
      height,
      -(y + normal[1] * seaward * distance),
    ];
    addTwoSided(builder, at(start, 1, BOTTOM), at(end, 1, BOTTOM), at(end, 1, TOP), at(start, 1, TOP), DARK_CONCRETE);
    addTwoSided(builder, at(start, 1, TOP), at(end, 1, TOP), at(end, -3, TOP), at(start, -3, TOP), CONCRETE);
    if (i % 2) builder.box(...at(start, -0.6, TOP), 0.8, 0.8, 0.8, '#2c2f31'); // 係船柱
  }
}

function addDryDock(builder, { center, direction, halfLength, halfWidth }) {
  const FLOOR = -12.5;
  const [dx, dy] = direction;
  const at = (along, across, height) => [
    center[0] + dx * along - dy * across,
    height,
    -(center[1] + dy * along + dx * across),
  ];
  /** 長さ方向に走る帯。[横の位置, 高さ] を2つ渡す */
  const addStrip = ([y0, h0], [y1, h1], color, start = -halfLength, end = halfLength) =>
    addTwoSided(builder, at(start, y0, h0), at(end, y0, h0), at(end, y1, h1), at(start, y1, h1), color);

  addStrip([-halfWidth + 7, FLOOR], [halfWidth - 7, FLOOR], '#8f8b7e');
  /** 階段状の側壁 [壁からの距離, 高さ] */
  const steps = [
    [0, 3.2],
    [0, 0],
    [2.4, 0],
    [2.4, -4],
    [4.8, -4],
    [4.8, -8],
    [7, -8],
    [7, FLOOR],
  ];
  for (const side of SIDES)
    for (let i = 0; i < steps.length - 1; i++) {
      const [from, to] = [steps[i], steps[i + 1]].map(([inset, height]) => [side * (halfWidth - inset), height]);
      addStrip(from, to, i % 2 ? '#a5a193' : '#8a867a');
    }
  addTwoSided(
    builder,
    at(halfLength, -halfWidth, 3.2),
    at(halfLength, halfWidth, 3.2),
    at(halfLength, halfWidth, FLOOR),
    at(halfLength, -halfWidth, FLOOR),
    DARK_CONCRETE,
  );
  // 入口の扉船
  builder.box(...at(-halfLength + 3, 0, -13), 6, 17, halfWidth * 2, '#6d5a4c', { rotation: Math.atan2(dy, dx) });
  // 底の盤木
  for (let i = -2; i <= 2; i++)
    addStrip([i * 3 - 1, FLOOR + 0.1], [i * 3 + 1, FLOOR + 0.1], '#7a7568', -halfLength + 8, halfLength - 6);
}

/** 戦艦をつなぐコンクリートの係留杭と、陸へ渡る歩廊 */
function addMooringQuays(builder) {
  const rotation = FORD_ISLAND_ANGLE;
  for (const [along, across] of [
    [-100, -576],
    [140, -578],
    [381, -574],
    [612, -574],
    [842, -574],
    [1090, -566],
    [-60, 541],
    [172, 541],
    [400, 543],
    [610, 543],
  ])
    for (const offset of [-38, 38]) {
      const [x, y] = fromFordIsland(along + offset, across);
      builder.box(x, -3, -y, 14, 8.2, 9, '#e4e0d2', { rotation });
      builder.box(x, 5.2, -y, 1, 1.2, 1, '#33383a', { rotation });
      const [shoreX, shoreY] = fromFordIsland(along + offset, across + (across < 0 ? 30 : -30));
      builder.box((shoreX + x) / 2, 2.6, -(shoreY + y) / 2, 1.6, 0.5, 46, '#a08d6e', { rotation });
    }
}

/** 工廠のハンマーヘッド・クレーン */
function addHammerheadCrane(builder) {
  const STEEL = '#4c545a';
  const [x, z] = [492, 1084];
  addCraneTower(builder, x, z, STEEL);
  builder.box(x, 50, z, 9, 3, 9, STEEL);

  // 腕。along=回転の中心から先へ、across=横
  const ARM_ANGLE = 0.5;
  const cos = Math.cos(ARM_ANGLE);
  const sin = Math.sin(ARM_ANGLE);
  const onArm = (along, height, across = 0) => [x + along * cos - across * sin, height, z - along * sin - across * cos];
  for (const across of [-2.6, 2.6]) {
    builder.tube(onArm(-34, 54, across), onArm(58, 54, across), 0.45, STEEL, 4);
    builder.tube(onArm(-34, 59, across), onArm(58, 57.5, across), 0.45, STEEL, 4);
  }
  for (let i = 0; i < 23; i++)
    for (const across of [-2.6, 2.6])
      builder.tube(onArm(-34 + i * 4, 54, across), onArm(-30 + i * 4, 58.6, across), 0.2, STEEL, 3);
  builder.box(...onArm(-29, 55), 9, 6, 7, '#6a5f52', { rotation: ARM_ANGLE });
  builder.line(onArm(44, 54), onArm(44, 20));
}

/** 上ほど細い四角い塔。段ごとに斜材と横材を入れる */
function addCraneTower(builder, x, z, color) {
  const LEVEL_HEIGHT = 6.7;
  for (const a of [-6, 6])
    for (const b of [-6, 6]) builder.tube([x + a, 3, z + b], [x + a * 0.55, 50, z + b * 0.55], 0.7, color, 5);
  for (let level = 0; level < 7; level++) {
    const bottom = 3 + level * LEVEL_HEIGHT;
    const top = bottom + LEVEL_HEIGHT;
    const halfBottom = 6 - level * 0.39;
    const halfTop = 6 - (level + 1) * 0.39;
    for (const [a, b] of [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ]) {
      const next = [x + b * halfTop, top, z - a * halfTop];
      builder.tube([x + a * halfBottom, bottom, z + b * halfBottom], next, 0.28, color, 3);
      builder.tube([x + a * halfTop, top, z + b * halfTop], next, 0.28, color, 3);
    }
  }
}
