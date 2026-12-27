/* 翔鶴の発艦。第一次攻撃隊と、空になった甲板から可燃物を捨てるところまで */
import { createRandom, pos } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { addFlight, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { poseAt, offsetFrom } from '../../../shared/show/ships.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { addSkyClouds } from '../attack-parts.js';
import { addFleet, DECK_HEIGHTS, deckRows, MAIN_BODY, parkPlanes, takeOff } from '../ships.js';

const HEADING = 35;

export function buildLaunch() {
  buildFirstStrike();
  buildSecondStrike();
}

function buildFirstStrike() {
  const stage = stages.launch;
  const fleet = addFleet(stage, '2', MAIN_BODY, { heading: HEADING, distance: 420, period: [100, 124] });
  launchFrom(fleet.SK, 'kateT', 104.6, 6, 1.9);
  launchFrom(fleet.ZK, 'val', 105.3, 6, 1.9);
  launchFrom(fleet.ZH, 'zero', 105, 5, 2.1);
  parkPlanes(
    fleet.SK,
    'kateT',
    deckRows(12, -24),
    Array.from({ length: 6 }, (_, i) => 104.6 + i * 1.9),
  );
  parkPlanes(
    fleet.ZK,
    'val',
    deckRows(12, -24),
    Array.from({ length: 6 }, (_, i) => 105.3 + i * 1.9),
  );

  // 上空でまとまり、南東へ向かう攻撃隊
  const group = (type, lane, height, count, name) => {
    const at = (east, north) => pos(east + lane * 0.5, north + lane, height);
    const flight = addFlight(stage, type, [at(-3000, 900), at(-900, 620), at(1300, -100), at(3600, -1300)], 108, 126, {
      scale: 2,
      formation: vFormation(count, 40, 3),
    });
    if (name) trackedFlights[name] = flight;
  };
  group('kateT', 0, 560, 9, 'murata');
  group('val', 420, 640, 9);
  group('zero', -260, 700, 7);
  addSkyClouds(stage, [2200, 4800]);
}

function buildSecondStrike() {
  const stage = stages.secondLaunch;
  const { SK: shokaku, ZK: zuikaku } = addFleet(stage, '3', MAIN_BODY, {
    heading: HEADING,
    distance: 420,
    period: [131, 152],
    without: ['ZH'],
  });
  launchFrom(shokaku, 'val', 134.5, 5, 1.7);
  parkPlanes(
    shokaku,
    'val',
    deckRows(5, -24),
    Array.from({ length: 5 }, (_, i) => 134.5 + i * 1.7),
  );
  parkPlanes(zuikaku, 'kateT', deckRows(12, -24));
  addFlight(
    stage,
    'val',
    [pos(-2600, -500, 420), pos(-700, -200, 500), pos(1300, -300, 620), pos(3600, -1100, 800)],
    135,
    151,
    { scale: 2, formation: vFormation(8, 42, 3) },
  );
  throwOverboard(shokaku, 141.6, 148.6);
  addSkyClouds(stage, [2200, 4800]);
}

function launchFrom(carrier, type, start, count, interval) {
  for (let i = 0; i < count; i++) takeOff(carrier, type, start + i * interval, { drift: i % 2 ? 70 : -80 });
}

/** 右舷の甲板のふちから、ドラム缶や箱を海へ落とす */
function throwOverboard(ship, from, to) {
  const random = createRandom(26);
  const barrel = new ModelBuilder();
  barrel.cylinder(0, -0.6, 0, 0.55, 1.3, '#6b4a33', { sides: 10, topColor: '#8a6a4c' });
  const crate = new ModelBuilder();
  crate.box(0, -0.6, 0, 1.5, 1.2, 1.1, '#9a7f55');
  const shapes = [barrel.build().solid, crate.build().solid];
  const deck = DECK_HEIGHTS.shokaku + 0.8;
  const items = Array.from({ length: 26 }, (_, i) => {
    const mesh = new THREE.Mesh(shapes[i % 2], shipMaterial);
    mesh.scale.setScalar(1.25);
    ship.stage.add(mesh);
    const time = from + ((to - from) * i) / 26 + random() * 0.4;
    const forward = -70 + random() * 74;
    const landing = offsetFrom(poseAt(ship, time + 1.95), forward, 24, 0);
    addSplash(ship.stage, landing, time + 1.95, 7, 0.2);
    return { mesh, time, forward, spin: random() * 6 };
  });
  onStageFrame(ship.stage, (time) => {
    for (const { mesh, time: t0, forward, spin } of items) {
      const t = time - t0;
      mesh.visible = t > -1.2 && t < 1.95;
      if (!mesh.visible) continue;
      // 甲板の端まで押し出してから、放物線で落とす
      const pushed = Math.min(0, t);
      const fallen = Math.max(0, t);
      const point = offsetFrom(poseAt(ship, time), forward, 13.4 + pushed * 3.6 + fallen * 5.4, 0);
      mesh.position.set(point.x, deck - 5.2 * fallen ** 2, point.z);
      mesh.rotation.set(fallen * 3 + spin * 0.2, spin, fallen * 2);
    }
  });
}
