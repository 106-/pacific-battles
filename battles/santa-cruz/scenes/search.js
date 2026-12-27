/* 夜明けの索敵。雲の上を飛ぶ2機のドーントレス */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';

export function buildSearch() {
  const stage = stages.search;
  trackedFlights.searchers = addFlight(
    stage,
    'sbd',
    [pos(1500, -1300, 760), pos(500, -500, 780), pos(-600, 300, 760), pos(-1800, 1150, 800)],
    86,
    99,
    {
      scale: 2,
      formation: [
        [0, 0, 0],
        [-34, 3, 34],
      ],
    },
  );
  addClouds(stage, [-2200, 1800, 420], {
    area: [9000, 90, 8000],
    count: 150,
    sizeFrom: 300,
    sizeTo: 900,
    opacity: 0.7,
    colA: '#e2b9a4',
    colB: '#e2b9a4',
  });
}
