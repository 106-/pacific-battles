/* 雷撃隊の突入 */
import { DEG, mix, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, shootDown, torpedoAttack } from '../../../shared/show/attacks.js';
import { path, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addSailingShip, japanese } from '../ships.js';

export function buildTorpedoSquadrons() {
  const stage = stages.torpedoSquadrons;
  const period = [152, 196];

  const soryu = addSailingShip(
    stage,
    'SOB',
    'soryu0',
    path([-300, 1500], [260, 1560], [800, 1300], [1000, 820], [760, 420]),
    period,
    japanese({ name: '蒼龍', labelHeight: 50, sizeOf: 'soryu' }),
  );
  const kaga = addSailingShip(
    stage,
    'KGB',
    'kaga3',
    path([-900, -700], [-360, -800], [60, -1160], [120, -1700], [-160, -2100]),
    period,
    japanese({ name: '加賀', labelHeight: 54, sizeOf: 'kaga' }),
  );
  addSailingShip(
    stage,
    'AKB',
    'akagi3',
    path([-1900, 500], [-1300, 420], [-800, 180], [-700, -160]),
    period,
    japanese({ name: '赤城', labelHeight: 54, sizeOf: 'akagi' }),
  );
  const hiryu = addSailingShip(
    stage,
    'HIB',
    'hiryu0',
    path([-1500, 3000], [-900, 3100], [-300, 2900], [200, 2450], [700, 2300]),
    period,
    japanese({ name: '飛龍', labelHeight: 50, sizeOf: 'hiryu' }),
  );
  addEscorts(period, stage, [
    ['kongo', -300, 300, 4, 600, '戦艦 霧島'],
    ['nagara', 1500, 200, 20, 600],
    ['jpdd', 1300, 1500, 60, 500],
    ['jpdd', 400, -300, 0, 600],
    ['jpdd', -1100, 1500, 10, 600],
    ['tone', 900, 2500, 10, 700],
  ]);

  // 第8雷撃隊：15機
  const target = positionOn(soryu, 166);

  /** 蒼龍から見た攻撃隊の位置 */
  const approach = (distance, left, height) => pos(target.x + distance, -target.z - distance * 0.18 + left, height);

  for (let i = 0; i < 14; i++) {
    const left = ((i % 7) - 3) * 66 + (i > 6 ? 30 : 0);
    const start = 4600 + (i > 6 ? 170 : 0);
    const t1 = 160.6 + i * 0.47;
    const end = start - ((t1 - 152) / 15.6) * 4100;

    shootDown(
      stage,
      'tbd',
      [
        approach(start, left, 190),
        approach(mix(start, end, 0.5), left * 0.9, 80),
        approach(mix(start, end, 0.8), left * 0.85 + 12, 44),
        approach(end, left * 0.8 + (((i * 37) % 60) - 30), 0),
      ],
      152,
      t1,
      { burnFrom: 0.86 - (i % 4) * 0.03 },
    );
  }

  trackedFlights.torpedoEight = addFlight(
    stage,
    'tbd',
    [
      approach(4600, 20, 190),
      approach(2600, 20, 70),
      approach(1300, 14, 34),
      approach(620, 8, 30),
      approach(90, -40, 44),
      approach(-500, -160, 70),
      approach(-980, -330, 0),
    ],
    152,
    172.4,
    { scale: 2.2, dropAt: 166.2, typeAfterDrop: 'tbdN' },
  );

  addTorpedoTrack(stage, approach(560, 8, 0), approach(-900, 70, 0), 166.4, 175, 6, 9);

  for (let i = 0; i < 5; i++)
    addFlight(
      stage,
      'zero',
      [
        approach(3400 - i * 380, -900 + i * 200, 900),
        approach(2700 - i * 380, -300 + i * 110, 300),
        approach(1900 - i * 360, 60 + i * 40, 70),
        approach(900 - i * 300, 300 - i * 70, 140),
        approach(-300, 900 - i * 300, 620),
      ],
      155.4 + i * 1.5,
      163 + i * 1.5,
      { scale: 2.2, formation: vFormation(2, 60, 5) },
    );

  // 第6雷撃隊：14機が加賀へ
  for (let i = 0; i < 5; i++)
    torpedoAttack(stage, 'tbd', kaga, [190, -180, 230, -230, 280][i], (i < 3 ? -150 : 28) + i * 7, 172.2 + i * 0.8, {
      miss: true,
      lane: (i % 3) - 1,
      distance: 760,
      run: 6,
    });
  for (let i = 0; i < 9; i++) {
    const target = positionOn(kaga, 172);
    const angle = (i < 5 ? -146 : 34) * DEG + (i % 5) * 0.12;
    const at = (distance, height) =>
      pos(target.x + Math.cos(angle) * distance, -target.z + Math.sin(angle) * distance, height);
    const t1 = 168.8 + i * 0.62;
    shootDown(stage, 'tbd', [at(3300, 240), at(2300, 100), at(1600, 50), at(1150 - i * 52, 0)], t1 - 6.4, t1, {
      burnFrom: 0.74,
    });
  }

  // 第3雷撃隊とワイルドキャット
  for (let i = 0; i < 8; i++) {
    const target = positionOn(hiryu, 180);
    const angle = (-32 + i * 6) * DEG;
    const at = (distance, height) =>
      pos(target.x + Math.cos(angle) * distance, -target.z + Math.sin(angle) * distance, height);
    const t1 = 177 + i * 0.74;
    shootDown(stage, 'tbd', [at(3600, 280), at(2600, 120), at(1800, 60), at(1250 - i * 60, 0)], t1 - 7, t1, {
      burnFrom: 0.7,
    });
  }
  torpedoAttack(stage, 'tbd', hiryu, 190, -24, 181.6, { miss: true, distance: 780, run: 6 });
  torpedoAttack(stage, 'tbd', hiryu, -200, 6, 182.4, { miss: true, distance: 780, run: 6 });

  addFlight(
    stage,
    'f4f',
    [
      pos(3600, 1200, 1200),
      pos(2700, 1600, 900),
      pos(2000, 2000, 700),
      pos(1700, 2700, 900),
      pos(2300, 3000, 1100),
      pos(2900, 2300, 900),
    ],
    172,
    186,
    { scale: 2.2, formation: vFormation(3, 60, 5) },
  );
  addFlight(
    stage,
    'zero',
    [pos(3900, 1100, 1400), pos(2900, 1500, 1050), pos(2150, 1850, 760), pos(1650, 2500, 760), pos(1200, 2000, 320)],
    172.6,
    184.6,
    { scale: 2.2, formation: vFormation(4, 56, 5) },
  );
  for (let i = 0; i < 3; i++)
    addFlight(
      stage,
      'zero',
      [
        pos(-600 + i * 300, -2300, 700),
        pos(0, -1500 + i * 90, 260),
        pos(700, -900, 90),
        pos(1500, -300 + i * 140, 120),
        pos(2100, 900, 340),
      ],
      164 + i * 2.4,
      174 + i * 2.4,
      { scale: 2.2, formation: vFormation(3, 56, 5) },
    );

  addAntiAirGuns(stage, [
    [soryu, 158, 170, 30],
    [kaga, 166, 178, 36],
    [hiryu, 176, 186, 34],
  ]);
  addFlak(stage, [900, 700, 420], { t0: 158, t1: 186, count: 240, area: [1700, 200, 1500] });

  addClouds(stage, [0, 1500, 1700], {
    area: [13000, 160, 10000],
    count: 110,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.8,
    colA: '#e8e2d8',
    colB: '#e8e2d8',
  });
}
