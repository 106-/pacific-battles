/* 潜水艦の接触（浮上中） */
import { addClouds } from '../../../shared/show/attacks.js';
import { addShip, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSailingShip, american } from '../ships.js';

export function buildSubmarines() {
  const stage = stages.submarines;

  addSailingShip(
    stage,
    'DAR',
    'submarine',
    straightPath(-140, 0, 40, 170),
    [56, 66],
    american({ name: '潜水艦ダーター', labelHeight: 18, trailWidth: 0.9 }),
  );
  addSailingShip(
    stage,
    'DAC',
    'submarine',
    straightPath(-60, -120, 40, 170),
    [56, 66],
    american({ name: '潜水艦デイス', labelHeight: 18, trailWidth: 0.9 }),
  );
  for (const [x, y, model] of [
    [1500, 2300, 'atago'],
    [1050, 1950, 'atago'],
    [650, 1500, 'nagato'],
    [2100, 1700, 'yamato'],
  ])
    addShip(stage, null, model, { at: [x, y], heading: 40, length: 200 });

  addClouds(stage, [0, 3000, 1300], {
    area: [9000, 200, 6000],
    count: 60,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.7,
    colA: '#3a3a55',
    colB: '#3a3a55',
  });
}
