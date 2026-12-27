/* 戦いの前：ホーネット、南下する日本艦隊、合流する米空母 */
import { stages } from '../../../shared/show/stage.js';
import { addSkyClouds } from '../attack-parts.js';
import { addFleet, deckRows, ENTERPRISE_FORCE, HORNET_FORCE, MAIN_BODY, parkPlanes, takeOff } from '../ships.js';

export function buildMarch() {
  buildHornetAlone();
  buildMainBody();
  buildJunyoCruise();
  buildVanguard();
  buildRendezvous();
}

function buildHornetAlone() {
  const stage = stages.lone;
  const { HO: hornet } = addFleet(stage, '0', HORNET_FORCE, { heading: 60, distance: 200, period: [16, 28] });
  parkPlanes(hornet, 'sbdN', deckRows(10, -40));
  parkPlanes(hornet, 'f4f', deckRows(6, 30));
  addSkyClouds(stage, [0, 3600]);
}

function buildMainBody() {
  const stage = stages.nagumo;
  const fleet = addFleet(stage, '0', MAIN_BODY, { heading: 300, distance: 220, period: [34, 46] });
  parkPlanes(fleet.SK, 'zero', deckRows(8, 0));
  parkPlanes(fleet.SK, 'kateN', deckRows(8, -50));
  parkPlanes(fleet.ZK, 'zero', deckRows(8, 0));
  parkPlanes(fleet.ZK, 'valN', deckRows(8, -50));
  addSkyClouds(stage, [2500, -4200]);
}

function buildJunyoCruise() {
  const stage = stages.junyoCruise;
  const heading = 285;
  const members = {
    JY: ['hiyo', 0, 0, '空母 隼鷹'],
    KG: ['kongo', -700, 820, '戦艦 金剛'],
    HR: ['kongo', -1300, 360, '戦艦 榛名'],
    AT: ['atago', 900, -620, '重巡 愛宕'],
    J1: ['jpdd', 700, 460],
    J2: ['jpdd', -200, -900],
  };
  addFleet(stage, '0', members, { heading, distance: 200, period: [41, 53] });
  addSkyClouds(stage, [2000, -4000]);
}

/** 前衛。ほんとうは数十キロにわたって横に並んだ */
function buildVanguard() {
  const stage = stages.vanguard;
  const members = {
    HE: ['kongo', 0, 0, '戦艦 比叡'],
    KR: ['kongo', -60, 900, '戦艦 霧島'],
    TN: ['tone', 40, -1000, '重巡 利根'],
    CM: ['tone', -20, -2000, '重巡 筑摩'],
    SZ: ['mogami', 30, 1900, '重巡 鈴谷'],
    NG: ['nagara', 900, 460, '軽巡 長良'],
    J1: ['jpdd', 700, -520],
    J2: ['jpdd', 720, 1420],
    J3: ['jpdd', 680, -1500],
  };
  addFleet(stage, '0', members, { heading: 300, distance: 240, period: [46, 60] });
  addSkyClouds(stage, [2500, -4600]);
}

function buildRendezvous() {
  const stage = stages.rendezvous;
  const period = [58, 78];
  const { HO: hornet } = addFleet(stage, '1', HORNET_FORCE, {
    at: [0, 0],
    heading: 20,
    distance: 300,
    period,
    without: ['U2'],
  });
  const { EN: enterprise } = addFleet(stage, '1E', ENTERPRISE_FORCE, {
    at: [700, 2300],
    heading: 20,
    distance: 300,
    period,
    without: ['U4'],
  });
  parkPlanes(hornet, 'sbdN', deckRows(10, -40));
  parkPlanes(enterprise, 'sbdN', deckRows(8, -46));
  parkPlanes(enterprise, 'f4f', deckRows(8, 34));
  for (let i = 0; i < 4; i++) takeOff(hornet, 'f4f', 66.6 + i * 1.8, { drift: i % 2 ? 70 : -80 });
  addSkyClouds(stage, [-1500, 5200]);
}
