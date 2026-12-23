/* 小沢艦隊の全景。9隻の空母がそろって進む */
import { DEG } from '../../../shared/math.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addEscorts, addSailingShip, deckRows, japanese, parkPlanes } from '../ships.js';

const PERIOD = [60, 126];
const HEADING = 20;
const DISTANCE = 900;

/** 先頭の大鳳から、右へ right、後ろへ back 離れた [東, 北] */
const inFormation = (right, back) => {
  const cos = Math.cos(HEADING * DEG);
  const sin = Math.sin(HEADING * DEG);
  return [right * sin - back * cos, -right * cos - back * sin];
};

export function buildOzawaFleet() {
  const stage = stages.ozawa;
  const addCarrier = (id, model, name, right, back, labelHeight = 46) =>
    addSailingShip(
      stage,
      id,
      model,
      straightPath(...inFormation(right, back), HEADING, DISTANCE),
      PERIOD,
      japanese({ name, labelHeight, sizeOf: model.replace(/0$/, '') }),
    );

  const taiho = addCarrier('TH0', 'taiho', '旗艦 大鳳', 0, 0);
  const shokaku = addCarrier('SK0', 'shokaku0', '翔鶴', -640, 620);
  const zuikaku = addCarrier('ZK0', 'shokaku0', '瑞鶴', 640, 620);
  const junyo = addCarrier('JN0', 'hiyo', '隼鷹', -300, 1900);
  const hiyo = addCarrier('HY0', 'hiyo', '飛鷹', 420, 1960);
  addCarrier('RY0', 'shoho', '龍鳳', 60, 2550);
  addCarrier('CT0', 'shoho', '千歳', -1300, -900);
  addCarrier('CD0', 'shoho', '千代田', -700, -1500);
  addCarrier('ZH0', 'shoho', '瑞鳳', -1750, -1700);

  parkPlanes(taiho, 'jillT', deckRows(8, -62));
  parkPlanes(taiho, 'judy', deckRows(8, -14));
  parkPlanes(shokaku, 'jillT', deckRows(8, -58));
  parkPlanes(shokaku, 'zero52', deckRows(8, -12));
  parkPlanes(zuikaku, 'judy', deckRows(8, -58));
  parkPlanes(zuikaku, 'zero52', deckRows(8, -12));
  parkPlanes(junyo, 'judy', deckRows(8, -40));
  parkPlanes(hiyo, 'zero52', deckRows(8, -40));

  addEscorts(
    stage,
    PERIOD,
    HEADING,
    DISTANCE,
    [
      ['myoko', 330, -420, '妙高'],
      ['myoko', -330, -420, '羽黒'],
      ['nagara', 0, 1100, '矢矧'],
      ['nagato', 1050, 2200, '長門'],
      ['yamato', -1050, -2250, '大和'],
      ['yamato', -2150, -900, '武蔵'],
      ['atago', -300, -2100],
      ['jpdd', 0, -900],
      ['jpdd', 1000, -100],
      ['jpdd', -1050, 150],
      ['jpdd', 1150, 1000],
      ['jpdd', -1150, 1150],
      ['jpdd', -760, 2500],
      ['jpdd', 700, 2850],
    ].map(([model, right, back, name]) => [model, ...inFormation(right, back), name]),
  );

  addClouds(stage, [1500, 3500, 1700], {
    area: [15000, 260, 11000],
    count: 110,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.7,
    colA: '#d8c2ae',
    colB: '#d8c2ae',
  });
}
