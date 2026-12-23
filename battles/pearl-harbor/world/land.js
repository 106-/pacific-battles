/* オアフ島と湾の地形。湾の中心ほど細かい3枚の地形を重ねる */
import { clamp } from '../../../shared/math.js';
import { readGrid, sampleGrid, smoothGrid } from '../../../shared/world/images.js';
import { COASTLINE_GLSL, createTerrainMesh, patchLandMaterial, squareArea } from '../../../shared/world/terrain.js';
import { dryDocks } from '../placements.js';

/** 地形の範囲と、海岸までの距離の画像の1目盛り（m） */
const CORE = { area: squareArea(4096, -2048, 1648), shoreScale: 1 };
const FAR = { area: squareArea(10240, -5120, 4520), shoreScale: 2 };
const ISLAND = { area: squareArea(76800, -41000, 45000), shoreScale: 12 };
const ISLAND_PEAK = 1300;
const QUAY_HEIGHT = 3.2;

const contains = ({ west, north, size }, x, y, margin) =>
  x > west + margin && x < west + size - margin && y < north - margin && y > north - size + margin;

/** 工廠と潜水艦基地。岸壁の高さで平らにならす */
const isQuay = (x, y) =>
  (x > -300 && x < 1290 && y < -985 && y > -1520) || (x > 1330 && x < 1790 && y < -740 && y > -960);

let shoreGrids;
let heightGrid;
const shoreIn = ({ area, shoreScale }, grid, x, y) => (sampleGrid(grid, area, x, y) - 127.5) * shoreScale;

/** 海岸線までの距離。陸が正 */
export function shoreDistance(x, y) {
  if (contains(CORE.area, x, y, 6)) return shoreIn(CORE, shoreGrids.core, x, y);
  if (contains(FAR.area, x, y, 20)) return shoreIn(FAR, shoreGrids.far, x, y);
  return shoreIn(ISLAND, shoreGrids.island, x, y);
}

export function groundHeight(x, y) {
  if (isQuay(x, y)) return QUAY_HEIGHT;
  const shore = shoreDistance(x, y);
  if (shore <= 0) return Math.max(-6, shore * 0.13);
  const beach = Math.min(QUAY_HEIGHT, shore * 0.13) + clamp(shore * 0.02 - 0.4, 0, 6);
  const hill = (sampleGrid(heightGrid, ISLAND.area, x, y) / 255) * ISLAND_PEAK;
  return beach + hill * Math.min(1, shore / 200);
}

/** 乾ドックを四隅から、中心・長さの向き・長さと幅の半分で表す */
export const dockFrames = dryDocks.map(([a, b, c, d]) => {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const width = Math.hypot(d[0] - a[0], d[1] - a[1]);
  return {
    center: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2],
    direction: [(b[0] - a[0]) / length, (b[1] - a[1]) / length],
    halfLength: length / 2,
    halfWidth: width / 2,
  };
});

/** hole: より細かい地形に譲って描かない範囲 [西, 東, 南, 北] */
const createMaterial = (map, shore, { area, shoreScale }, hole = [1, -1, 1, -1]) =>
  patchLandMaterial({
    map,
    envMapIntensity: 0.55,
    extraUniforms: {
      sd: { value: shore },
      scl: { value: shoreScale },
      win: { value: new THREE.Vector3(area.west, area.north, area.size) },
      cut: { value: new THREE.Vector4(...hole) },
      dock: {
        value: dockFrames.map(
          ({ center, halfLength, halfWidth }) => new THREE.Vector4(...center, halfLength, halfWidth),
        ),
      },
      dkd: { value: new THREE.Vector2(...dockFrames[0].direction) },
    },
    header: 'uniform sampler2D sd;uniform float scl;uniform vec3 win;uniform vec4 cut,dock[2];uniform vec2 dkd;\n',
    fragment: /* glsl */ `
      vec2 mp = vec2(vWp.x, -vWp.z);
      if (mp.x > cut.x && mp.x < cut.y && mp.y > cut.z && mp.y < cut.w) discard;
      // 乾ドックの穴
      for (int i = 0; i < 2; i++) {
        vec2 q = mp - dock[i].xy;
        if (abs(dot(q, dkd)) < dock[i].z && abs(dot(q, vec2(-dkd.y, dkd.x))) < dock[i].w) discard;
      }
      ${COASTLINE_GLSL}
      vec4 tc = texture2D(map, uvw);
      float dst = length(vViewPosition);
      float nz = mix(fbm(mp * .35) * .5 + vn(mp * 1.7) * .22 + .14, .5, smoothstep(150., 1800., dst));
      float n2 = fbm(mp * .012);
      tc.rgb *= (.55 + .9 * nz) * (.82 + .36 * n2);
      diffuseColor = vec4(tc.rgb, cov);`,
    cacheKey: 'harborLand',
  });

/** colors, shores: {core, far, island} のテクスチャ */
export function createLand(images, colors, shores) {
  shoreGrids = { core: readGrid(images.coreS), far: readGrid(images.farS), island: readGrid(images.islandS) };
  heightGrid = smoothGrid(smoothGrid(readGrid(images.islandH)));
  // 重なる縁の描画順はマテリアルを作った順で決まるので、細かい地形から作る
  const coreMaterial = createMaterial(colors.core, shores.core, CORE);
  const farMaterial = createMaterial(colors.far, shores.far, FAR, [-2042, 2042, -2442, 1642]);
  const islandMaterial = createMaterial(colors.island, shores.island, ISLAND, [-5060, 5060, -5660, 4460]);
  const land = new THREE.Group();
  land.add(
    createTerrainMesh(CORE.area, 250, coreMaterial, groundHeight),
    createTerrainMesh(FAR.area, 200, farMaterial, groundHeight),
    createTerrainMesh(ISLAND.area, 330, islandMaterial, (x, y) => {
      const shore = shoreDistance(x, y);
      return shore > 0 ? groundHeight(x, y) : Math.max(-40, shore * 0.1);
    }),
  );
  return land;
}
