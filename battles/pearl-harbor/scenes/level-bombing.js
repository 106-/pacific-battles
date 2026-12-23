/* 水平爆撃：戦艦の列に沿って南西から北東へ */
import { pos } from '../../../shared/math.js';
import { addFlight, dropBomb, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { explode } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { fromFordIsland } from '../geography.js';
import { addHarborArrow } from './attack-parts.js';

/** 編隊ごとの、戦艦の列からの横のずれ */
const LANES = [0, 34, -22, 14, -40, 20];

/** [島の長軸に沿った位置, 直交する位置, 命中の時刻] */
const HITS = [
  [640, -598, 168.6],
  [352, -600, 169.5],
  [610, -634, 170.2],
  [905, -596, 170.9],
];
const NEAR_MISS = [842, -660, 171.2];

/** アリゾナの弾薬庫に届いた爆弾。カメラが追う */
export let arizonaBomb;

export function buildLevelBombing() {
  const stage = stages.harbor;
  const formations = LANES.map((lane, i) => {
    const delay = i * 1.5;
    const course = [-7200, -3400, 0, 3600, 7200].map((along) => pos(...fromFordIsland(along, -612 + lane, 3000)));
    return addFlight(stage, 'kateB', course, 155.5 + delay, 180.5 + delay, {
      scale: 4.2,
      formation: vFormation(5, 74, 0),
      dropAt: 165.2 + delay * 0.86,
      typeAfterDrop: 'kateN',
    });
  });
  trackedFlights.levelBombers = formations[0];

  addHarborArrow(
    [-5200, -2600, 0, 1600].map((along) => fromFordIsland(along, -612, 900)),
    { t0: 161.5, t1: 164.4, end: 166.6, width: 80, color: '#e0641f' },
  );

  for (const [along, across, time] of HITS) {
    dropFromAltitude(stage, along, across, time);
    explode(stage, pos(...fromFordIsland(along, across, 10)), time, 0.8);
  }
  const [along, across, time] = NEAR_MISS;
  dropFromAltitude(stage, along, across, time);
  addSplash(stage, pos(...fromFordIsland(along, across)), time, 120, 1.3);

  arizonaBomb = dropFromAltitude(stage, 800, -600, 172);
}

/** 高度3000mから、手前1900mで投下する */
const dropFromAltitude = (stage, along, across, time) =>
  dropBomb(
    stage,
    pos(...fromFordIsland(along - 1900, across, 2990)),
    pos(...fromFordIsland(along, across, 6)),
    time - 6.4,
    time,
    5,
  );
