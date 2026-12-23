/* 闇の中の帰還。灯をともした米艦隊に、燃料の尽きかけた機が降りてくる */
import { createRandom, DEG, pos } from '../../../shared/math.js';
import { addFlight, planePose, trackedFlights } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { fireGlows } from '../../../shared/show/fires.js';
import { positionOn, straightPath } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { addSearchlight } from '../../../shared/world/effects/lights-and-fire.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addEscorts, addSailingShip, american, DECK_HEIGHTS, landOn } from '../ships.js';

/** 「明かりをつけよ」の命令で灯がともり始める時刻 */
const LIGHTS_ON = 389.6;
const SCENE_ENDS = 412;
const PERIOD = [370, 413];
const HEADING = 85;
const DISTANCE = 560;

export function buildNight() {
  const stage = stages.night;
  const addCarrier = (id, model, name, x, y) =>
    addSailingShip(stage, id, model, straightPath(x, y, HEADING, DISTANCE), PERIOD, american({ name }));
  const lexington = addCarrier('LEX', 'essex', '空母レキシントン', 0, 0);
  const enterprise = addCarrier('ENT', 'essex', '空母エンタープライズ', -760, 620);
  const sanJacinto = addCarrier('SJA', 'cvl', '軽空母サンジャシント', 760, 540);
  const escorts = addEscorts(stage, PERIOD, HEADING, DISTANCE, [
    ['neworleans', 420, -520],
    ['brooklyn', -520, -620],
    ['fletcher', 1250, -150],
    ['fletcher', -1300, 100, '駆逐艦', 'DDN'],
    ['fletcher', 150, 1250],
    ['fletcher', -250, -1250],
    ['sodak', 1500, 1500],
    ['fletcher', 2100, 700],
  ]);
  const carriers = [lexington, enterprise, sanJacinto];

  const homing = buildHomingPlanes(stage);
  const landings = [
    landOn(lexington, 'sb2cN', 396.4, { until: 4 }),
    landOn(lexington, 'f6f', 404.6, { until: 5 }),
    landOn(enterprise, 'tbfN', 399.4, { until: 8 }),
    landOn(sanJacinto, 'f6f', 401.6, { until: 8 }),
  ];
  trackedFlights.nightLanding = landings[0];
  const ditched = [
    ditch(stage, 'sb2cN', pos(-820, -560), 402.8),
    ditch(stage, 'tbfN', pos(-1000, 640), 406.2),
    ditch(stage, 'f6f', pos(480, -900), 408.4),
  ];
  trackedFlights.ditching = ditched[0];
  for (const flight of [...homing, ...landings, ...ditched]) addPlaneLights(stage, flight);

  carriers.forEach((ship, i) => addShipLights(stage, ship, deckLights(ship), LIGHTS_ON + i * 0.5));
  fireGlows.push({
    stage,
    t0: LIGHTS_ON,
    t1: SCENE_ENDS,
    positionAt: (time) => positionOn(lexington, time, 10, -30, 60),
    intensity: 250,
  });
  escorts.forEach((ship, i) => {
    const [bow, stern] = [ship.length * 0.36, -ship.length * 0.4];
    const spots = [
      [bow, 0, 12],
      [stern, 0, 10],
      [4, 0, 31],
      [0, ship.length * 0.05, 16],
    ];
    addShipLights(stage, ship, spots, LIGHTS_ON + 0.7 + (i % 4) * 0.45);
  });

  // 空へ伸びる探照灯
  [lexington, enterprise, sanJacinto, escorts[0], escorts[4], escorts[6]].forEach((ship, i) => {
    const from = positionOn(ship, 400, 8, 6, 34);
    const lean = i * 61 * DEG;
    const to = from.clone().add(new THREE.Vector3(Math.cos(lean) * 420, 3000, Math.sin(lean) * 420));
    addSearchlight(stage, from, to, 391 + (i % 3) * 0.7, SCENE_ENDS, 90);
  });

  addClouds(stage, [0, 3500, 1900], {
    area: [14000, 240, 10000],
    count: 70,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.6,
    colA: '#141a28',
    colB: '#141a28',
  });
}

/** 暗い海の上を帰ってくる編隊と、艦隊の上を回る機 */
function buildHomingPlanes(stage) {
  trackedFlights.homing = addFlight(
    stage,
    'sb2cN',
    [pos(-6400, 1500, 520), pos(-4400, 1200, 480), pos(-2400, 800, 430), pos(-600, 300, 380)],
    373,
    391,
    {
      scale: 2,
      formation: [
        [0, 0, 0],
        [-120, 8, 80],
        [-260, -14, -90],
      ],
    },
  );
  const circling = [0, 1, 2, 3, 4].map((i) => {
    const radius = 900 + i * 210;
    const points = Array.from({ length: 9 }, (_, j) => {
      const angle = i * 1.3 + j * 0.62;
      return pos(300 + Math.cos(angle) * radius, 300 + Math.sin(angle) * radius, 260 + i * 70);
    });
    return addFlight(stage, ['f6f', 'sb2cN', 'tbfN'][i % 3], points, 384, 413, {
      scale: 1.9,
      formation: [
        [0, 0, 0],
        [-160, 10, 70],
      ],
    });
  });
  return [trackedFlights.homing, ...circling];
}

/** 燃料が切れて海に降りる */
function ditch(stage, type, at, time) {
  const away = (distance, side, height) => at.clone().add(new THREE.Vector3(-distance, height, side));
  const flight = addFlight(
    stage,
    type,
    [away(1700, -300, 260), away(1000, -120, 130), away(420, -20, 34), away(110, 0, 5), away(0, 0, 0.5)],
    time - 8,
    time + 0.4,
    { scale: 1.9, bank: 1 },
  );
  // 降りたあと、少しのあいだ浮いている
  addFlight(
    stage,
    type,
    [away(0, 0, 0.5), away(-4, 0, 0.3), away(-9, 0, -0.4), away(-13, 0, -2.5)],
    time + 0.4,
    time + 7,
    {
      scale: 1.9,
      bank: 0,
    },
  );
  addSplash(stage, away(90, 0, 0), time, 26, 0.8);
  addSplash(stage, away(10, 0, 0), time + 0.3, 40, 1.1);
  return flight;
}

const LIGHT_SIZE = 3.4;
const createPoints = (count, color, size = LIGHT_SIZE) => {
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute('position', positions);
  const lights = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: new THREE.Color(...color),
      size,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
    }),
  );
  lights.frustumCulled = false;
  lights.renderOrder = 3;
  return { lights, positions };
};

/** 機の航法灯。両翼端と尾部 */
function addPlaneLights(stage, flight) {
  const offsets = [
    [-7, 1, 0],
    [0, 1, 7.4],
    [0, 1, -7.4],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z).multiplyScalar(flight.scale));
  const { lights, positions } = createPoints(flight.formation.length * offsets.length, [5, 3.6, 2.2], 2.8);
  stage.add(lights);
  onStageFrame(stage, (time) => {
    lights.visible = time >= flight.t0 && time <= flight.t1;
    if (!lights.visible) return;
    flight.formation.forEach((_, plane) => {
      const { position, quaternion } = planePose(flight, time, plane);
      offsets.forEach((offset, i) => {
        const light = offset.clone().applyQuaternion(quaternion).add(position);
        positions.setXYZ(plane * offsets.length + i, light.x, light.y, light.z);
      });
    });
    positions.needsUpdate = true;
  });
}

/** 飛行甲板の縁を縁どる灯。艦から見た [前方, 右舷, 高さ] */
function deckLights(ship) {
  const height = DECK_HEIGHTS[ship.model] + 0.8;
  const halfWidth = ship.model === 'cvl' ? 10.5 : 14;
  const spots = [];
  for (let i = 0; i <= 14; i++) {
    const forward = ship.length * (-0.45 + (i / 14) * 0.86);
    spots.push([forward, -halfWidth, height], [forward, halfWidth, height]);
  }
  return [...spots, [6, halfWidth - 2, height + 32]];
}

/** 艦の灯。since から、ばらばらに順にともる */
function addShipLights(stage, ship, spots, since) {
  const random = createRandom(31 + Math.round(ship.home.x));
  const { lights, positions } = createPoints(spots.length, [4.6, 3.5, 2.1]);
  spots.forEach(([forward, starboard, height], i) => positions.setXYZ(i, forward, height, starboard));
  ship.body.add(lights);
  const order = spots.map(() => random()).sort();
  onStageFrame(stage, (time) => {
    const lit = order.filter((delay) => time >= since + delay * 1.1).length;
    lights.visible = lit > 0;
    lights.geometry.setDrawRange(0, lit);
  });
}
