/* 午前1時48分。比叡と暁が探照灯をつけ、アトランタが撃たれる */
import { explode, launchTorpedo } from '../../../shared/show/attacks.js';
import { burnShip, fireGlows } from '../../../shared/show/fires.js';
import { path, poses, positionOn, slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { bombard, every, trackWithSearchlight } from '../gunfire.js';
import { addSailingShip, frame } from '../ships.js';

const PERIOD = [113, 145];

export function buildSearchlight() {
  const stage = stages.searchlight;
  const at = frame([-4400, 3000], 0);
  const sail = (id, model, name, x, y, heading, distance, options) =>
    addSailingShip(stage, id, model, straightPath(...at(x, -y), heading, distance), PERIOD, { name, ...options });

  const hiei = sail('HIF', 'kongo', '戦艦 比叡', -760, 620, -42, 330);
  const akatsuki = sail('AKA', 'jpdd', '駆逐艦 暁', -330, 860, -50, 420, {
    fate: '沈没',
    fateAt: 142.2,
    pace: slowToStop(0.72, 0.08, 7),
    poses: poses([137.6, 0, 0, 0], [140, -8, 1.6, -3], [142.4, -24, 6, -9], [145, -48, 18, -18]),
  });
  sail('KRF', 'kongo', '戦艦 霧島', -1500, 1160, -42, 330);
  sail('IKF', 'jpdd', null, -760, 1220, -46, 380);
  sail('INF', 'jpdd', null, -1180, 1560, -46, 380);

  const atlanta = sail('ATL', 'atlanta', '軽巡 アトランタ', 520, -260, 104, 300, {
    fate: '大破',
    fateAt: 129,
    pace: slowToStop(0.46, 0.12, 6),
    poses: poses([128.4, 0, 0, 0], [129, -5, -1.2, 0.8], [131, 3, 1.4, -0.8], [138, 5, 1.9, -1.2]),
  });
  const sanFrancisco = sail('SFF', 'neworleans', '重巡 サンフランシスコ', 660, -960, 102, 330);
  const portland = sail('POF', 'neworleans', '重巡 ポートランド', 760, -1420, 102, 330);
  const sterett = addSailingShip(stage, 'STF', 'ddus', path(at(300, -460), at(170, -640), at(-20, -700)), PERIOD, {
    name: '駆逐艦 ステレット',
  });
  const laffey = addSailingShip(stage, 'LAF', 'ddus2', path(at(120, -500), at(-60, -640), at(-260, -660)), PERIOD, {
    name: '駆逐艦 ラフィー',
  });

  trackWithSearchlight(hiei, atlanta, 115.9, 131.6, { at: [12, 0, 12], width: 62, sweepFrom: 34, glow: 6500 });
  trackWithSearchlight(akatsuki, atlanta, 116.9, 138.2, { mount: [10, 0, 17], width: 44, sweepFrom: -28, glow: 0 });

  // アトランタへの集中砲火と、撃ち返し
  bombard(hiei, atlanta, every(118.4, 2.6, 5), { guns: 'battleship', hits: 1, blast: 1.2, at: [0, 40] });
  bombard(akatsuki, atlanta, every(119.6, 1.5, 7), { hits: 2, at: [-50, 50] });
  bombard(atlanta, akatsuki, every(119, 0.9, 10), { hits: 3, splash: 36 });
  launchTorpedo(stage, positionOn(akatsuki, 121.4), atlanta, 6, 128.4, 7, { halfBeam: 8, splashHeight: 130 });
  launchTorpedo(stage, positionOn(akatsuki, 121.4), atlanta, 130, 128.2, 7, { miss: true });
  explode(stage, positionOn(atlanta, 128.5, 6, -8, 10), 128.5, 1.6);

  // 味方のサンフランシスコの弾がアトランタにも当たる
  bombard(sanFrancisco, atlanta, every(131.4, 1.7, 4), { guns: 'cruiser', hits: 1, blast: 0.9, at: [14, 40] });

  // 暁に集まる砲火
  for (const [ship, from, guns] of [
    [sterett, 135.6, 'destroyer'],
    [laffey, 136, 'destroyer'],
    [portland, 136.2, 'cruiser'],
    [sanFrancisco, 138, 'cruiser'],
  ])
    bombard(ship, akatsuki, every(from, 1.15, 6), { guns, hits: 2, at: [-46, 46], blast: 0.8, splash: 70 });
  explode(stage, positionOn(akatsuki, 140.6, -10, 0, 8), 140.6, 2.4);

  burnShip(atlanta, { t0: 120.4, t1: 145, at: [24, 0, 20], smoke: 0.8, fire: 1.1, heat: 1 });
  burnShip(atlanta, { t0: 128.6, t1: 145, at: [0, 0, 12], smoke: 1, fire: 1.3, heat: 1 });
  burnShip(atlanta, { t0: 133, t1: 145, at: [-34, 0, 10], smoke: 0.7, fire: 0.9, heat: 1 });
  burnShip(akatsuki, { t0: 137.4, t1: 145, at: [16, 0, 9], smoke: 0.9, fire: 1.3, heat: 1 });
  burnShip(akatsuki, { t0: 139, t1: 145, at: [-26, 0, 7], smoke: 0.9, fire: 1.2, heat: 1 });
  fireGlows.push(
    { stage, t0: 131.6, t1: 137.2, positionAt: (time) => positionOn(atlanta, time, 0, 0, 44), intensity: 9000 },
    { stage, t0: 137.4, t1: 145, positionAt: (time) => positionOn(akatsuki, time, 0, 0, 40), intensity: 9500 },
  );
  addOilSlick(stage, positionOn(akatsuki, 142), 170, 140, 900, 8);
}
