/* レイテ上陸 */
import { clamp, pos } from '../../../shared/math.js';
import { addFlight, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds, explode } from '../../../shared/show/attacks.js';
import { addShip, addWake, path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { fireSalvo, random } from '../gunfire.js';
import { american } from '../ships.js';
import { groundHeight, shoreDistance } from '../world/coast.js';

export function buildLanding() {
  const stage = stages.landing;

  /** 戦車揚陸艦が乗り上げる y。上陸用舟艇はここを避ける */
  const LANDING_SHIP_LANES = [-1340, -1020, -380, -60];

  /** 緯線 y に沿って沖から進み、陸に着くところの x */
  const findShore = (y) => {
    let x = -2700;
    while (x > -9000 && shoreDistance(x, y, 'beach') <= 0) x -= 8;
    return x + 8;
  };
  const addBattleship = (id, model, name, x, y) =>
    addShip(stage, id, model, american({ name, at: [x, y], heading: 88, length: 190, calm: true, labelHeight: 52 }));

  const battleships = [
    addBattleship('WV0', 'wv44', 'ウェストバージニア', -2300, -1250),
    addBattleship('MD0', 'colorado', 'メリーランド', -2200, -720),
    addBattleship('PA0', 'pennsylvania', 'ペンシルベニア', -2260, -180),
    addBattleship('TN0', 'tn44', 'テネシー', -2150, 360),
    addBattleship('CA0', 'tn44', 'カリフォルニア', -2240, 900),
  ];

  [
    [-900, -1500, 80],
    [-780, -700, 95],
    [-860, 200, 84],
    [-700, 900, 90],
    [-200, -1100, 88],
    [-150, -200, 92],
  ].forEach(([x, y, heading], i) =>
    addShip(
      stage,
      i ? null : 'TRA',
      'cargo',
      american({ name: i ? null : '輸送船団', at: [x, y], heading, length: 150, calm: true }),
    ),
  );
  LANDING_SHIP_LANES.forEach((y, i) => {
    const x = findShore(y);

    const landingShip = addShip(
      stage,
      i === 1 ? 'LST' : null,
      'lst',
      american({
        name: i === 1 ? '戦車揚陸艦' : null,
        length: 100,
        calm: true,
        labelHeight: 26,
        path: path([-1500, y - 60], [-3000, y - 20], [x + 44, y]),
        pathTime: [14, 33.5 + i * 0.7],
        turn: 0,
      }),
    );
    addWake(landingShip, 100, 15, 1.3);
    landingShip.wakeStrength = (time) => clamp((33 + i * 0.7 - time) * 0.6);
  });
  for (let wave = 0; wave < 4; wave++)
    for (let i = 0; i < 11; i++) {
      const y = -1500 + i * 165 + wave * 36;
      if (LANDING_SHIP_LANES.some((lane) => Math.abs(y - lane) < 44)) continue;
      const x = findShore(y);
      const beachedAt = 30.5 + wave * 3.1 + (i % 3) * 0.25;

      const landingCraft = addShip(stage, wave === 1 && i === 5 ? 'LCV' : null, 'lcvp', {
        name: wave === 1 && i === 5 ? '上陸用舟艇' : null,
        side: 'us',
        labelHeight: 6,
        length: 11,
        calm: true,
        path: path([-2560 + wave * 30, y], [-3700, y + (i % 2) * 14], [x + 5, y]),
        pathTime: [beachedAt - 15.5, beachedAt],
        turn: 0,
      });
      addWake(landingCraft, 11, 3.4, 3.4);
      landingCraft.wakeStrength = (time) => clamp((beachedAt - time) * 1.5);
    }

  battleships.forEach((ship, k) => {
    for (let j = 0; j < 10; j++) {
      const t = 24.6 + j * 1.75 + k * 0.33;
      const y = -ship.home.z * 0.9;
      const x = findShore(y) - 260 - random() * 700;
      const target = pos(x, y + (random() - 0.5) * 500);
      target.setY(groundHeight(x, -target.z, 'beach'));

      fireSalvo(stage, ship, target, t, {
        shells: 6,
        flightTime: 2,
        apex: 260,
        flashSize: 85,
        scatter: 160,
        strength: 0.6,
      });
      if (j < 9)
        explode(stage, target.clone().setY(target.y + 8), t + 2.1, 1.5, {
          colA: '#5a4c3c',
          colB: '#2e261d',
          heat: 1.4,
        });
    }
  });

  for (let i = 0; i < 9; i++) {
    const y = -1650 + i * 290;
    const x = findShore(y) - 240 - ((i * 173) % 620);
    addSmoke(stage, pos(x, y, groundHeight(x, y, 'beach') + 4), 22 + i * 0.7, 300, 1.5 + (i % 3) * 0.5, {
      count: 150,
      life: 15,
      wind: [-10, 0, 5],
    });
  }

  for (let i = 0; i < 4; i++)
    addFlight(
      stage,
      ['f6f', 'sb2cN', 'f6f', 'tbfN'][i],
      [
        pos(3000, -2600 + i * 700, 900),
        pos(-1500, -1500 + i * 620, 620),
        pos(-4600, -900 + i * 500, 330),
        pos(-7600, -300 + i * 500, 700),
        pos(-10500, 900, 1300),
      ],
      24 + i * 3.2,
      40 + i * 3.2,
      { scale: 2.2, formation: vFormation(5, 46, 3) },
    );

  addClouds(stage, [-6000, 2000, 2300], {
    area: [15000, 240, 12000],
    count: 80,
    sizeFrom: 900,
    sizeTo: 2200,
    opacity: 0.6,
  });
}
