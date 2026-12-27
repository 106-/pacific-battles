/* 引き揚げる日本の空母。飛行隊の減った瑞鶴と、傷ついた翔鶴、瑞鳳 */
import { trackedFlights } from '../../../shared/show/aircraft.js';
import { burnShip } from '../../../shared/show/fires.js';
import { stages } from '../../../shared/show/stage.js';
import { addDeckWound, addSkyClouds } from '../attack-parts.js';
import { addFleet, deckRows, landOn, MAIN_BODY, parkPlanes } from '../ships.js';

export function buildReturning() {
  const stage = stages.returning;
  const {
    SK: shokaku,
    ZK: zuikaku,
    ZH: zuiho,
  } = addFleet(stage, '5', MAIN_BODY, {
    heading: 150,
    distance: 420,
    period: [484, 520],
    without: ['KU'],
    options: { SK: { wakeStrength: () => 0.6 } },
  });
  trackedFlights.lastLanding = landOn(zuikaku, 'zero', 493.2, { until: 9 });
  landOn(zuikaku, 'valN', 499.4, { until: 20 });
  parkPlanes(zuikaku, 'zero', deckRows(3, 92));
  parkPlanes(zuikaku, 'valN', deckRows(2, 62));

  addDeckWound(shokaku, -54, [30, 20], 0, 4);
  addDeckWound(shokaku, -86, [28, 18], 0, 9);
  addDeckWound(shokaku, -26, [20, 16], 0, 12);
  burnShip(shokaku, {
    t0: 480,
    t1: 520,
    at: [-66, 0, 18],
    smoke: 0.5,
    fire: 0,
    heat: 0,
    colA: '#6d6a66',
    colB: '#45423f',
  });
  addDeckWound(zuiho, -68, [30, 16], 0);
  addSkyClouds(stage, [-2600, 4400]);
}
