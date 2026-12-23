/* 高空の迎撃。雲の上を進む攻撃隊に、上で待っていたヘルキャットが降りかかる */
import { createRandom, mix, pos } from '../../../shared/math.js';
import { addFlight, planePose, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds, shootDown } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';
import { addExplosion } from '../../../shared/world/effects/smoke-and-water.js';
import { addFighterGuns } from '../gunfire.js';

const RAID_HEIGHT = 2700;
const CLOUD_HEIGHT = 1150;
const random = createRandom(58);

export function buildAirBattle() {
  const stage = stages.airBattle;
  trackedFlights.raidOne = buildRaid(
    stage,
    188.5,
    14,
    0,
    ['jillT', 'zeroB', 'zeroB'],
    [
      [193.4, 0, 3],
      [194.6, 1, 2],
      [195.5, 2, 5],
      [196.7, 1, 6],
      [197.6, 0, 7],
      [198.4, 2, 1],
    ],
  );
  trackedFlights.raidTwo = buildRaid(
    stage,
    208.5,
    17,
    6000,
    ['judy', 'jillT', 'judy', 'jillT', 'zero52'],
    [
      [212.8, 0, 4],
      [213.5, 1, 1],
      [214.2, 2, 6],
      [215, 3, 3],
      [215.8, 0, 7],
      [216.6, 1, 8],
      [217.4, 4, 2],
      [218.2, 2, 2],
      [219, 3, 6],
      [219.8, 1, 5],
      [220.5, 0, 1],
    ],
  );
  buildFallingToSea(stage);
  addClouds(stage, [0, 3000, CLOUD_HEIGHT], {
    area: [17000, 320, 15000],
    count: 260,
    sizeFrom: 700,
    sizeTo: 2300,
    opacity: 0.85,
  });
}

/**
 * 攻撃隊の一群。kills は [撃たれる時刻, 何番目の編隊か, その中の何番目か]
 * north は戦場のずれ。二つの戦いが重ならないようにする
 */
function buildRaid(stage, start, duration, north, types, kills) {
  const courseAt = (progress, lane, height = 0) =>
    pos(mix(-2900, 2100, progress), north + lane, RAID_HEIGHT + height + Math.sin(progress * 3) * 30);
  const formations = types.map((type, i) => {
    const lane = (i - (types.length - 1) / 2) * 330;
    const points = [0, 0.33, 0.66, 1].map((progress) => courseAt(progress, lane, (i % 2) * 90 - (i % 3) * 50));
    // 撃たれる機は編隊から抜き、別の飛行として落とす
    const slots = vFormation(9, 46, 4);
    const losses = kills.filter(([, formation]) => formation === i).map(([, , index]) => index);
    const formation = slots.filter((_, index) => !losses.includes(index));
    const whole = { t0: start, t1: start + duration };
    const survivors = addFlight(stage, type, points, whole.t0, whole.t1, { scale: 2.2, formation });
    return { type, slots, survivors };
  });

  const guns = [];
  kills.forEach(([time, formationIndex, slotIndex], k) => {
    const { type, slots, survivors } = formations[formationIndex];
    const slotFlight = { ...survivors, formation: slots };
    const victim = addVictim(stage, type, slotFlight, slotIndex, start, time);
    const at = planePose(slotFlight, time, slotIndex).position;
    const side = k % 2 ? 1 : -1;
    const near = (forward, right, up) => at.clone().add(new THREE.Vector3(forward, up, right));
    const hellcats = addFlight(
      stage,
      'f6f',
      [
        near(-1500, side * 1000, 1500),
        near(-820, side * 430, 700),
        near(-230, side * 70, 130),
        near(330, side * -130, -190),
        near(1100, side * -620, -120),
        near(1900, side * -1300, 420),
      ],
      time - 4.2,
      time + 5.2,
      {
        scale: 2.2,
        formation: [
          [0, 0, 0],
          [-90, 6, side * 60],
        ],
        bank: 1.9,
      },
    );
    trackedFlights[`hellcats${start < 200 ? 1 : 2}_${k}`] = hellcats;
    guns.push([hellcats, 0, victim, 0, time - 0.95, time + 0.05]);
    if (k % 2) guns.push([hellcats, 1, victim, 0, time - 0.5, time + 0.2]);
  });
  addFighterGuns(stage, guns);

  // 高いところに残る飛行機雲
  for (let i = 0; i < 6; i++) {
    const turn = i * 1.05;
    const track = Array.from({ length: 8 }, (_, j) => {
      const angle = turn + j * 0.34;
      const radius = 1500 + i * 230;
      return pos(Math.cos(angle) * radius - 200, north + Math.sin(angle) * radius, RAID_HEIGHT + 900 + i * 90);
    });
    addParticles(stage, track, {
      motion: MOTION.smoke,
      t0: start + i * 0.7,
      t1: start + duration,
      pathTime: [start + i * 0.7, start + duration],
      life: 11,
      rise: 2,
      sizeFrom: 9,
      sizeTo: 40,
      spread: 5,
      count: 380,
      opacity: 0.3,
      area: [1, 1, 1],
      wind: [-3, 0, 2],
      colA: '#eef3f5',
      colB: '#f4f7f8',
    });
  }
  return formations[0].survivors;
}

/** 編隊の1機が撃たれ、炎を引いて雲の中へ落ちる */
function addVictim(stage, type, flight, index, start, hitAt) {
  const before = [0, 0.5, 1].map((t) => planePose(flight, mix(start, hitAt, t), index).position);
  const hit = before.at(-1);
  const drift = (random() - 0.5) * 900;
  const fall = [
    hit.clone().add(new THREE.Vector3(620, -260, drift * 0.25)),
    hit.clone().add(new THREE.Vector3(1000, -820, drift * 0.6)),
    hit.clone().add(new THREE.Vector3(1250, CLOUD_HEIGHT - RAID_HEIGHT - 80, drift)),
  ];
  const cruising = addFlight(stage, type, before, start, hitAt, { scale: 2.2 });
  const endAt = hitAt + 6.4;
  const falling = [hit, ...fall];
  addFlight(stage, type, falling, hitAt, endAt, { scale: 2.2, ease: 1.12, bank: 0.3 });
  addExplosion(stage, hit, hitAt, 0.45);
  const curve = new THREE.CatmullRomCurve3(falling, false, 'centripetal');
  addParticles(
    stage,
    Array.from({ length: 8 }, (_, i) => curve.getPointAt(i / 7)),
    {
      motion: MOTION.smoke,
      t0: hitAt,
      t1: endAt,
      pathTime: [hitAt, endAt],
      life: 6.5,
      rise: 10,
      sizeFrom: 8,
      sizeTo: 44,
      spread: 7,
      count: 300,
      heat: 2.2,
      glow: 4,
      opacity: 0.74,
      area: [1, 1, 1],
    },
  );
  return cruising;
}

/** 戦いの終わり。海へ落ちていく機と、上空のヘルキャット */
function buildFallingToSea(stage) {
  [
    [235.7, -500, -4250],
    [236.9, 250, -4650],
    [238, 700, -3900],
    [239.1, 1400, -4300],
    [240.3, 1650, -3750],
    [241.5, 2350, -4000],
  ].forEach(([time, x, y], i) =>
    shootDown(
      stage,
      ['judy', 'jillN', 'zero52'][i % 3],
      [
        pos(x - 1500, y + 300 - (i % 3) * 300, 1050),
        pos(x - 900, y + 180, 980),
        pos(x - 350, y + 60, 520),
        pos(x, y, 0),
      ],
      time - 7.4,
      time,
      { burnFrom: 0.2 },
    ),
  );
  trackedFlights.victors = addFlight(
    stage,
    'f6f',
    [pos(-3000, -5600, 640), pos(-900, -5200, 560), pos(1000, -4700, 600), pos(3400, -3900, 760)],
    230,
    246,
    { scale: 2, formation: vFormation(7, 52, 5) },
  );
}
