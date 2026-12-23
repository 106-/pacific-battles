/* パラワン水道 */
import { DEG, pos } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { addClouds, explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { addShip, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { shipMaterial } from '../../../shared/world/materials.js';
import { addSailingShip, japanese } from '../ships.js';

export function buildPalawan() {
  const stage = stages.palawan;
  const period = [62, 90];
  const heading = 40;
  const dx = Math.cos(heading * DEG);
  const dy = Math.sin(heading * DEG);

  /** 艦隊の先頭（愛宕）から、右へ right、後ろへ back 離れた [東, 北] */
  const inFormation = (right, back) => [right * dy - dx * back, -right * dx - dy * back];
  const courseFrom = (x, y) => straightPath(x - dx * 140, y - dy * 140, heading, 430);
  const addCruiser = (id, model, right, back, options) => {
    const [x, y] = inFormation(right, back);
    return addSailingShip(stage, id, model, courseFrom(x, y), period, japanese(options));
  };

  const atago = addCruiser('ATA', 'atago', 0, 0, {
    name: '旗艦 愛宕',
    fate: '沈没',
    fateAt: 76,
    pace: slowToStop(0.34, 0.09, 7),
    poses: poses([71, 0, 0, 0], [73, 4, 1.2, -0.7], [78, 13, 4, -1.8], [83, 34, 13, -6], [87, 58, 40, -16]),
  });
  const takao = addCruiser('TAK', 'atago', 0, 470, {
    name: '高雄',
    fate: '大破',
    fateAt: 76,
    pace: slowToStop(0.42, 0.1, 6),
    poses: poses([73.8, 0, 0, 0], [76, -5, 1, 0.4], [86, -8, 1.6, 0.7]),
  });
  addCruiser('CHK', 'atago', 0, 960, { name: '鳥海' });
  addCruiser('NGP', 'nagato', 0, 1500, { name: '長門' });
  addCruiser('MYP', 'myoko', 950, -120, { name: '妙高' });
  addCruiser('HGP', 'myoko', 950, 350, { name: '羽黒' });

  /** 中央で折れる摩耶。前半部と後半部は同じ動きで進む */
  const mayaPace = slowToStop(0.56, 0.07, 7);
  const maya = addCruiser('MAY', 'mayaA', 950, 820, {
    name: '摩耶',
    fate: '沈没',
    fateAt: 81,
    pace: mayaPace,
    sizeOf: 'atago',
    poses: poses([79.4, 0, 0, 0], [81, -9, 2, 2.4], [83.6, -34, 11, 11], [87, -60, 44, 26]),
  });

  addShip(stage, null, 'mayaB', {
    length: 204,
    path: courseFrom(...inFormation(950, 820)),
    pathTime: period,
    pace: mayaPace,
    poses: poses([79.4, 0, 0, 0], [81, 8, 2, -5], [83.6, 20, 16, -20], [86.5, 30, 50, -34]),
  });

  addCruiser('YMP', 'yamato', 950, 1360, { name: '大和' });
  addCruiser('MUP', 'yamato', 950, 1950, { name: '武蔵' });
  const destroyers = [
    [-480, -250],
    [1450, -60],
    [475, -520],
    [-460, 900],
    [1430, 1200],
    [470, 900],
  ].map(([right, back]) => addCruiser(null, 'jpdd', right, back, {}));
  const darter = [-1050, -760];
  const dace = [2050, 60];

  [
    [71, 60],
    [71.4, 20],
    [71.8, -25],
    [72.2, -70],
  ].forEach(([time, offset]) =>
    launchTorpedo(stage, pos(...inFormation(...darter)), atago, offset, time, 4.6, { halfBeam: 10, splashHeight: 120 }),
  );
  launchTorpedo(stage, pos(...inFormation(...darter)), atago, 120, 71.2, 4.6, { miss: true, past: 900 });
  [
    [73.8, 30],
    [74.2, -60],
  ].forEach(([time, offset]) =>
    launchTorpedo(stage, pos(...inFormation(...darter)), takao, offset, time, 5.4, { halfBeam: 10, splashHeight: 115 }),
  );
  [
    [78, 60],
    [78.3, 20],
    [78.6, -20],
    [78.9, -60],
  ].forEach(([time, offset]) =>
    launchTorpedo(stage, pos(...inFormation(...dace)), maya, offset, time, 4.6, { halfBeam: 10, splashHeight: 120 }),
  );
  launchTorpedo(stage, pos(...inFormation(...dace)), maya, 140, 78.4, 4.6, { miss: true, past: 1200 });
  explode(stage, positionOn(maya, 79.4, 46, 0, 12), 79.4, 2.6);

  // 潜望鏡
  for (const submarine of [darter, dace]) {
    const periscope = new ModelBuilder();
    const [x, y] = inFormation(...submarine);
    periscope.tube([x, -3, -y], [x, 3.2, -y], 0.22, '#20262a', 7);
    periscope.box(x, 3.2, -y, 0.5, 0.6, 0.4, '#20262a');
    stage.add(new THREE.Mesh(periscope.build().solid, shipMaterial));
  }

  burnShip(atago, { t0: 71.2, t1: 90, until: 86, at: [-10, 0, 14], smoke: 1.5, fire: 1.7, count: 240 });
  burnShip(takao, { t0: 74, t1: 90, at: [-20, 0, 14], smoke: 1.4, fire: 1.4, count: 220 });
  burnShip(maya, { t0: 79.4, t1: 90, until: 85, at: [30, 0, 12], smoke: 1.7, fire: 2, count: 220 });
  addOilSlick(stage, positionOn(atago, 80), 240, 74, 900, 16);
  addOilSlick(stage, positionOn(maya, 84), 220, 80, 900, 14);

  // 護衛の駆逐艦が落とす爆雷
  destroyers.slice(0, 5).forEach((ship, i) => {
    for (let j = 0; j < 3; j++)
      addSplash(
        stage,
        positionOn(ship, 74 + i * 1.7 + j * 0.6, -150 - j * 20, (j - 1) * 50),
        74 + i * 1.7 + j * 0.6,
        44,
        0.9,
      );
  });

  addClouds(stage, [-2000, 3000, 1500], {
    area: [12000, 240, 9000],
    count: 90,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.7,
    colA: '#b9988f',
    colB: '#b9988f',
  });
}
