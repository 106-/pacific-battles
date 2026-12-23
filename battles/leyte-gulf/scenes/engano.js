/* エンガノ岬沖 */
import { createRandom, DEG, mix, pos, smoothstep } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import {
  addAntiAirGuns,
  addClouds,
  addFlak,
  diveBomb,
  explode,
  shootDown,
  torpedoAttack,
} from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poseAt, poses, positionOn, shipById, straightPath, slowToStop } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addRipple } from '../../../shared/world/effects/water-surface.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { fireSalvo } from '../gunfire.js';
import { addSailingShip, japanese } from '../ships.js';

export function buildEngano() {
  buildEnganoStrike();
  buildZuikaku();
}

/** 傾いた飛行甲板に集まる乗員と、降ろされる軍艦旗 */
function buildEnganoStrike() {
  const stage = stages.enganoStrike;
  const period = [308, 334];

  const zuikaku = addSailingShip(
    stage,
    'ZKA',
    'zuikaku44',
    path([-500, -100], [-120, -60], [260, -160], [470, -420]),
    period,
    japanese({ name: '空母 瑞鶴', labelHeight: 52, poses: poses([318.6, 0, 0, 0], [322, -5, 0.8, 0]) }),
  );
  const zuiho = addSailingShip(
    stage,
    'ZHA',
    'zuiho44',
    path([-300, 700], [100, 760], [480, 660], [700, 400]),
    period,
    japanese({ name: '軽空母 瑞鳳', labelHeight: 36 }),
  );
  const chitose = addSailingShip(
    stage,
    'CTA',
    'zuiho44',
    path([-900, -800], [-500, -840], [-240, -900], [-120, -940]),
    period,
    japanese({
      name: '軽空母 千歳',
      labelHeight: 36,
      fate: '沈没',
      fateAt: 324,
      pace: slowToStop(0.38, 0.2, 5, 1.3),
      poses: poses([317, 0, 0, 0], [320, -9, 1.6, -0.2], [323, -26, 4, -1], [325, -70, 9, -2], [327, -140, 26, -6]),
    }),
    326,
  );
  addSailingShip(
    stage,
    'CDA',
    'zuiho44',
    path([250, -1000], [650, -1040], [1000, -900], [1150, -620]),
    period,
    japanese({ name: '軽空母 千代田', labelHeight: 36, fate: 'のち沈没', fateAt: 330 }),
  );
  const ise = addSailingShip(
    stage,
    'ISA',
    'ise',
    path([-1200, 250], [-760, 280], [-380, 430], [-300, 820], [-560, 1080]),
    period,
    japanese({ name: '航空戦艦 伊勢', labelHeight: 52 }),
  );
  addSailingShip(
    stage,
    'HYA',
    'ise',
    path([900, 300], [1300, 260], [1560, 20], [1500, -320]),
    period,
    japanese({ name: '航空戦艦 日向', labelHeight: 52 }),
  );
  const akizuki = addSailingShip(
    stage,
    'AKI',
    'jpdd',
    path([-200, -480], [60, -470], [160, -460]),
    period,
    japanese({
      name: '駆逐艦 秋月',
      fate: '沈没',
      fateAt: 318,
      pace: slowToStop(0.33, 0.08, 8, 1.6),
      poses: poses([316.6, 0, 0, 0], [317.8, 18, 6, 5], [319.6, 50, 34, 18]),
    }),
    319,
  );
  [
    [-400, 1300],
    [1200, 900],
    [-1500, -500],
  ].forEach(([x, y]) => addSailingShip(stage, null, 'jpdd', straightPath(x - 300, y, 6, 620), period, japanese({})));

  const dive = ([ship, time, forward, starboard, miss], i) =>
    diveBomb(stage, 'sb2c', positionOn(ship, time, forward, starboard, miss ? 0 : 16), time, 200 + ((i * 47) % 150), {
      miss,
      lane: (i % 5) - 2,
      strength: 1.4,
      splashHeight: 120,
    });

  const dives = [
    [chitose, 317, 20, 2],
    [chitose, 317.8, -60, -3],
    [chitose, 318.4, 40, 34, 1],
    [chitose, 319, -10, 4],
    [akizuki, 316.6, 0, 0],
    [zuikaku, 317.4, -80, 42, 1],
    [zuikaku, 319.8, 40, -46, 1],
    [zuiho, 320.4, -50, 34, 1],
    [zuiho, 321.4, -30, 2],
    [zuikaku, 323.4, 60, 3],
    [zuikaku, 324.3, -30, 46, 1],
  ].map(dive);
  trackedFlights.enganoDiver = dives[9];
  torpedoAttack(stage, 'tbf', chitose, 10, poseAt(chitose, 319.4).yaw / DEG + 88, 319.4, {
    halfBeam: 10,
    splashHeight: 120,
  });
  torpedoAttack(stage, 'tbf', chitose, -40, poseAt(chitose, 320.2).yaw / DEG + 94, 320.2, {
    halfBeam: 10,
    splashHeight: 120,
  });
  torpedoAttack(stage, 'tbf', zuikaku, -70, poseAt(zuikaku, 318.6).yaw / DEG + 86, 318.6, {
    halfBeam: 14,
    splashHeight: 125,
  });
  torpedoAttack(stage, 'tbf', zuikaku, 190, poseAt(zuikaku, 320).yaw / DEG + 80, 320, { miss: true });
  explode(stage, positionOn(akizuki, 316.9, 0, 0, 8), 316.9, 3);

  addParticles(stage, positionOn(akizuki, 316.9, 0, 0, 8), {
    motion: MOTION.burst,
    t0: 316.9,
    t1: 316.9,
    duration: 0.3,
    life: 5,
    rise: 150,
    spread: 54,
    sizeFrom: 22,
    sizeTo: 96,
    count: 220,
    heat: 3.2,
    glow: 3.2,
    opacity: 0.92,
    colA: '#3a342f',
    colB: '#171311',
  });
  burnShip(chitose, { t0: 317.2, t1: 332, until: 326, at: [20, 0, 15], smoke: 1.3, fire: 1.4, count: 220 });
  burnShip(chitose, { t0: 319.2, t1: 332, until: 326, at: [-30, 0, 14], smoke: 1.5, fire: 1.5, count: 220 });
  burnShip(zuikaku, { t0: 323.5, t1: 334, at: [60, 0, 19], smoke: 1, fire: 1.1 });

  for (let i = 0; i < 9; i++) {
    const t = 325.2 + i * 0.55;
    const forward = ((i * 67) % 240) - 120;
    const starboard = (i % 2 ? 1 : -1) * (44 + ((i * 23) % 36));
    diveBomb(stage, 'sb2c', positionOn(ise, t, forward, starboard), t, 60 + i * 31, {
      miss: true,
      lane: (i % 5) - 2,
      splashHeight: 130,
    });
  }
  for (let i = 0; i < 5; i++)
    fireSalvo(stage, ise, positionOn(ise, 325 + i * 1.05, 200, -900, 900), 325 + i * 1.05, {
      turrets: [60, 40],
      flashSize: 110,
      strength: 0.6,
    });

  for (let i = 0; i < 4; i++)
    addFlight(
      stage,
      i % 2 ? 'tbfN' : 'sb2cN',
      [
        pos(1500 + i * 300, -4200, 2700),
        pos(500 + i * 200, -1900, 2600),
        pos(-200, 300 + i * 200, 2550),
        pos(-1200, 3200, 2700),
      ],
      308 + i * 3.4,
      324 + i * 3.4,
      { scale: 2.2, formation: vFormation(6, 48, 3) },
    );

  shootDown(
    stage,
    'sb2c',
    [pos(200, -900, 1500), pos(-60, -300, 900), pos(-260, 160, 360), pos(-420, 420, 0)],
    321.6,
    327.6,
  );

  addAntiAirGuns(stage, [
    [zuikaku, 313, 330, 50],
    [zuiho, 313, 330, 34],
    [chitose, 313, 321, 28],
    [ise, 313, 330, 60],
    [shipById.HYA, 313, 330, 60],
  ]);
  addFlak(stage, [-100, 0, 700], { t0: 313, t1: 330, count: 380, area: [1500, 380, 1300] });

  addClouds(stage, [0, 3000, 2200], {
    area: [15000, 240, 11000],
    count: 70,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.55,
  });
}

function buildZuikaku() {
  const stage = stages.zuikaku;
  const period = [326, 352];

  const zuikaku = addSailingShip(
    stage,
    'ZKB',
    'zuikaku44',
    path([-420, 0], [-120, 20], [60, 30], [140, 34]),
    period,
    japanese({
      name: '空母 瑞鶴',
      labelHeight: 52,
      fate: '沈没',
      fateAt: 345,
      pace: slowToStop(0.4, 0.3, 4, 1.4),
      poses: poses(
        [333, 0, 0, 0],
        [336, -8, 1.4, 0.2],
        [338.6, -17, 3.2, 0.5],
        [343, -23, 5.4, 1.2],
        [345.4, -52, 10, 5],
        [347.2, -104, 24, 16],
        [349.6, -130, 64, 30],
      ),
    }),
    344,
  );
  const zuiho = addSailingShip(
    stage,
    'ZHB',
    'zuiho44',
    path([-700, 900], [-300, 940], [0, 1000], [160, 1030]),
    period,
    japanese({
      name: '軽空母 瑞鳳',
      labelHeight: 36,
      fate: '沈没',
      fateAt: 348.6,
      poses: poses([334, 0, 0, 0], [341, 8, 2.6, -0.4], [346, 16, 6, -1.6], [350, 30, 20, -9]),
    }),
  );
  addSailingShip(
    stage,
    'OYO',
    'aoba',
    path([-600, -620], [-200, -560], [120, -420], [380, -300]),
    period,
    japanese({ name: '軽巡 大淀（新旗艦）' }),
  );
  [
    [-350, 520],
    [480, 320],
    [-900, -200],
  ].forEach(([x, y]) => addSailingShip(stage, null, 'jpdd', straightPath(x - 160, y, 6, 320), period, japanese({})));

  const torpedoBombers = [
    [333.5, 40, 88],
    [334, -30, 94],
    [334.6, 80, 84],
    [335.2, -80, 92],
    [335.7, 10, 90],
    [334.8, 20, -86],
  ].map(([time, forward, angle], i) =>
    torpedoAttack(stage, 'tbf', zuikaku, forward, poseAt(zuikaku, time).yaw / DEG + angle, time, {
      halfBeam: 14,
      splashHeight: 130,
      lane: (i % 3) - 1,
    }),
  );
  [
    [333.1, -60, 2],
    [333.9, 50, -3],
    [334.3, 0, 46, 1],
    [335.1, -20, 4],
    [335.5, 90, -44, 1],
    [336.5, 30, 0],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(stage, 'sb2c', positionOn(zuikaku, time, forward, starboard, miss ? 0 : 20), time, 110 + i * 37, {
      miss,
      lane: (i % 5) - 2,
      strength: 1.5,
      splashHeight: 130,
    }),
  );

  trackedFlights.zuikakuAttacker = torpedoBombers[0];

  [
    [340.4, -20, 2],
    [341.6, 30, 30, 1],
    [343, 10, 0],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(stage, 'sb2c', positionOn(zuiho, time, forward, starboard, miss ? 0 : 15), time, 150 + i * 30, {
      miss,
      strength: 1.3,
    }),
  );

  burnShip(zuikaku, { t0: 333.6, t1: 352, until: 345.6, at: [-98, 0, 19], smoke: 1.4, fire: 1.3, count: 240 });
  burnShip(zuikaku, { t0: 334.6, t1: 352, until: 345, at: [92, 0, 19], smoke: 1, fire: 1 });
  burnShip(zuiho, { t0: 340.6, t1: 352, until: 349, at: [-20, 0, 15], smoke: 1.7, fire: 1.7, count: 240 });
  addSmoke(stage, positionOn(zuikaku, 347, 0, 0, 4), 346, 360, 1.2, { heat: 0.3 });
  addOilSlick(stage, positionOn(zuikaku, 345), 320, 336, 900, 12);
  addRipple(stage, positionOn(zuikaku, 347), 346.4, 320);
  addCrewOnDeck(stage, zuikaku);
  addAntiAirGuns(stage, [
    [zuikaku, 331, 338, 44],
    [zuiho, 331, 344, 26],
  ]);
  addFlak(stage, [0, 200, 600], { t0: 331, t1: 344, count: 200, area: [1200, 320, 1000] });

  for (let i = 0; i < 3; i++)
    addFlight(
      stage,
      'tbfN',
      [
        pos(3600, 2200 + i * 200, 1500),
        pos(1200, 1300 + i * 200, 1300),
        pos(-800, 600 + i * 300, 1300),
        pos(-3200, -600, 1500),
      ],
      330 + i * 4,
      344 + i * 4,
      { scale: 2.1, formation: vFormation(5, 48, 3) },
    );

  addClouds(stage, [0, 3000, 2200], {
    area: [15000, 240, 11000],
    count: 70,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.55,
  });
}

function addCrewOnDeck(stage, zuikaku) {
  const crowd = new ModelBuilder();
  const random = createRandom(5);
  for (let i = 0; i < 620; i++) {
    const x = -46 + random() * 92;
    const z = -2 + random() * 13;
    crowd.box(x, 19.4, z, 0.5, 1.7, 0.5, i % 4 ? '#3f4a3c' : '#d6d1c0');
  }

  crowd.tube([-52, 19.4, 8], [-52, 31, 8], 0.12, '#8f999d', 4); // 旗竿
  const crew = new THREE.Mesh(crowd.build().solid, shipMaterial);
  crew.castShadow = true;
  const flag = createNavalEnsign();
  crew.add(flag);
  zuikaku.body.add(crew);
  onStageFrame(stage, (time) => {
    crew.visible = time > 337.4 && time < 345.6;
    flag.position.y = mix(29.4, 20.6, smoothstep(340.6, 344, time));
  });
}

function createNavalEnsign() {
  const RED = '#bd2f28';
  const flag = new ModelBuilder();
  flag.box(-54, 0, 8, 4, 2.6, 0.08, '#ece8dd');
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * 6.28;
    flag.box(-54 + Math.cos(angle) * 0.5, 1.1 + Math.sin(angle) * 0.5, 8, 0.3, 0.3, 0.12, RED);
  }
  flag.box(-54, 0.95, 8, 0.9, 0.7, 0.12, RED);
  return new THREE.Mesh(flag.build().solid, shipMaterial);
}
