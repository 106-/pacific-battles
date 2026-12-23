/* 決まった時間だけ見えるもの（煙、波紋、矢印など）の一覧 */
const timedMeshes = [];

export function showDuring(mesh, from, to, position) {
  mesh.userData = { from, to, position };
  timedMeshes.push(mesh);
}

/** 毎フレーム呼ぶ。半透明どうしが正しく重なるよう、遠いものから描く */
export function updateTimed(time, camera) {
  for (const mesh of timedMeshes) {
    const { from, to, position } = mesh.userData;
    mesh.visible = time >= from && time <= to;
    if (mesh.visible) mesh.renderOrder = 2 + 1 / (1 + camera.position.distanceTo(position));
  }
}
