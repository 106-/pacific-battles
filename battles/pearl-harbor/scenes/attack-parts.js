/* 湾内の攻撃に共通する部品 */
import { pos } from '../../../shared/math.js';
import { addFlight, dropBomb } from '../../../shared/show/aircraft.js';
import { stages } from '../../../shared/show/stage.js';
import { addArrow } from '../../../shared/world/effects/chart-marks.js';

/** 進路や航路の矢印。points は [東, 北, 高さ] の並び */
export const addHarborArrow = (points, options) =>
  addArrow(
    stages.harbor,
    points.map((point) => pos(...point)),
    options,
  );

/**
 * 艦爆1機の急降下。course は目標からの差 [東, 北, 高さ] の並びで、最後の1つ前までに爆弾を落とす。
 * [x, y] に time に着弾し、爆弾は height の高さで消える
 */
export function diveOn([x, y], time, course, { releaseFrom, height }) {
  const at = ([dx, dy, altitude]) => pos(x + dx, y + dy, altitude);
  addFlight(stages.harbor, 'val', course.map(at), time - 7.2, time + 5.2, { scale: 2.3 });
  dropBomb(stages.harbor, at(releaseFrom), pos(x, y, height), time - 1.1, time);
}
