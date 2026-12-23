/* 上空を通る編隊：雷撃のあいだの零戦と、帰投する攻撃隊 */
import { pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { stages } from '../../../shared/show/stage.js';

export function buildZeroPatrol() {
  for (let i = 0; i < 4; i++) {
    const course = [
      pos(-3200 + i * 300, -2600, 900),
      pos(-900, -600 + i * 200, 520),
      pos(900, 900, 480),
      pos(2600, 1900 - i * 300, 700),
      pos(1900, 3000, 900),
    ];
    const options = { scale: 2.2, formation: vFormation(3, 42, 4) };
    addFlight(stages.harbor, 'zero', course, 104 + i * 13, 120 + i * 13, options);
  }
}

export function buildReturnFlight() {
  for (let i = 0; i < 4; i++) {
    const course = [
      pos(-1500 + i * 400, -3000, 700),
      pos(-600 + i * 200, -200, 1000),
      pos(800, 2400, 1400),
      pos(2600, 6000, 1900),
    ];
    const options = { scale: 2.3, formation: vFormation(3, 46, 5) };
    addFlight(stages.harbor, i % 2 ? 'val' : 'zero', course, 243 + i * 2.4, 262 + i * 2.4, options);
  }
}
