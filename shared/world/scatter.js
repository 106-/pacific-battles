/* 樹木や建物など、同じ形を大量に置く */

/**
 * items: {x, y, length, width, height, angle, base}（base は置く高さ）
 * colorOf: (item, 番号) => 色
 */
export function scatter(parent, geometry, items, colorOf, material) {
  const mesh = new THREE.InstancedMesh(
    geometry,
    material || new THREE.MeshStandardMaterial({ roughness: 0.92 }),
    items.length,
  );
  const placer = new THREE.Object3D();
  const color = new THREE.Color();
  items.forEach((item, i) => {
    placer.position.set(item.x, item.base || 0, -item.y);
    placer.rotation.set(0, item.angle || 0, 0);
    placer.scale.set(item.length, item.height, item.width);
    placer.updateMatrix();
    mesh.setMatrixAt(i, placer.matrix);
    mesh.setColorAt(i, color.set(colorOf(item, i)));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  parent.add(mesh);
  return mesh;
}

export const treeGeometry = () => new THREE.IcosahedronGeometry(1, Math.min(innerWidth, innerHeight) < 560 ? 0 : 1);

/** 底面が高さ0の立方体 */
export const wallGeometry = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);

/** 切妻屋根。x, z は壁からの張り出しを含む半分の長さ */
export function gableRoofGeometry(x, z) {
  const vertices = [-x, 0, -z, x, 0, -z, x, 0, z, -x, 0, z, -x, 1, 0, x, 1, 0];
  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  indexed.setIndex([3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5]);
  const geometry = indexed.toNonIndexed();
  geometry.computeVertexNormals();
  return geometry;
}
