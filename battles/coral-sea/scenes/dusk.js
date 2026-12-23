/* 夕闇 */
import { pos } from '../../../shared/math.js';
import { addFlight, planePose, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addAntiAirGuns, addClouds, addFlak, shootDown } from '../../../shared/show/attacks.js';
import { addShip, addWakeAndTrail, path } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { american } from '../ships.js';

export function buildDusk() {
  const stage = stages.dusk;
  const period = [144, 170];

  const lexington = addShip(
    stage,
    'LX1',
    'lexington',
    american({
      name: 'レキシントン',
      length: 270,
      labelHeight: 60,
      path: path([-300, 0], [0, 10], [300, 0]),
      pathTime: period,
    }),
  );
  addWakeAndTrail(lexington, 270, 32, 144, 170);
  const yorktown = addShip(
    stage,
    'YK1',
    'yorktown',
    american({
      name: 'ヨークタウン',
      length: 247,
      labelHeight: 56,
      path: path([-700, 900], [-400, 910], [-100, 900]),
      pathTime: period,
    }),
  );
  addWakeAndTrail(yorktown, 247, 25.4, 144, 170);
  [
    [500, -350, 'neworleans'],
    [-600, -500, 'ddus'],
    [350, 520, 'ddus'],
    [-1100, 350, 'neworleans'],
    [200, 1500, 'ddus2'],
  ].forEach(([x, y, model]) =>
    addWakeAndTrail(
      addShip(stage, null, model, {
        length: model === 'neworleans' ? 179 : 105,
        path: path([x - 300, y], [x, y + 6], [x + 300, y]),
        pathTime: period,
      }),
      model === 'neworleans' ? 179 : 105,
      model === 'neworleans' ? 18.8 : 10.9,
      144,
      170,
    ),
  );

  trackedFlights.duskAttackers = addFlight(
    stage,
    'kateT',
    [pos(3600, 3400, 760), pos(1500, 2500, 700), pos(-900, 1900, 720), pos(-3400, 1700, 820)],
    146.4,
    161,
    { scale: 2.1, formation: vFormation(5, 40, 3) },
  );
  addFlight(
    stage,
    'f4f',
    [pos(3000, 4300, 1700), pos(1750, 3000, 1050), pos(500, 2250, 740), pos(-900, 1650, 900), pos(-2300, 2400, 1500)],
    147.6,
    158.6,
    { scale: 2.1, formation: vFormation(3, 46, 5) },
  );

  shootDown(
    stage,
    'kateT',
    [pos(1450, 2560, 700), pos(700, 2280, 620), pos(-100, 2050, 330), pos(-700, 1900, 0)],
    150.6,
    157.4,
    { burnFrom: 0.12 },
  );
  shootDown(
    stage,
    'kateT',
    [pos(1100, 2300, 690), pos(300, 2150, 640), pos(-700, 1800, 420), pos(-1500, 1650, 0)],
    152.4,
    160,
    { burnFrom: 0.1 },
  );

  const approach = [
    pos(-3600, -2300, 420),
    pos(-1900, -1100, 240),
    pos(-760, -160, 130),
    pos(-240, 120, 95),
    pos(500, 520, 170),
    pos(1900, 1300, 420),
    pos(3600, 2200, 700),
  ];

  trackedFlights.strayBombers = addFlight(stage, 'val', approach, 156.4, 171, {
    scale: 2,
    formation: [
      [0, 0, 0],
      [-90, 8, 34],
      [-180, 14, -20],
    ],
  });

  addNavigationLights(stage, trackedFlights.strayBombers);
  addAntiAirGuns(stage, [
    [lexington, 161.6, 166, 50],
    [yorktown, 162, 166, 40],
  ]);
  addFlak(stage, [0, 200, 260], { t0: 161.8, t1: 166, count: 90, area: [700, 130, 600] });

  addClouds(stage, [0, 2500, 1250], {
    area: [12000, 240, 8000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1700,
    opacity: 0.85,
    colA: '#a98a84',
    colB: '#a98a84',
  });
}

/** 日没後に近づく艦爆の航法灯。1機につき、尾部と両翼端の3点 */
function addNavigationLights(stage, flight) {
  const offsets = [-14, 0, 14].map((side) => new THREE.Vector3(side ? 0 : -9, 2, side));
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(flight.formation.length * offsets.length * 3), 3);
  geometry.setAttribute('position', positions);
  const lights = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: new THREE.Color(5, 3.4, 1.8),
      size: 3.2,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
    }),
  );
  lights.frustumCulled = false;
  lights.renderOrder = 3;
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
