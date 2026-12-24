/* 第三次ソロモン海戦の艦の大きさと、隊列の組み立て */
import { ModelBuilder } from '../../shared/models/geometry.js';
import { createSailingShips, offsetFrom, sideDefaults, straightPath } from '../../shared/show/ships.js';
import { DEG, pos } from '../../shared/math.js';
import { onStageFrame } from '../../shared/show/stage.js';
import { shipMaterial } from '../../shared/world/materials.js';

export const american = sideDefaults('us', 46);
export const japanese = sideDefaults('jp', 46);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  kongo: [222, 31],
  atago: [204, 20.7],
  mogami: [201, 20.2],
  aoba: [185, 17.6],
  nagara: [162, 14.2],
  jpdd: [118, 10.8],
  jpcargo: [150, 20],
  washington: [222, 33],
  sodak: [207, 33],
  neworleans: [179, 18.8],
  brooklyn: [185, 18.9],
  atlanta: [165, 16.2],
  ddus: [106, 10.9],
  ddus2: [106, 10.9],
  fletcher: [115, 12],
  simsA: [106, 10.9],
  simsB: [106, 10.9],
  cargo: [150, 21],
  lcvp: [11, 3.2],
};
const LABEL_HEIGHTS = {
  kongo: 56,
  washington: 58,
  sodak: 56,
  atago: 48,
  jpdd: 27,
  ddus: 27,
  ddus2: 27,
  fletcher: 28,
  simsA: 27,
};
const JAPANESE_MODELS = /^(kongo|atago|mogami|aoba|nagara|jpdd|jpcargo)$/;

const sailShip = createSailingShips(SHIP_SIZES);

/** 航跡を引いて走る艦を置く。国と名札の高さは艦型から決める */
export function addSailingShip(stage, id, model, course, period, options = {}, trailEnd) {
  const side = JAPANESE_MODELS.test(model) ? japanese : american;
  return sailShip(
    stage,
    id,
    model,
    course,
    period,
    side({ labelHeight: LABEL_HEIGHTS[model] || 46, ...options }),
    trailEnd,
  );
}

/** 基準の点と向きから見た [前, 右] を [東, 北] に直す関数を作る */
export function frame([x, y], heading) {
  const pose = { position: pos(x, y), yaw: heading * DEG };
  return (forward, starboard = 0) => {
    const point = offsetFrom(pose, forward, starboard);
    return [point.x, -point.z];
  };
}

/**
 * 同じ向きへまっすぐ進む艦の一団を置く
 * ships: [id, 形, 前, 右, 名前, その他の options] の並び。前と右は origin から見た位置
 */
export function addFormation(stage, { origin, heading, distance, period }, ships) {
  const at = frame(origin, heading);
  return ships.map(([id, model, forward, starboard, name = null, options = {}]) =>
    addSailingShip(stage, id, model, straightPath(...at(forward, starboard), heading, distance), period, {
      name,
      ...options,
    }),
  );
}

/** 海面に出た潜望鏡 */
export function addPeriscope(stage, position, t0, t1) {
  const shape = new ModelBuilder();
  shape.tube([0, -3, 0], [0, 3.4, 0], 0.22, '#20262a', 7);
  shape.box(0, 3.4, 0, 0.6, 0.6, 0.45, '#20262a');
  const periscope = new THREE.Mesh(shape.build().solid, shipMaterial);
  periscope.position.copy(position);
  stage.add(periscope);
  onStageFrame(stage, (time) => (periscope.visible = time >= t0 && time < t1));
}
