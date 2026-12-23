/* 夕方の瑞鶴に戻るわずかな機と、海戦のあとの空の飛行甲板 */
import { createRandom, pos } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { addFlight, trackedFlights } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { addEscorts, addSailingShip, DECK_HEIGHTS, japanese, landOn } from '../ships.js';

export function buildZuikaku() {
  const stage = stages.zuikaku;
  const period = [306, 434];
  const heading = 150;
  const distance = 1700;

  const zuikaku = addSailingShip(
    stage,
    'ZKK',
    'shokaku0',
    straightPath(0, 0, heading, distance),
    period,
    japanese({ name: '空母瑞鶴', sizeOf: 'shokaku' }),
  );
  trackedFlights.returning = landOn(zuikaku, 'judy', 317.6, { until: 5 });
  // 続いて戻るのは、傷ついた数機だけ
  addFlight(
    stage,
    'zero52N',
    [pos(3600, -2600, 420), pos(2300, -1500, 330), pos(900, -700, 260), pos(-700, -200, 240)],
    311,
    325,
    {
      scale: 1.8,
      formation: [
        [0, 0, 0],
        [-190, 8, 120],
      ],
    },
  );
  addFlight(
    stage,
    'jillN',
    [pos(4300, -2300, 520), pos(2900, -1300, 430), pos(1500, -500, 350), pos(-300, 200, 300)],
    312,
    326,
    { scale: 1.8 },
  );

  addDeckCrew(zuikaku);
  addEscorts(stage, period, heading, distance, [
    ['myoko', 200, -820, '妙高'],
    ['jpdd', 600, 480],
    ['jpdd', -650, 620],
    ['jpdd', -760, -420],
  ]);
  addClouds(stage, [-1500, 3500, 1500], {
    area: [15000, 240, 11000],
    count: 120,
    sizeFrom: 700,
    sizeTo: 2000,
    opacity: 0.7,
    colA: '#c9beb2',
    colB: '#c9beb2',
  });
}

/** 甲板に立つ整備員。帰る機を待つ人々 */
function addDeckCrew(ship) {
  const crew = new ModelBuilder();
  const random = createRandom(9);
  for (let i = 0; i < 46; i++) {
    const forward = 26 + random() * 34;
    const starboard = 6.5 + random() * 3.4;
    crew.box(forward, DECK_HEIGHTS.shokaku, starboard, 0.5, 1.7, 0.5, i % 3 ? '#d6d1c0' : '#6b705c');
  }
  const mesh = new THREE.Mesh(crew.build().solid, shipMaterial);
  mesh.castShadow = true;
  ship.body.add(mesh);
}
