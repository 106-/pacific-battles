/* マリアナ沖海戦の艦の大きさと、護衛の艦の並べ方 */
import { ModelBuilder } from '../../shared/models/geometry.js';
import { createSailingShips, sideDefaults, straightPath } from '../../shared/show/ships.js';
import { onStageFrame } from '../../shared/show/stage.js';
import { shipMaterial } from '../../shared/world/materials.js';

export { DECK_HEIGHTS, deckRows, landOn, parkPlanes, takeOff } from '../../shared/show/carriers.js';

export const american = sideDefaults('us', 48);
export const japanese = sideDefaults('jp', 46);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  taiho: [260, 27.4],
  shokaku: [257, 26],
  hiyo: [219, 26.7],
  shoho: [205, 18.2],
  yamato: [263, 38.9],
  nagato: [225, 34.6],
  kongo: [222, 31],
  atago: [204, 20.7],
  myoko: [204, 19.5],
  mogami: [201, 20.2],
  nagara: [162, 14.2],
  jpdd: [118, 10.8],
  essex: [260, 28],
  cvl: [190, 21.8],
  sodak: [207, 33],
  neworleans: [179, 18.8],
  brooklyn: [185, 18.9],
  fletcher: [115, 12],
  tn44: [190, 34.7],
  wv44: [190, 34.7],
  submarine: [95, 8.2],
  lst: [100, 15.2],
  cargo: [150, 21],
  jpcargo: [150, 20],
};

export const addSailingShip = createSailingShips(SHIP_SIZES);

/** 護衛の艦をまとめて置く。escorts は [形, 東, 北, 名前, id] の並びで、どれも heading の向きに distance 進む */
export function addEscorts(stage, pathTime, heading, distance, escorts) {
  return escorts.map(([model, x, y, name = null, id = null]) => {
    const isJapanese = /^jp|nagara|kongo|yamato|nagato|atago|myoko|mogami|shoho/.test(model);
    const labelHeight = /^(jpdd|fletcher)$/.test(model) ? 28 : 44;
    const options = (isJapanese ? japanese : american)({ name, labelHeight });
    return addSailingShip(stage, id, model, straightPath(x, y, heading, distance), pathTime, options);
  });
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
