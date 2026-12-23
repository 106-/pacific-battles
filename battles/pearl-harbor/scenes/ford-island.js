/* フォード島とヒッカム飛行場への急降下爆撃 */
import { pos } from '../../../shared/math.js';
import { addFlight, dropBomb } from '../../../shared/show/aircraft.js';
import { explode } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fromFordIsland } from '../geography.js';

export function buildFordIsland() {
  const stage = stages.harbor;
  // フォード島の格納庫
  for (let i = 0; i < 9; i++) {
    const [x, y] = fromFordIsland(-1010 + (i % 5) * 125, -290 - (i % 5) * 42);
    const releasedAt = 98.6 + i * 1.05;
    const hitAt = releasedAt + 0.55;
    const course = [
      pos(-2600 + i * 60, 4300, 2700),
      pos(-1500 + i * 40, 2100, 1900),
      pos(-900, 600, 1000),
      pos(x - 120, y + 260, 420),
      pos(x + 30, y - 120, 190),
      pos(x + 300, y - 900, 120),
      pos(x + 700, y - 2600, 420),
    ];
    addFlight(stage, 'val', course, releasedAt - 5.6, releasedAt + 4.6, { scale: 2.3 });
    dropBomb(stage, pos(x - 105, y + 230, 390), pos(x, y, 14), hitAt - 1, hitAt);
    explode(stage, pos(x, y, 10), hitAt, 0.95);
    if (i % 2 === 0) {
      addSmoke(stage, pos(x, y, 14), hitAt, 300, 1.05);
      addFire(stage, pos(x, y, 12), hitAt, 300, 1.5);
    }
  }

  // ヒッカム飛行場
  for (let i = 0; i < 4; i++) {
    const [x, y] = [620 + i * 190, -3180 + i * 150];
    addSmoke(stage, pos(x, y, 10), 100 + i * 2, 300, 2, { count: 110, life: 15 });
    explode(stage, pos(x, y, 8), 100 + i * 2.2, 1.2);
  }

  // 島の南端に駐機していた飛行艇
  for (let i = 0; i < 4; i++) {
    const position = pos(...fromFordIsland(-1120 + i * 62, -90 - i * 36, 8));
    addSmoke(stage, position, 104 + i, 300, 0.55, { count: 90 });
    addFire(stage, position, 104 + i, 300, 0.8);
  }
}
