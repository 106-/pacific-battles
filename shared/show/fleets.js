/* 海図の上の部隊。作中の時刻（時）に合わせて航路を進む大きな模型 */
import { mix } from '../math.js';
import { addRoute } from '../world/effects/chart-marks.js';
import { uniforms } from '../world/uniforms.js';
import { addShip, createShipModel } from './ships.js';
import { stages } from './stage.js';

/**
 * fleets の各要素:
 *   id, name, side, color, model
 *   route … [時刻（時）, 東経, 緯度] の並び
 *   from, end, fate … 現れる時刻、失われる時刻と結末
 *   laterFate … [時刻, 結末]。結末の表示を途中で変える
 *   chart … 載せる海図の舞台（省略すると chart）
 *   scale … 模型の倍率
 *   escorts … 並べる艦 [形, x, z]
 */
export function addFleets(fleets, { fromLonLat, lastHour, routeWidth }) {
  for (const fleet of fleets) {
    const { id, chart = 'chart', model, name, side, route, color, scale, escorts = [] } = fleet;
    const stage = stages[chart];
    const locate = ([longitude, latitude]) => fromLonLat(longitude, latitude, 0, chart);
    const ship = addShip(stage, 'm_' + id, model, {
      name,
      side,
      labelHeight: 900,
      length: 250,
      fleet,
      locate,
    });
    ship.node.scale.setScalar(scale);
    ship.node.traverse((object) => {
      if (object.isMesh) object.castShadow = false;
    });
    for (const [escort, x, z] of escorts) {
      const mesh = createShipModel(escort, false);
      mesh.position.set(x, 0, z);
      ship.body.add(mesh);
    }
    const points = [];
    for (let hour = Math.max(route[0][0], fleet.from ?? route[0][0]); hour <= (fleet.end ?? lastHour); hour += 1.5)
      points.push([hour, locate(fleetPosition(fleet, hour))]);
    addRoute(stage, points, color, routeWidth);
  }
}

/** 作中の時刻 hour の [東経, 緯度] */
export function fleetPosition({ route }, hour) {
  if (hour <= route[0][0]) return route[0].slice(1);
  const next = route.findIndex(([h]) => hour < h);
  if (next < 0) return route.at(-1).slice(1);
  const [h0, lon0, lat0] = route[next - 1];
  const [h1, lon1, lat1] = route[next];
  const t = (hour - h0) / (h1 - h0);
  return [mix(lon0, lon1, t), mix(lat0, lat1, t)];
}

export function updateFleet(ship) {
  const { fleet, node, body } = ship;
  const hour = uniforms.hour.value;
  const position = ship.locate(fleetPosition(fleet, hour));
  const before = fleetPosition(fleet, hour - 1.5);
  const after = fleetPosition(fleet, hour + 1.5);
  const dx = after[0] - before[0];
  const dy = after[1] - before[1];
  if (Math.hypot(dx, dy) > 0.004) ship.yaw = Math.atan2(dy, dx);

  const isSunk = Boolean(fleet.end && hour > fleet.end);
  const sway = Math.sin(uniforms.clock.value * 0.7 + ship.swayPhase) * 0.02;
  ship.position = position;
  node.visible = hour >= (fleet.from ?? -1);
  node.rotation.y = ship.yaw || 0;
  node.position.set(position.x, isSunk ? -60 : 0, position.z);
  body.rotation.set(isSunk ? 0.5 : 0, 0, isSunk ? -0.16 : sway);
  ship.isSunk = isSunk;
  ship.fate = isSunk ? fateAt(fleet, hour) : '';
}

const fateAt = ({ fate, laterFate }, hour) => (laterFate && hour > laterFate[0] ? laterFate[1] : fate);
