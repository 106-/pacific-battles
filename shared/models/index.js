/* 形の一覧。使うときに初めて作るので、作品に出てこない艦の計算はしない */
import * as americanAircraft from './american-aircraft.js';
import * as americanBattleships from './american-battleships.js';
import * as americanCarriers from './american-carriers.js';
import * as americanCruisers from './american-cruisers.js';
import * as auxiliaries from './auxiliaries.js';
import { NAVY_BLUE, SEA_BLUE } from './colors.js';
import { akizuki, destroyer, fourStackDestroyer, simsHalves } from './destroyers.js';
import { ModelBuilder } from './geometry.js';
import * as japaneseAircraft from './japanese-aircraft.js';
import * as japaneseBattleships from './japanese-battleships.js';
import { hiyo, taiho } from './japanese-carriers-1944.js';
import { burntCarrier, carrier, JAPANESE_CARRIERS, shoho } from './japanese-carriers.js';
import * as japaneseCruisers from './japanese-cruisers.js';

const { battleship, arizona } = americanBattleships;
const { yorktown } = americanCarriers;
const { submarine } = auxiliaries;

/** 前後に分かれた艦を1度だけ作る */
const once = (build) => {
  let result;
  return () => (result ??= build());
};
const sims = once(simsHalves);
const maya = once(japaneseCruisers.mayaHalves);

const carriers = {};
for (const [name, spec] of Object.entries(JAPANESE_CARRIERS)) {
  carriers[name] = () => carrier(spec);
  carriers[name + '0'] = () => carrier({ ...spec, parkedPlanes: 0 }); // 飛行甲板に機体なし
  carriers[name + '3'] = () => carrier({ ...spec, parkedPlanes: 3 }); // 3機だけ
}

/** {名前: () => ({solid, lines})} */
export const shipModels = {
  ...carriers,
  hiryuD: () => burntCarrier(JAPANESE_CARRIERS.hiryu, 46, 97),
  zuikaku44: () =>
    carrier({ ...JAPANESE_CARRIERS.shokaku, hasCamouflage: true, deckColor: '#5f6d47', parkedPlanes: 0 }),
  shoho: () => shoho().build(),
  zuiho44: () => shoho({ hasCamouflage: true, color: '#5c6a58' }).build(),
  taiho: () => taiho(),
  taihoB: () => taiho({ isExploded: true }),
  hiyo,

  yamato: japaneseBattleships.yamato,
  nagato: japaneseBattleships.nagato,
  kongo: japaneseBattleships.kongo,
  fuso: japaneseBattleships.fuso,
  ise: japaneseBattleships.ise,

  myoko: japaneseCruisers.myoko,
  aoba: japaneseCruisers.aoba,
  atago: japaneseCruisers.atago,
  tone: japaneseCruisers.tone,
  mogami: japaneseCruisers.mogami,
  nagara: japaneseCruisers.nagara,
  agano: japaneseCruisers.agano,
  mikuma: () => japaneseCruisers.mikumaClass(),
  mogB: japaneseCruisers.mogamiWithoutBow,
  mayaA: () => maya()[0],
  mayaB: () => maya()[1],

  lexington: () => americanCarriers.lexington().build(),
  yorktown: () => yorktown().build(),
  york0: () => yorktown({ parkedPlanes: 0 }).build(),
  essex: americanCarriers.essex,
  cvl: americanCarriers.princeton,
  cve: americanCarriers.escortCarrier,

  nevada: () => battleship(americanBattleships.nevada),
  oklahoma: () => battleship(americanBattleships.oklahoma),
  pennsylvania: () => battleship({ ...arizona, hasAwning: false }),
  arizonaMain: () => battleship({ ...arizona, isSplit: true }, 'main'),
  arizonaFore: () => battleship({ ...arizona, isSplit: true }, 'fore'),
  tennessee: () => battleship(americanBattleships.tennessee),
  colorado: () => battleship(americanBattleships.colorado),
  wv44: americanBattleships.wv44,
  tn44: americanBattleships.tn44,
  sodak: americanBattleships.southDakota,
  washington: americanBattleships.northCarolina,
  utah: americanBattleships.utah,

  brooklyn: americanCruisers.brooklyn,
  neworleans: americanCruisers.newOrleans,
  usca: americanCruisers.newOrleans,
  omaha: americanCruisers.omaha,
  atlanta: americanCruisers.atlanta,
  australia: americanCruisers.australia,

  destroyer: () => destroyer(),
  destroyer1: () => destroyer({ hasOneFunnel: true }),
  ddus: () => destroyer({ hasOneFunnel: true, color: SEA_BLUE }),
  ddus2: () => destroyer({ color: SEA_BLUE }),
  simsA: () => sims()[0],
  simsB: () => sims()[1],
  shawAft: () => destroyer({}, 'aft'),
  shawBow: () => destroyer({}, 'bow'),
  jpdd: () => destroyer({ isJapanese: true, length: 118, beam: 10.8, color: '#67727a' }),
  akizuki,
  fletcher: () => destroyer({ hasFlushDeck: true, length: 114.7, beam: 12, color: NAVY_BLUE }),
  de: () =>
    destroyer({ hasFlushDeck: true, hasOneFunnel: true, isEscort: true, length: 93.3, beam: 11.2, color: NAVY_BLUE }),
  fourstack: fourStackDestroyer,

  submarine: () => submarine(),
  i168: () => submarine(104, 0),
  midget: auxiliaries.midgetSubmarine,
  ptboat: auxiliaries.torpedoBoat,
  lcvp: auxiliaries.landingCraft,
  lst: auxiliaries.landingShip,
  lvt: auxiliaries.amphibiousTractor,

  vestal: auxiliaries.vestal,
  tender: auxiliaries.destroyerTender,
  curtiss: auxiliaries.curtiss,
  cargo: auxiliaries.cargo,
  neosho: auxiliaries.neosho,
  solace: auxiliaries.solace,
  oglala: auxiliaries.oglala,
  floatdock: auxiliaries.floatingDock,
  jpcargo: auxiliaries.japaneseTransport,
  jpmine: auxiliaries.japaneseMinelayer,
};

const aircraft = (addParts, options) => () => {
  const g = new ModelBuilder();
  addParts(g, options);
  return g.build().solid;
};

/** {名前: () => 形}。末尾の N は投下後、T は魚雷、B は爆弾を積んだ姿 */
export const aircraftModels = {
  kateT: aircraft(japaneseAircraft.kate, { load: 'torp' }),
  kateB: aircraft(japaneseAircraft.kate, { load: 'bomb' }),
  kateN: aircraft(japaneseAircraft.kate),
  val: aircraft(japaneseAircraft.val),
  valN: aircraft(japaneseAircraft.val, { noBombs: true }),
  zero: aircraft(japaneseAircraft.zero),
  zeroB: aircraft(japaneseAircraft.zeroB),
  zero52: aircraft(japaneseAircraft.zeroB, { load: 'tank' }),
  zero52N: aircraft(japaneseAircraft.zeroB, { load: 'none' }),
  jillT: aircraft(japaneseAircraft.jill, { load: 'torp' }),
  jillN: aircraft(japaneseAircraft.jill),
  judy: aircraft(japaneseAircraft.judy),
  betty: aircraft(japaneseAircraft.betty),

  sbd: aircraft(americanAircraft.sbd, { load: 1 }),
  sbdN: aircraft(americanAircraft.sbd),
  tbd: aircraft(americanAircraft.tbd, { load: 1 }),
  tbdN: aircraft(americanAircraft.tbd),
  f4f: aircraft(americanAircraft.f4f),
  f6f: aircraft(americanAircraft.f6f),
  f4u: aircraft(americanAircraft.f4u),
  sb2c: aircraft(americanAircraft.sb2c, { load: 1 }),
  sb2cN: aircraft(americanAircraft.sb2c),
  tbf: aircraft(americanAircraft.tbf, { load: 1 }),
  tbfN: aircraft(americanAircraft.tbf),
  tbf42: aircraft(americanAircraft.tbf42, { load: 1 }),
  tbf42N: aircraft(americanAircraft.tbf42),
  pby: aircraft(americanAircraft.pby),
  b17: aircraft(americanAircraft.b17),
  b26: aircraft(americanAircraft.b26),
  b29: aircraft(americanAircraft.b29),
};
