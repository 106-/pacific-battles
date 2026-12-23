/* サイパン上陸と、のちに島から飛び立つB-29 */
import { clamp, pos } from '../../../shared/math.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds, explode } from '../../../shared/show/attacks.js';
import { addShip, addWake, path } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addFire, addSmoke, addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { fireSalvo, random } from '../gunfire.js';
import { american } from '../ships.js';
import { groundHeight, shoreDistance } from '../world/coast.js';

const LANDING_ENDS = 60;

/** 緯線 y に沿って沖から東へ進み、陸に着くところの x */
const findShore = (y) => {
  let x = -7400;
  while (x < 0 && shoreDistance(x, y, 'saipan') <= 0) x += 8;
  return x - 8;
};

export function buildSaipan() {
  const stage = stages.saipan;
  const beforeLanding = { visibleDuring: [-1, 100] };

  const addBattleship = (id, model, name, x, y) =>
    addShip(
      stage,
      id,
      model,
      american({ name, at: [x, y], heading: 88, length: 190, calm: true, labelHeight: 52, ...beforeLanding }),
    );
  const battleships = [
    addBattleship('TEN', 'tn44', 'テネシー', -6500, -3100),
    addBattleship('CAL', 'tn44', 'カリフォルニア', -6700, -2300),
    addBattleship('MRY', 'colorado', 'メリーランド', -6450, -1500),
  ];
  [
    [-7500, -3500, 'lst'],
    [-7700, -3000, 'lst'],
    [-7450, -2600, 'lst'],
    [-7650, -2000, 'lst'],
    [-8500, -3300, 'cargo'],
    [-8700, -2500, 'cargo'],
    [-8400, -1600, 'cargo'],
    [-5900, -3900, 'fletcher'],
    [-5700, -700, 'fletcher'],
  ].forEach(([x, y, model], i) =>
    addShip(
      stage,
      i === 5 ? 'TRS' : null,
      model,
      american({
        name: i === 5 ? '輸送船団' : null,
        at: [x, y],
        heading: 70 + ((i * 17) % 40),
        length: model === 'lst' ? 100 : 150,
        calm: true,
        ...beforeLanding,
      }),
    ),
  );

  buildLandingWaves(stage, beforeLanding);
  buildBombardment(stage, battleships);
  buildAirSupport(stage);
  buildSuperfortresses(stage);

  addClouds(stage, [1500, 3000, 2600], {
    area: [16000, 260, 14000],
    count: 90,
    sizeFrom: 900,
    sizeTo: 2300,
    opacity: 0.55,
  });
}

/** 水陸両用車の波。礁を越えて浜に上がる */
function buildLandingWaves(stage, visibility) {
  for (let wave = 0; wave < 4; wave++)
    for (let i = 0; i < 20; i++) {
      const y = -3700 + i * 92 + (wave % 2) * 46;
      const x = findShore(y);
      const beachedAt = 43.4 + wave * 3 + (i % 3) * 0.3;
      const isTracked = wave === 1 && i === 9;

      const tractor = addShip(stage, isTracked ? 'LVT' : null, 'lvt', {
        name: isTracked ? '水陸両用車（LVT）' : null,
        side: 'us',
        labelHeight: 6,
        length: 8,
        calm: true,
        path: path([x - 1900, y], [x - 900, y + (i % 2) * 16], [x + 10, y]),
        pathTime: [beachedAt - 16, beachedAt],
        turn: 0,
        ...visibility,
      });
      tractor.node.scale.setScalar(1.6);
      addWake(tractor, 8, 3.2, 3.4);
      tractor.wakeStrength = (time) => clamp((beachedAt - time) * 1.5);
      tractor.onUpdate = (time) => {
        tractor.node.position.y = clamp((time - beachedAt + 0.9) / 0.9) * 1.1;
      };
      if ((wave * 20 + i) % 17 !== 4) continue;
      // 撃たれて燃える車両
      addFire(stage, pos(x + 8, y, 1.6), beachedAt + 0.6, LANDING_ENDS, 0.5);
      addSmoke(stage, pos(x + 8, y, 3), beachedAt + 0.6, LANDING_ENDS, 0.4, { count: 110, life: 9, wind: [-9, 0, -3] });
    }

  // 日本軍の砲撃が落とす水柱
  for (let i = 0; i < 26; i++) {
    const y = -3700 + ((i * 487) % 1900);
    addSplash(stage, pos(findShore(y) - 90 - ((i * 211) % 620), y), 38.8 + i * 0.62, 34 + (i % 3) * 9, 0.62);
  }
}

function buildBombardment(stage, battleships) {
  battleships.forEach((ship, k) => {
    for (let j = 0; j < 11; j++) {
      const t = 33.4 + j * 1.95 + k * 0.6;
      const y = -ship.home.z * 0.8 - 400 + (random() - 0.5) * 900;
      const x = findShore(y) + 320 + random() * 900;
      const target = pos(x, y, groundHeight(x, y, 'saipan'));
      fireSalvo(stage, ship, target, t);
      explode(stage, target.clone().setY(target.y + 8), t + 2.1, 1.5, { colA: '#6b5c49', colB: '#332a20', heat: 1.4 });
    }
  });
  for (let i = 0; i < 10; i++) {
    const y = -4100 + i * 420;
    const x = findShore(y) + 380 + ((i * 173) % 760);
    addSmoke(stage, pos(x, y, groundHeight(x, y, 'saipan') + 4), 26 + i * 0.7, 70, 1.6 + (i % 3) * 0.6, {
      count: 150,
      life: 15,
      wind: [-14, 0, -4],
    });
  }
}

function buildAirSupport(stage) {
  ['f6f', 'sb2c', 'f6f', 'tbfN'].forEach((type, i) =>
    addFlight(
      stage,
      type,
      [
        pos(-10500, -4800 + i * 700, 1000),
        pos(-6600, -3700 + i * 520, 640),
        pos(-3600, -2900 + i * 420, 330),
        pos(-900, -2400 + i * 420, 720),
        pos(2600, -1700 + i * 400, 1300),
      ],
      33 + i * 4.4,
      49 + i * 4.4,
      { scale: 2.2, formation: vFormation(5, 46, 3) },
    ),
  );
}

/** 11月、島の南の飛行場から北へ向かう */
function buildSuperfortresses(stage) {
  trackedFlights.superfortresses = addFlight(
    stage,
    'b29',
    [
      pos(-3400, -8200, 900),
      pos(-2900, -4400, 1180),
      pos(-1700, -400, 1500),
      pos(200, 4200, 1850),
      pos(2200, 8600, 2200),
    ],
    428,
    448,
    { scale: 1.7, formation: vFormation(9, 105, 12), bank: 0.8 },
  );
}
