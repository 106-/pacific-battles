/* ツラギの地形。精細な地形（13km四方）を、フロリダ島を含む粗い地形（48km四方）に重ねる */
import { createRandom, mix, pick } from '../../../shared/math.js';
import { sampleGrid } from '../../../shared/world/images.js';
import { gableRoofGeometry, scatter, treeGeometry, wallGeometry } from '../../../shared/world/scatter.js';
import { createLandMaterial, createTerrainMesh, squareArea } from '../../../shared/world/terrain.js';
import { trees } from '../trees.js';

const NEAR = { area: squareArea(13000), shoreScale: 2 };
const FAR = { area: squareArea(48000), shoreScale: 8 };
const PEAK = 520;

const TREE_COLORS = ['#2c4425', '#36502c', '#263b20', '#425c31'];
const WALL_COLORS = ['#d9d3c0', '#cfc7ae', '#bfb79f'];
const ROOF_COLORS = ['#7a4a3a', '#6c6a62', '#8a8f86'];

export function createTulagi({ tulagi, florida }) {
  const isNear = (x, y) => Math.abs(x) < 6440 && Math.abs(y) < 6440;
  /** 海岸線までの距離。陸が正 */
  const shoreDistance = (x, y) => {
    const [tile, { area, shoreScale }] = isNear(x, y) ? [tulagi, NEAR] : [florida, FAR];
    return (sampleGrid(tile.shoreGrid, area, x, y) - 127.5) * shoreScale;
  };
  const groundHeight = (x, y) => {
    const shore = shoreDistance(x, y);
    if (shore <= 0) return Math.max(-9, shore * 0.1);
    const [tile, { area }] = isNear(x, y) ? [tulagi, NEAR] : [florida, FAR];
    return Math.min(4, shore * 0.12) + (sampleGrid(tile.heightGrid, area, x, y) / 255) * PEAK;
  };

  const group = new THREE.Group();
  const near = createTerrainMesh(NEAR.area, 300, createLandMaterial({ ...tulagi, ...NEAR }), groundHeight);
  near.castShadow = true;
  const far = createTerrainMesh(FAR.area, 200, createLandMaterial({ ...florida, ...FAR, hole: 6420 }), groundHeight);
  group.add(near, far);
  addTrees(group, groundHeight);
  addBuildings(group, shoreDistance, groundHeight);
  return { group, shoreDistance };
}

function addTrees(group, groundHeight) {
  const items = trees.map(([x, y, size], i) => ({
    x,
    y,
    length: 10 * size,
    width: 9 * size,
    height: 9 * size,
    angle: i,
    base: groundHeight(x, y) + 4,
  }));
  scatter(group, treeGeometry(), items, (_, i) => pick(TREE_COLORS, i));
}

/** 海岸近くの平地に、重ならないように並べる */
function addBuildings(group, shoreDistance, groundHeight) {
  // [西, 東, 南, 北]
  const tulagi = [-3300, -1300, 400, 2500];
  const gavutu = [1880, 2240, -400, 220];
  const tanambogo = [-1560, -1250, 1920, 2200];
  const settlements = [tulagi, tulagi, tulagi, gavutu, tanambogo];
  const random = createRandom(9);
  const houses = [];
  for (let i = 0; i < 9000 && houses.length < 74; i++) {
    const [west, east, south, north] = settlements[i % 5];
    const x = mix(west, east, random());
    const y = mix(south, north, random());
    const shore = shoreDistance(x, y);
    const isCrowded = houses.some((house) => Math.hypot(house.x - x, house.y - y) < 34);
    if (shore < 14 || shore > 85 || isCrowded) continue;
    const length = 16 + random() * 16;
    const width = 10 + random() * 5;
    houses.push({ x, y, length, width, angle: random() * 3, base: groundHeight(x, y) - 1 });
  }
  const walls = houses.map((house) => ({ ...house, height: 7 }));
  const roofs = houses.map((house) => ({ ...house, height: 4, base: house.base + 7 }));
  scatter(group, wallGeometry(), walls, (_, i) => pick(WALL_COLORS, i));
  scatter(group, gableRoofGeometry(0.54, 0.56), roofs, (_, i) => pick(ROOF_COLORS, i));
}
