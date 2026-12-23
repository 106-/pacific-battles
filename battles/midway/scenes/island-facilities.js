/* サンド島とイースタン島の施設：滑走路、格納庫、燃料タンク、兵舎、対空陣地 */
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { aircraftMeshes } from '../../../shared/show/aircraft.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { fromIslandLonLat } from '../geography.js';
import { groundHeight, shoreDistance } from '../world/coast.js';

const CONCRETE = '#c9c4b2';
const TIN = '#8d9590';
const TIN_ROOF = '#717a74';
const ROOF = '#6f7a70';
const STEEL = '#4a5157';

/** 水上機格納庫 [東, 北] */
export const HANGARS = [
  [-1560, -1470],
  [-1700, -1660],
];
export const FUEL_TANKS = [
  [-2560, -1010],
  [-2480, -980],
  [-2400, -1015],
  [-2520, -1090],
  [-2440, -1100],
];
const ANTI_AIRCRAFT_PITS = [
  [-3300, -2500],
  [-2750, -1900],
  [-1900, -2350],
  [-1250, -2020],
  [-2900, -1130],
  [1350, -2220],
  [2050, -2250],
  [2900, -2100],
  [2720, -1180],
  [2300, -1500],
];

/** 施設の高さ。水ぎわでも沈まないようにする */
export const floorHeight = (x, y) => Math.max(1.2, groundHeight(x, y));

/** 施設を置き、対空陣地の位置を返す */
export function addIslandFacilities(stage) {
  const builder = new ModelBuilder();
  addRunways(builder);
  addSandIsland(builder);
  addEasternIsland(builder);
  const pits = ANTI_AIRCRAFT_PITS.filter(([x, y]) => shoreDistance(x, y) > 20);
  for (const [x, y] of pits) addPit(builder, x, y);

  const facilities = new THREE.Mesh(builder.build().solid, shipMaterial);
  facilities.castShadow = facilities.receiveShadow = true;
  stage.add(facilities);
  addParkedAircraft(stage);
  return pits;
}

/** 滑走路。細かく区切って地面に沿わせる */
function addRunways(builder) {
  const SECTIONS = 26;
  const WIDTH = 92;
  for (const [from, to] of [
    [
      [182.6572, 28.2018],
      [182.6718, 28.2124],
    ],
    [
      [182.6568, 28.2021],
      [182.6758, 28.2027],
    ],
    [
      [182.6752, 28.2022],
      [182.6712, 28.2124],
    ],
  ]) {
    const [x0, y0] = fromIslandLonLat(...from);
    const [x1, y1] = fromIslandLonLat(...to);
    const length = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / length;
    const uy = (y1 - y0) / length;
    const edge = (section, side) => {
      const t = section / SECTIONS;
      const x = x0 + ux * length * t;
      const y = y0 + uy * length * t;
      return [x - uy * WIDTH * 0.5 * side, floorHeight(x, y) + 0.5, -(y + ux * WIDTH * 0.5 * side)];
    };
    for (let i = 0; i < SECTIONS; i++)
      builder.quad(edge(i, -1), edge(i + 1, -1), edge(i + 1, 1), edge(i, 1), i % 2 ? '#8b8878' : '#918e7d');
  }
}

function addHouse(builder, x, y, length, width, height, angle = 0, wall = CONCRETE, roof = ROOF) {
  const floor = floorHeight(x, y);
  builder.box(x, floor - 1, -y, length, height + 1, width, wall, { rotation: angle });
  builder.box(x, floor + height, -y, length + 0.6, width * 0.22, width + 0.6, roof, {
    rotation: angle,
    taperWidth: 0.12,
  });
}

const addTank = (builder, x, y, radius, height) =>
  builder.cylinder(x, floorHeight(x, y) - 1, -y, radius, height + 1, '#a9b0a6', { sides: 22, topColor: '#8c948b' });

function addWaterTower(builder, x, y) {
  const floor = floorHeight(x, y);
  builder.cylinder(x, floor + 17, -y, 5.6, 8, '#c8c2ae', { sides: 14 });
  builder.mirror((side) => {
    builder.tube([x - 3, floor, -y + side * 3], [x - 2, floor + 17, -y + side * 2], 0.4, STEEL, 5);
    builder.tube([x + 3, floor, -y + side * 3], [x + 2, floor + 17, -y + side * 2], 0.4, STEEL, 5);
  });
}

function addSeaplaneHangar(builder, x, y) {
  const floor = floorHeight(x, y);
  builder.box(x, floor - 1, -y, 64, 13, 56, TIN);
  // かまぼこ形の屋根
  const rib = (end, i) => {
    const angle = (i / 8) * Math.PI;
    return [x + end * 33, floor + 12 + Math.sin(angle) * 8, -y - Math.cos(angle) * 29];
  };
  for (let i = 0; i < 8; i++)
    builder.quad(rib(-1, i), rib(-1, i + 1), rib(1, i + 1), rib(1, i), i % 2 ? '#717a74' : '#7b857e');
  builder.box(x + 32.2, floor, -y, 0.6, 11, 44, '#20282a');
}

function addSandIsland(builder) {
  for (const [x, y] of HANGARS) addSeaplaneHangar(builder, x, y);
  builder.box(-1440, floorHeight(-1500, -1500) - 0.8, 1560, 150, 1.4, 170, '#a7a595'); // 駐機場
  for (const [x, y] of FUEL_TANKS) addTank(builder, x, y, 19, 13);
  // 兵舎
  for (let i = 0; i < 26; i++) {
    const x = -2950 + (i % 7) * 150 + (i % 2) * 22;
    const y = -1420 - Math.floor(i / 7) * 150;
    if (shoreDistance(x, y) > 40) addHouse(builder, x, y, 38 + (i % 3) * 10, 13, 5.4, (i % 4) * 0.12);
  }
  addHouse(builder, -2060, -1330, 46, 30, 13, 0, '#d2cdbd');
  addHouse(builder, -2230, -1720, 58, 22, 9, 0.1);
  addWaterTower(builder, -2150, -1500);
  // 桟橋
  builder.box(-900, 1.2, 1140, 270, 1.3, 9, '#8b7f69');
  for (let i = 0; i < 9; i++) builder.tube([-1020 + i * 30, -3, 1140], [-1020 + i * 30, 1.4, 1140], 0.6, '#5d5445', 5);
}

function addEasternIsland(builder) {
  addWaterTower(builder, 2300, -1760);
  addHouse(builder, 2480, -2140, 54, 34, 9, 0.05, TIN, TIN_ROOF); // 格納庫
  addHouse(builder, 2600, -2060, 30, 14, 5); // 食堂
  for (let i = 0; i < 13; i++) {
    const x = 1900 + (i % 7) * 110;
    const y = -2010 - (i > 6 ? -120 : 0);
    if (shoreDistance(x, y) > 40) addHouse(builder, x, y, 26, 10, 4.4, 0.1);
  }
  addTank(builder, 1760, -2010, 9, 6);
  addTank(builder, 2780, -1360, 9, 6);
}

/** 土のうの輪に囲まれた機関砲 */
function addPit(builder, x, y) {
  const floor = floorHeight(x, y);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 6.283;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    builder.box(x + cos * 5, floor - 0.4, -y + sin * 5, 2.8, 1.8, 1.3, '#a4966f', { rotation: -angle + 1.57 });
  }
  builder.cylinder(x, floor, -y, 1.1, 1.6, STEEL, { sides: 8 });
  builder.tube([x, floor + 1.6, -y], [x + 2.4, floor + 5, -y - 2], 0.18, STEEL, 5);
}

/** 退避できず地上に残った機体 */
function addParkedAircraft(stage) {
  const park = (type, x, height, z, angle) => {
    const plane = new THREE.Mesh(aircraftMeshes[type].geometry, shipMaterial);
    plane.position.set(x, height, z);
    plane.rotation.y = angle;
    plane.castShadow = true;
    stage.add(plane);
  };
  for (let i = 0; i < 3; i++) park('pby', -1470 + i * 36, floorHeight(-1470, -1540) + 2.6, 1520 + i * 34, 0.2);
  for (const [type, x, y] of [
    ['sbdN', 2210, -1870],
    ['sbdN', 2240, -1845],
    ['f4f', 2275, -1820],
    ['b17', 2620, -1640],
    ['sbdN', 2310, -1795],
  ])
    park(type, x, floorHeight(x, y) + (type === 'b17' ? 3.4 : 2.2), -y, 0.7);
}
