/* 自由視点。注視点のまわりを回るカメラで、艦艇図鑑でも使う */
import { clamp } from '../math.js';
import { camera } from './renderer.js';
import { canvas, MODE, setMode, state } from './state.js';

/** azimuth, elevation: 注視点から見たカメラの方角と仰角（ラジアン） */
export const orbit = {
  target: new THREE.Vector3(),
  distance: 800,
  azimuth: 0,
  elevation: 0.4,
  minDistance: 30,
  maxDistance: 9000,
};

/* 作品ごとに変えられる範囲。wide は海図のような広い舞台 */
export const limits = {
  floor: 4, // カメラの高さの下限
  wideFloor: 5000,
  wideDistance: 95000,
  wideStart: 95000, // 自由視点に入るときの距離の上限
  guidePan: 80,
};
const DISTANCE = 9000;

export const isWide = () => state.stage?.surface === 'chart';

/** いまの番組カメラの位置から自由視点に移る */
export function enterFreeCamera() {
  const offset = camera.position.clone().sub(state.lookAt);
  const distance = offset.length();
  orbit.target.copy(state.lookAt);
  orbit.target.y = clamp(orbit.target.y, 0, 400);
  orbit.distance = clamp(distance, 60, isWide() ? limits.wideStart : DISTANCE);
  orbit.azimuth = Math.atan2(offset.x, offset.z);
  orbit.elevation = clamp(Math.asin(clamp(offset.y / distance, -1, 1)), 0.04, 1.5);
  orbit.minDistance = 40;
  orbit.maxDistance = isWide() ? limits.wideDistance : DISTANCE;
  setMode(MODE.free);
}

export function applyOrbit() {
  const { target, distance, azimuth, elevation } = orbit;
  const horizontal = Math.cos(elevation);
  camera.position.set(
    target.x + Math.sin(azimuth) * horizontal * distance,
    Math.max(isWide() ? limits.wideFloor : limits.floor, target.y + Math.sin(elevation) * distance),
    target.z + Math.cos(azimuth) * horizontal * distance,
  );
  state.lookAt = target.clone();
  camera.lookAt(target);
}

function pan(dx, dy) {
  const scale = orbit.distance * 0.0014;
  if (state.mode === MODE.guide) {
    orbit.target.y = clamp(orbit.target.y + dy * scale, 0, limits.guidePan);
    return;
  }
  const sin = Math.sin(orbit.azimuth);
  const cos = Math.cos(orbit.azimuth);
  orbit.target.x += (-dx * cos - dy * sin) * scale;
  orbit.target.z += (dx * sin - dy * cos) * scale;
}

function rotate(dx, dy) {
  orbit.azimuth -= dx * 0.0052;
  orbit.elevation = clamp(orbit.elevation + dy * 0.0042, 0.03, 1.52);
}

const zoom = (factor) => {
  orbit.distance = clamp(orbit.distance * factor, orbit.minDistance, orbit.maxDistance);
};

/** ドラッグで回転、右ドラッグ・Shift＋ドラッグ・2本指で平行移動、ホイールとピンチで拡大縮小 */
export function bindFreeCamera() {
  const pointers = new Map();
  let pinchDistance = 0;

  canvas.addEventListener('pointerdown', (event) => {
    if (!state.started) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, button: event.button });
    pinchDistance = 0;
  });

  canvas.addEventListener('pointermove', (event) => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (state.mode === MODE.show) {
      if (Math.hypot(dx, dy) < 5) return;
      enterFreeCamera();
    }
    if (pointers.size === 1) {
      if (pointer.button === 2 || event.shiftKey) pan(dx, dy);
      else rotate(dx, dy);
    } else {
      const [, other] = [...pointers].find(([id]) => id !== event.pointerId);
      const distance = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (pinchDistance) zoom(pinchDistance / distance);
      pinchDistance = distance;
      pan(dx * 0.5, dy * 0.5);
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });

  const release = (event) => {
    pointers.delete(event.pointerId);
    pinchDistance = 0;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (!state.started) return;
      event.preventDefault();
      if (state.mode === MODE.show) enterFreeCamera();
      zoom(Math.exp(event.deltaY * 0.0011));
    },
    { passive: false },
  );
}
