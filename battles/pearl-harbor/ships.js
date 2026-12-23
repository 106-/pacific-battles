/* 真珠湾の艦の置き方と動き。湾内ではほとんど揺れず、係留位置からゆっくり動き出す */
import { clamp, DEG, easeInOut, smoothstep } from '../../shared/math.js';
import { addShip, attitudeAt, poseAt, setWakeStrength } from '../../shared/show/ships.js';
import { stages } from '../../shared/show/stage.js';
import { uniforms } from '../../shared/world/uniforms.js';

/** 米艦の名札の既定値 */
export const american = (options) => ({ side: 'us', length: 180, labelHeight: 48, ...options });

/**
 * 湾内に艦を置く。options は addShip と同じものに加えて次を使う
 *   condition … 'lost'（沈没・大破）, 'damaged', 'intact'。名札の色と位置図に使う
 *   steady … はじめから一定の速さで走っている
 */
export const moor = (id, model, at, heading, options = {}) =>
  addShip(stages.harbor, id, model, { at, heading, pace: options.steady ? undefined : easeInOut, ...options });

/** 航路の向き。動き始めは係留時の向きから少しずつ回す */
function yawAt(ship, time) {
  const heading = ship.heading * DEG;
  if (!ship.curve) return heading;
  const [start, end] = ship.pathTime;
  const linear = clamp((time - start) / (end - start));
  const progress = ship.steady ? linear : ship.pace(linear);
  if (progress <= 0.002 && !ship.steady) return heading;
  const tangent = ship.curve.getTangentAt(Math.min(progress, 0.999));
  const turn = Math.atan2(-tangent.z, tangent.x) - heading;
  return heading + Math.atan2(Math.sin(turn), Math.cos(turn)) * (ship.steady ? 1 : smoothstep(0, 0.12, progress));
}

/** 航跡は動き始めと止まる前に薄くする */
function wakeStrengthAt(ship, time) {
  if (!ship.curve) return 1;
  const [start, end] = ship.pathTime;
  return Math.sin(Math.PI * clamp((time - start) / (end - start))) ** 0.6;
}

/** shared/show/ships.js の updateShip の代わりに、毎フレーム呼ばれる */
export function updateShip(ship, time) {
  const { position } = poseAt(ship, time);
  const { roll, sink, pitch } = attitudeAt(ship, time);
  ship.position = position;
  ship.yaw = yawAt(ship, time);
  ship.node.position.set(position.x, -sink, position.z);
  ship.node.rotation.set(0, ship.yaw, 0);

  const phase = ship.swayPhase;
  const sway =
    ship.stage === stages.harbor
      ? { roll: Math.sin(uniforms.clock.value * 0.5 + phase) * 0.0016, pitch: 0 }
      : { roll: Math.sin(time * 0.55 + phase) * 0.012, pitch: Math.sin(time * 0.7 + phase * 1.7) * 0.009 };
  ship.body.rotation.set(roll * DEG + sway.roll, 0, pitch * DEG + sway.pitch);
  ship.body.position.y = ship.lift || 0;

  if (ship.wake) setWakeStrength(ship, wakeStrengthAt(ship, time));
  ship.onUpdate?.(time);
}
