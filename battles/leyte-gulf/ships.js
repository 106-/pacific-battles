/* レイテ沖海戦の艦の大きさと、名札の既定値 */
import { createSailingShips, sideDefaults } from '../../shared/show/ships.js';

export const american = sideDefaults('us', 44);
export const japanese = sideDefaults('jp', 46);

/** [全長, 幅]（メートル） */
const SHIP_SIZES = {
  yamato: [263, 38.9],
  nagato: [225, 34.6],
  kongo: [222, 31],
  fuso: [213, 33],
  ise: [220, 34],
  atago: [204, 20.7],
  myoko: [204, 19.5],
  tone: [202, 19.4],
  mogami: [201, 20.2],
  aoba: [185, 17.6],
  jpdd: [118, 10.8],
  fletcher: [115, 12],
  de: [93, 11.2],
  cve: [156, 19.9],
  cvl: [190, 21.8],
  essex: [260, 28],
  zuikaku44: [257, 26],
  zuiho44: [205, 18.2],
  neworleans: [179, 18.8],
  brooklyn: [185, 18.9],
  wv44: [190, 34.7],
  tn44: [190, 34.7],
  colorado: [190, 29.8],
  pennsylvania: [185, 32.4],
  ptboat: [24.4, 6.3],
  lcvp: [11, 3.2],
  submarine: [93, 8.2],
  lst: [100, 15.2],
  cargo: [150, 21],
};

export const addSailingShip = createSailingShips(SHIP_SIZES);
