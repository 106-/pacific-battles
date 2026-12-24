/* ガダルカナル島の北岸とサボ島の地形、飛行場、ヤシ林 */
import { createRandom, DEG, pick } from '../../../shared/math.js';
import { aircraftModels } from '../../../shared/models/index.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { createCoasts } from '../../../shared/world/campaign-world.js';
import { gableRoofGeometry, scatter, treeGeometry, wallGeometry } from '../../../shared/world/scatter.js';

/** 画像の1辺の長さ、海岸までの距離の倍率、高さの最大値（メートル） */
const SCALES = {
  sound: { size: 56000, shoreScale: 13.671875, peak: 1022.891 },
  lunga: { size: 34000, shoreScale: 8.30078125, peak: 855.316 },
};
const TREE_COLORS = ['#2c4a28', '#38562c', '#274022', '#4a6832'];

let coasts;
/** name を省くと、いま映している地形を見る */
export const shoreDistance = (x, y, name) => coasts.shoreDistance(x, y, name);
export const groundHeight = (x, y, name) => coasts.groundHeight(x, y, name);

/** ヘンダーソン飛行場。滑走路の中心と向き（度） */
export const RUNWAY = { center: [8800, -3200], heading: 28, length: 1500, width: 60 };

/** 滑走路の中心から見た [前, 左] を、地形の [東, 北] に直す */
export function onRunway(forward, left) {
  const cos = Math.cos(RUNWAY.heading * DEG);
  const sin = Math.sin(RUNWAY.heading * DEG);
  const [x, y] = RUNWAY.center;
  return [x + forward * cos - left * sin, y + forward * sin + left * cos];
}

export function createCoastlines(tiles) {
  coasts = createCoasts(tiles, SCALES, {
    sound: { segments: 420 },
    lunga: { segments: 420, castShadow: true },
  });
  addAirfield(coasts.groups.lunga);
  scatter(coasts.groups.lunga, treeGeometry(), plantTrees(), (_, i) => pick(TREE_COLORS, i));
  return coasts;
}

/** 滑走路、誘導路、並んだ飛行機、天幕 */
function addAirfield(parent) {
  const strip = (forward, left, length, width, color, lift) => {
    const [x, y] = onRunway(forward, left);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(length, width).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color, roughness: 1 }),
    );
    mesh.position.set(x, groundHeight(x, y, 'lunga') + lift, -y);
    mesh.rotation.y = RUNWAY.heading * DEG;
    mesh.receiveShadow = true;
    parent.add(mesh);
  };
  const { length, width } = RUNWAY;
  strip(0, 0, length + 260, 330, '#7f7a58', 0.5);
  strip(0, 0, length, width, '#b3a88c', 0.9);
  strip(0, 105, length * 0.86, 24, '#a59a7c', 0.8);
  for (const forward of [-600, -200, 200, 600]) strip(forward, 60, 24, 100, '#a59a7c', 0.75);

  const park = (type, spots, scale) => {
    const planes = new THREE.InstancedMesh(aircraftModels[type](), shipMaterial, spots.length);
    const placer = new THREE.Object3D();
    spots.forEach(([forward, left, turn], i) => {
      const [x, y] = onRunway(forward, left);
      placer.position.set(x, groundHeight(x, y, 'lunga') + 0.9 + 1.7 * scale, -y);
      placer.rotation.set(0, (RUNWAY.heading + turn) * DEG, 0.1);
      placer.scale.setScalar(scale);
      placer.updateMatrix();
      planes.setMatrixAt(i, placer.matrix);
    });
    planes.castShadow = true;
    parent.add(planes);
  };
  const row = (count, from, left, spacing) =>
    Array.from({ length: count }, (_, i) => [from + i * spacing, left + (i % 3) * 4, -90 + ((i * 37) % 24) - 12]);
  park('sbdN', row(14, -470, 142, 27), 1.3);
  park('f4f', row(12, 40, 142, 24), 1.3);
  park('tbf42N', row(6, 390, 144, 34), 1.3);

  const random = createRandom(1108);
  const tents = Array.from({ length: 46 }, (_, i) => {
    const [x, y] = onRunway(-640 + random() * 1280, 205 + random() * 130);
    return { x, y, length: 5, width: 3.4, height: 3.4, angle: i, base: groundHeight(x, y, 'lunga') + 0.6 };
  });
  scatter(parent, gableRoofGeometry(1, 1), tents, () => '#6b6f4c');
  const huts = [-520, -300, 260, 520].map((forward) => {
    const [x, y] = onRunway(forward, 250);
    const base = groundHeight(x, y, 'lunga');
    return { x, y, length: 26, width: 9, height: 5, angle: RUNWAY.heading * DEG, base };
  });
  scatter(parent, wallGeometry(), huts, () => '#7d7355');
}

/** 海岸に沿ったヤシ林と、飛行場のまわりの木 */
function plantTrees() {
  const random = createRandom(1943);
  const items = [];
  const plant = (x, y, isPalm) => {
    const shore = shoreDistance(x, y, 'lunga');
    if (shore < 40) return;
    const size = 0.8 + random() * 0.7;
    const height = isPalm ? 6.5 : 8.5;
    items.push({
      x,
      y,
      length: 9 * size,
      width: 9 * size,
      height: height * size,
      angle: items.length,
      base: groundHeight(x, y, 'lunga') + 5 * size,
    });
  };
  // 飛行場のまわり。滑走路とその縁は空けておく
  for (let i = 0; i < 2600; i++) {
    const forward = (random() - 0.5) * 3600;
    const left = (random() - 0.5) * 2600;
    if (Math.abs(forward) < 920 && left > -190 && left < 330) continue;
    plant(...onRunway(forward, left));
  }
  // タサファロンガの浜の奥
  for (let i = 0; i < 2600; i++) {
    const x = -13600 + random() * 5600;
    plant(x, findShore(x) - 50 - random() ** 1.6 * 900, true);
  }
  // ルンガ岬の浜の奥
  for (let i = 0; i < 1500; i++) {
    const x = 4200 + random() * 7600;
    plant(x, findShore(x) - 50 - random() ** 1.5 * 700, true);
  }
  return items;
}

/** 経線 x に沿って沖から南へ進み、ガダルカナル島の北岸に着くところの y */
export function findShore(x) {
  let y = 6400;
  while (y > -6400 && shoreDistance(x, y, 'lunga') <= 0) y -= 10;
  return y;
}
