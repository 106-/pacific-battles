/* 建物、燃料タンク、樹木、駐機中の飛行艇 */
import { pick } from '../../../shared/math.js';
import { aircraftModels } from '../../../shared/models/index.js';
import { gableRoofGeometry, scatter, treeGeometry, wallGeometry } from '../../../shared/world/scatter.js';
import { FORD_ISLAND_ANGLE, fromFordIsland } from '../geography.js';
import { buildings, fuelTanks, trees } from '../placements.js';
import { groundHeight, shoreDistance } from './land.js';

const WALL_COLORS = {
  hangar: ['#b9b7a8', '#c5c1ae'],
  shop: ['#a7a496', '#b7a98f', '#9c8f80', '#c1bba8'],
  house: ['#d9d3c0', '#cfc7ae', '#c9cdb8'],
  barrack: ['#d6cfb8', '#c8c2ad'],
  hospital: ['#d8d2bf'],
  shed: ['#8f8d84'],
  mill: ['#a98f77'],
  tower: ['#d9d4c4'],
  stack: ['#c4bca8'],
  escape: ['#dcd8c9'],
};
/** ここにない種類の建物には屋根をつけない */
const ROOF_COLORS = {
  hangar: ['#7f8a88', '#73807c'],
  shop: ['#6f6c66', '#7b6a5c', '#5e6b66', '#85807a'],
  house: ['#7a4a3a', '#4f6353', '#6c6a62', '#86543f'],
  barrack: ['#6d7a6a', '#7d5243'],
  hospital: ['#8a5140'],
  shed: ['#5d6466'],
  mill: ['#7a5a48'],
};
const TANK_COLORS = ['#cfcbbb', '#c3c4b4', '#8c9a7a'];
const TREE_COLORS = ['#2f4327', '#394d2b', '#2b3c24', '#465630'];

/** aircraftMaterial: 駐機中の飛行艇に使う */
export function addBuildings(stage, aircraftMaterial) {
  const houses = buildings
    .filter(([x, y]) => shoreDistance(x, y) > 4)
    .map(([x, y, a, b, wallHeight, angle, type]) => {
      // 長いほうを棟の向きにそろえる
      const isTurned = b > a;
      return {
        x,
        y,
        length: Math.max(a, b),
        width: Math.min(a, b),
        wallHeight,
        angle: angle + (isTurned ? Math.PI / 2 : 0),
        floor: groundHeight(x, y),
        type,
      };
    });
  scatter(
    stage,
    wallGeometry(),
    houses.map((house) => ({ ...house, height: house.wallHeight + 3, base: house.floor - 3 })),
    ({ type }, i) => pick(WALL_COLORS[type], i),
  );
  scatter(
    stage,
    gableRoofGeometry(0.52, 0.53),
    houses
      .filter(({ type }) => ROOF_COLORS[type])
      .map((house) => ({
        ...house,
        height: house.type === 'hangar' ? 6 : house.width * 0.24,
        base: house.floor + house.wallHeight,
      })),
    ({ type }, i) => pick(ROOF_COLORS[type], i),
  );
  scatter(
    stage,
    new THREE.CylinderGeometry(1, 1, 1, 22).translate(0, 0.5, 0),
    fuelTanks
      .filter(([x, y]) => shoreDistance(x, y) > 10)
      .map(([x, y, radius, height]) => ({
        x,
        y,
        length: radius,
        width: radius,
        height: height + 3,
        base: groundHeight(x, y) - 3,
      })),
    (_, i) => pick(TANK_COLORS, i),
  );
  scatter(
    stage,
    treeGeometry(),
    trees.map(([x, y, size], i) => ({
      x,
      y,
      length: 6 * size,
      width: 5.6 * size,
      height: 4.8 * size,
      angle: i,
      base: groundHeight(x, y) + 3.6,
    })),
    (_, i) => pick(TREE_COLORS, i),
  );
  scatter(stage, aircraftModels.pby(), parkedFlyingBoats(), () => '#ffffff', aircraftMaterial);
}

/** フォード島南端の駐機場に並ぶPBY飛行艇。5機ずつ4列 */
function parkedFlyingBoats() {
  const SCALE = 1.3;
  const firstRow = [
    [-1130, -60],
    [-1080, -110],
    [-1030, -160],
    [-960, -205],
    [-880, -245],
  ];
  return Array.from({ length: 20 }, (_, i) => {
    const [along, across] = firstRow[i % 5];
    const row = Math.floor(i / 5);
    const [x, y] = fromFordIsland(along + row * 52, across - row * 24 + 60);
    const angle = FORD_ISLAND_ANGLE + 1.9 + (i % 3) * 0.1;
    return { x, y, length: SCALE, width: SCALE, height: SCALE, angle, base: 6.6 };
  });
}
