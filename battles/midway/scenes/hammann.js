/* ヨークタウンとハムマン */
import { DEG, pos } from '../../../shared/math.js';
import { addBlast, addClouds, explode, launchTorpedo, torpedoHit } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, offsetFrom, poseAt, poses, positionOn, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick, addRipple, addTorpedoTrack } from '../../../shared/world/effects/water-surface.js';
import { addBombSplash, addSailingShip, american, japanese } from '../ships.js';

export function buildHammann() {
  buildHammannStage();
  buildYorktownSinking();
}

function buildHammannStage() {
  const stage = stages.hammann;

  const yorktown = addShip(
    stage,
    'YK6',
    'york0',
    american({
      name: 'ヨークタウン',
      heading: 170,
      length: 247,
      labelHeight: 60,
      turn: 0,
      fate: '魚雷命中',
      fateAt: 359,
      poses: poses([348, -23, 3.4, -0.6], [357.8, -23, 3.4, -0.6], [360, -17, 4.4, -0.6], [367, -15, 5, -0.7]),
    }),
  );

  const pose = poseAt(yorktown, 0);
  const berth = offsetFrom(pose, 18, 24.6);
  const alongside = (id, model, options) =>
    addShip(stage, id, model, american({ at: [berth.x, -berth.z], heading: 170, length: 104, turn: 0, ...options }));

  const hammann = alongside('HAM', 'simsA', {
    name: '駆逐艦ハムマン',
    labelHeight: 26,
    fate: '沈没',
    fateAt: 360,
    poses: poses([356.8, 0, 0, 0], [358.4, 3, 2, 6], [360.6, 8, 12, 22], [363, 14, 60, 46]),
  });
  alongside('HAB', 'simsB', {
    poses: poses([356.8, 0, 0, 0], [358.4, -4, 3, -8], [360.4, -10, 14, -26], [362.6, -20, 60, -48]),
  });

  [
    [-420, 520, 30],
    [560, 460, 100],
    [620, -420, 200],
    [-700, -300, 20],
    [-200, -820, 160],
  ].forEach(([x, y, heading], i) => {
    addSailingShip(
      stage,
      i ? null : 'DDY',
      i % 2 ? 'destroyer1' : 'destroyer',
      straightPath(x, y, heading, 360),
      [340, 372],
      american({ name: i === 3 ? '護衛の駆逐艦' : null, labelHeight: 28 }),
    );
  });
  const vireo = addShip(
    stage,
    'VIR',
    'destroyer1',
    american({ length: 60, labelHeight: 22, name: '曳船ヴィレオ', at: [-360, 64], heading: 170 }),
  );
  vireo.body.scale.setScalar(0.56);
  addTorpedoTrack(stage, pos(-332, 59), pos(-124, 24), 340, 341, 1.2, 900);
  const launchPoint = offsetFrom(pose, 120, 1500);
  const course = berth.clone().sub(launchPoint);

  addShip(
    stage,
    'I68',
    'i168',
    japanese({
      name: '伊号第百六十八潜水艦',
      at: [launchPoint.x, -launchPoint.z],
      heading: Math.atan2(-course.z, course.x) / DEG,
      lift: -6.5,
      length: 104,
      labelHeight: 14,
    }),
  );

  launchTorpedo(stage, launchPoint, hammann, -4, 356.8, 6.4, { halfBeam: 7, splashHeight: 130 });
  for (const [f, t] of [
    [-30, 357.8],
    [50, 358.1],
  ]) {
    const e = offsetFrom(pose, f, 13);
    addTorpedoTrack(stage, launchPoint, e, t - 6.8, t, 6, 9);
    torpedoHit(stage, e.clone().setY(0), t, 135);
  }

  addTorpedoTrack(stage, launchPoint, offsetFrom(pose, -210, -700), 350.8, 362, 6, 9);
  explode(stage, offsetFrom(pose, 18, 25, 8), 356.9, 1.8);

  burnShip(hammann, { t0: 357, t1: 360.6, until: 361, at: [0, 0, 6], smoke: 0.9, fire: 1 });
  const depthCharges = offsetFrom(pose, 10, 30);
  explode(stage, depthCharges.clone().setY(1), 362.6, 2.4, { heat: 0.4, colA: '#b9c2c2', colB: '#8a9595' });
  addSplash(stage, depthCharges, 362.6, 170, 2.4);
  addRipple(stage, depthCharges, 362.6, 330);
  addOilSlick(stage, offsetFrom(pose, -20, 40), 260, 320, 900, 20);

  addClouds(stage, [0, 1500, 2100], { area: [12000, 200, 9000], count: 80, sizeFrom: 700, sizeTo: 1700, opacity: 0.6 });
  for (let i = 0; i < 4; i++)
    addBombSplash(stage, offsetFrom(pose, 300 + i * 90, 900 + (i % 2) * 160), 363.6 + i * 0.7, 70);
}

function buildYorktownSinking() {
  const stage = stages.yorktownSinking;

  const yorktown = addShip(
    stage,
    'YK7',
    'york0',
    american({
      name: 'ヨークタウン',
      heading: 200,
      length: 247,
      labelHeight: 60,
      turn: 0,
      fate: '転覆',
      fateAt: 370,
      poses: poses(
        [365.6, -28, 4, -0.8],
        [367.4, -55, 4, -1],
        [368.8, -98, 2.5, -1.4],
        [370.2, -148, 3, -2.4],
        [372.2, -168, 14, -9],
        [375, -172, 90, -24],
      ),
    }),
  );
  [
    [-420, -260, 20],
    [380, 330, 200],
    [560, -300, 160],
  ].forEach(([x, y, heading]) =>
    addShip(stage, null, 'destroyer', american({ at: [x, y], heading, length: 104, labelHeight: 28 })),
  );

  const wreck = positionOn(yorktown, 0);
  addOilSlick(stage, wreck, 430, 320, 900, 20);
  addRipple(stage, wreck, 371, 360);
  addBlast(stage, wreck, 371, 2, true);

  addClouds(stage, [1500, -1500, 1500], {
    area: [10000, 240, 9000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1800,
    opacity: 0.8,
    colA: '#c39e92',
    colB: '#c39e92',
  });
}
