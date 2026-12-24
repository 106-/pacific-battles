/* 位置図に重ねる、カメラの位置（点）と視野（扇形） */
import { camera } from './renderer.js';

const DEGREE = Math.PI / 180;
const VIEW_COLOR = 'rgba(255,250,235,.26)';
const EYE_COLOR = '#fff8e6';

const direction = new THREE.Vector3();

/** center から、カメラの向きに、画面の横幅と同じ角度の扇形を描く（図は上が北） */
export function drawViewCone(context, center, length) {
  camera.getWorldDirection(direction);
  const angle = Math.atan2(direction.z, direction.x);
  const halfWidth = Math.atan(Math.tan((camera.fov * DEGREE) / 2) * camera.aspect);
  context.fillStyle = VIEW_COLOR;
  context.beginPath();
  context.moveTo(...center);
  context.arc(...center, length, angle - halfWidth, angle + halfWidth);
  context.fill();
}

/** カメラの位置の点。図の外にいるときは、いちばん近い縁に描く */
export function drawEye(context, [x, y], radius) {
  const { width, height } = context.canvas;
  const keepInside = (value, size) => Math.min(Math.max(value, radius), size - radius);
  context.fillStyle = EYE_COLOR;
  context.beginPath();
  context.arc(keepInside(x, width), keepInside(y, height), radius, 0, 7);
  context.fill();
}
