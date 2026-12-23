/* 陸地。画像は「色」「海岸までの距離（127.5が海岸線）」「高さ」の3枚組 */
import { NOISE_GLSL } from './noise.js';

/** 正方形の範囲。原点を中心にするのが基本 */
export const squareArea = (size, west = -size / 2, north = size / 2) => ({ west, north, size });

/** 陸地のマテリアルの骨組み。海岸線で切り抜く処理は fragment に書く */
export function patchLandMaterial({ map, envMapIntensity, extraUniforms, header, fragment, cacheKey }) {
  const material = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0, envMapIntensity });
  material.alphaToCoverage = true;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, extraUniforms);
    shader.vertexShader =
      'varying vec3 vWp;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position;');
    shader.fragmentShader =
      'varying vec3 vWp;\n' + header + NOISE_GLSL + shader.fragmentShader.replace('#include <map_fragment>', fragment);
  };
  material.customProgramCacheKey = () => cacheKey;
  return material;
}

/** 海岸線（sd=0）で切り抜く。uvw=地形画像の座標、cov=陸の割合 */
export const COASTLINE_GLSL = /* glsl */ `
  vec2 uvw = vec2((mp.x - win.x) / win.z, 1. - (win.y - mp.y) / win.z);
  float s0 = (texture2D(sd, uvw).r * 255. - 127.5) * scl;
  float cov = clamp(s0 / max(fwidth(s0), .001) + .5, 0., 1.);
  if (cov < .02) discard;
`;

const CHART_SHADE_GLSL = /* glsl */ `
  float nz = .5 + .5 * (fbm(mp * .004) - .5);
  tc.rgb *= .75 + .5 * nz;
`;
const FIELD_SHADE_GLSL = /* glsl */ `
  float nz = mix(fbm(mp * .11) * .6 + vn(mp * .5) * .3 + .05, .5, smoothstep(400., 4200., dst));
  tc.rgb *= .45 + 1.1 * nz;
`;

/**
 * 沿岸や海図の陸地。
 * hole: 中心からこの距離までを描かない（精細な地形を重ねるとき）
 * isChart: 海図なら模様を大きくする
 */
export const createLandMaterial = ({ color, shore, shoreScale, area, hole = -1, isChart = false }) =>
  patchLandMaterial({
    map: color,
    envMapIntensity: 0.5,
    extraUniforms: {
      sd: { value: shore },
      scl: { value: shoreScale },
      win: { value: new THREE.Vector3(area.west, area.north, area.size) },
      cut: { value: hole },
    },
    header: 'uniform sampler2D sd;uniform float scl,cut;uniform vec3 win;\n',
    fragment: /* glsl */ `
      vec2 mp = vec2(vWp.x, -vWp.z);
      if (max(abs(mp.x), abs(mp.y)) < cut) discard;
      ${COASTLINE_GLSL}
      vec4 tc = texture2D(map, uvw);
      float dst = length(vViewPosition);
      ${isChart ? CHART_SHADE_GLSL : FIELD_SHADE_GLSL}
      diffuseColor = vec4(tc.rgb, cov);`,
    cacheKey: 'land' + isChart,
  });

/** 範囲を格子に分け、heightAt(東, 北) の高さをつけた面 */
export function createTerrainMesh(area, segments, material, heightAt) {
  const geometry = new THREE.PlaneGeometry(area.size, area.size, segments, segments);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = area.west + area.size / 2 + vertices.getX(i);
    const y = area.north - area.size / 2 + vertices.getY(i);
    vertices.setXYZ(i, x, heightAt(x, y), -y);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}
