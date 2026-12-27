/* 再生画面の本体。作品の定義（battles/<作品>/battle.js）を受け取って起動し、毎フレーム描く */
import { clamp, smoothstep } from '../math.js';
import { setInsigniaStyle } from '../models/aircraft-parts.js';
import { initAircraft, updateAircraft } from '../show/aircraft.js';
import { blasts } from '../show/attacks.js';
import { fireGlows } from '../show/fires.js';
import { ships, updateShip } from '../show/ships.js';
import { createStages, runFrameTasks, scene, stages } from '../show/stage.js';
import { updateTimed } from '../world/effects/timed.js';
import { updateRigging } from '../world/materials.js';
import { uniforms } from '../world/uniforms.js';
import { updateAutoHide } from './auto-hide.js';
import { bindControls, prepareNarration, setPlaying, showEndCard } from './controls.js';
import { applyOrbit, isWide, limits, orbit } from './free-camera.js';
import { updateHud } from './hud.js';
import { initLabels, updateLabels } from './labels.js';
import { playbackSpeed, updateNarration } from './narration.js';
import {
  adaptQuality,
  camera,
  draw,
  FIRE_COLOR,
  fireLight,
  initRenderer,
  renderer,
  resize,
  skyLight,
  sunLight,
} from './renderer.js';
import { guideSpin } from './ship-guide.js';
import { updateSound } from './sound.js';
import { canvas, element, MODE, reduceMotion, setMode, state } from './state.js';

let battle;
let world;
let updateMap;
let cuts; // 舞台が切り替わる時刻

const shotAt = (time) => battle.shots.find(({ from, to }) => time >= from && time < to) || battle.shots.at(-1);

/* ---------- 1フレーム ---------- */

/** time の場面を描く。elapsed は前のフレームからの実時間（秒） */
export function renderFrame(time, elapsed) {
  uniforms.time.value = time;
  uniforms.clock.value += elapsed;
  uniforms.hour.value = battle.story.minutesAt(time) / 60;

  const shot = shotAt(time);
  if (state.mode === MODE.free && shot.stage !== state.shotStage) setMode(MODE.show);
  enterStage(shot, time);
  for (const ship of ships) if (ship.stage === state.stageGroup) (battle.updateShip || updateShip)(ship, time);
  updateAircraft(time, state.stageGroup);

  moveCamera(shot, time, elapsed);
  updateSunlight();
  updateFireLight(time);
  runFrameTasks(time, state.stageGroup);
  updateTimed(time, camera);
  world.sea.position.set(camera.position.x, 0, camera.position.z);
  draw(fadeAt(time), flashAt(time));
  updateLabels(shot);
}

function enterStage(shot, time) {
  state.shotStage = shot.stage;
  state.stageName = state.mode === MODE.guide ? 'studio' : shot.stage;
  state.stage = battle.stages[state.stageName];
  state.stageGroup = stages[state.stageName];
  for (const name in stages) stages[name].visible = name === state.stageName;
  uniforms.fogDensity.value = scene.fog.density = state.stage.fog;
  uniforms.drift.value = time * (state.stage.drift || 0);
  world.enterStage(state.stage, time, { sunLight, skyLight, scene }, state.stageName);
  updateRigging();
}

function moveCamera(shot, time, elapsed) {
  if (state.mode === MODE.guide) {
    orbit.azimuth += elapsed * guideSpin();
    applyOrbit();
    camera.fov = 32;
  } else if (state.mode === MODE.free) {
    applyOrbit();
    camera.fov = 42;
  } else {
    const [position, target] = shot.camera(clamp((time - shot.from) / (shot.to - shot.from)), time);
    camera.position.copy(position);
    const lookAt = reduceMotion ? target.clone() : addHandShake(position, target, time);
    camera.up.set(0, 1, 0);
    camera.lookAt(lookAt);
    state.lookAt = lookAt;
    camera.fov = shot.fov * (camera.aspect < 1 ? 1.38 : 1);
  }
  const distance = camera.position.distanceTo(state.lookAt);
  // 近いほど遠くの前後があいまいになる。高い空から陸を見下ろすカットは、shot.near で大きくする
  const near = clamp(Math.min(camera.position.y * 0.12, distance * 0.05), 1.2, 40);
  camera.near = isWide() ? battle.wideNear || 500 : (state.mode === MODE.show && shot.near) || near;
  camera.far = isWide() ? 260000 : 70000;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  uniforms.sunInView.value.copy(uniforms.sunInWorld.value).transformDirection(camera.matrixWorldInverse);
}

/** 手持ちカメラの揺れ。近くの爆発で大きくなる */
function addHandShake(position, target, time) {
  const { max, amount } = battle.shake || { max: 4, amount: 0.001 };
  let shake = 0;
  for (const blast of blasts) {
    const age = time - blast.time;
    if (blast.stage === state.stageGroup && age >= 0 && time < blast.time + 2.2)
      shake += blast.strength * Math.exp(-age * 2.4) * clamp(420 / (blast.position.distanceTo(position) + 90), 0, 1.6);
  }
  shake = Math.min(shake, max);
  const clock = uniforms.clock.value;
  const distance = position.distanceTo(target);
  const lookAt = target.clone();
  lookAt.x += (Math.sin(clock * 0.7) + Math.sin(clock * 47) * shake * 2.2) * distance * amount;
  lookAt.y += (Math.sin(clock * 0.93 + 1) + Math.sin(clock * 53) * shake * 2.2) * distance * amount;
  return lookAt;
}

/** 太陽と影。影は注視点のまわりだけに落とす */
function updateSunlight() {
  const hasShadow = !isWide() && !state.stage.indoor;
  sunLight.castShadow = hasShadow;
  if (!hasShadow) {
    sunLight.target.position.set(0, 0, 0);
    sunLight.position.copy(uniforms.sunInWorld.value).multiplyScalar(5000);
    return;
  }
  const radius = clamp(camera.position.distanceTo(state.lookAt) * 0.62, 130, 1500);
  const step = ((radius * 2) / sunLight.shadow.mapSize.x) * 8; // 影のちらつきを防ぐため、画素の倍数で動かす
  const center = state.lookAt.clone();
  center.x = Math.round(center.x / step) * step;
  center.z = Math.round(center.z / step) * step;
  center.y = 0;
  sunLight.target.position.copy(center);
  sunLight.position.copy(center).addScaledVector(uniforms.sunInWorld.value, 3200);
  const shadowCamera = sunLight.shadow.camera;
  shadowCamera.left = shadowCamera.bottom = -radius;
  shadowCamera.right = shadowCamera.top = radius;
  shadowCamera.near = 200;
  shadowCamera.far = 6400;
  shadowCamera.updateProjectionMatrix();
  sunLight.shadow.normalBias = radius * 0.0009;
}

/** 照り返し。点光源は1つだけなので、いちばん強い爆発か火災に合わせる */
function updateFireLight(time) {
  const { max, power } = battle.blastLight || { max: 10, power: 4.5e3 };
  let strongest = 0;
  for (const blast of blasts) {
    const age = time - blast.time;
    if (blast.isDark || blast.stage !== state.stageGroup || age < 0 || time >= blast.time + 3) continue;
    const light = blast.strength * blast.strength * Math.exp(-age * 2.2);
    if (light <= strongest) continue;
    strongest = light;
    fireLight.position.copy(blast.position).setY(blast.position.y + 45);
  }
  fireLight.intensity = Math.min(strongest, max) * power;
  fireLight.color.set(FIRE_COLOR);

  const clock = uniforms.clock.value;
  for (const { stage, t0, t1, positionAt, intensity, color = FIRE_COLOR } of fireGlows) {
    if (stage !== state.stageGroup || time < t0 || time > t1) continue;
    const flicker = 1 + Math.sin(clock * 9) * 0.16 + Math.sin(clock * 23) * 0.09;
    const light = intensity * flicker * clamp((time - t0) * 2) * clamp((t1 - time) * 1.5);
    if (light <= fireLight.intensity) continue;
    fireLight.intensity = light;
    fireLight.color.set(color);
    fireLight.position.copy(positionAt(time));
  }
}

function fadeAt(time) {
  if (state.mode !== MODE.show) return 0;
  const { duration } = battle.story;
  let fade = 0;
  for (const cut of cuts) fade = Math.max(fade, 1 - clamp(Math.abs(time - cut) / 0.42));
  if (battle.fadeIn !== false && time < 0.5) fade = Math.max(fade, 1 - time * 2);
  if (time > duration - 1.6) fade = Math.max(fade, smoothstep(duration - 1.6, duration, time) * 0.55);
  return fade;
}

function flashAt(time) {
  if (reduceMotion) return 0;
  let flash = 0;
  for (const [start, strength] of battle.flashes) if (time >= start) flash += strength * Math.exp(-(time - start) * 7);
  return flash;
}

/* ---------- 再生 ---------- */

let lastFrame = 0;
let frameCount = 0;

function loop(now) {
  requestAnimationFrame(loop);
  const elapsed = Math.min(0.1, (now - lastFrame) / 1000 || 0);
  lastFrame = now;
  const previousTime = state.time;
  if (state.playing && state.mode !== MODE.guide) {
    state.time = Math.min(battle.story.duration, state.time + elapsed * playbackSpeed());
    if (state.time >= battle.story.duration) {
      setPlaying(false);
      showEndCard(true);
    }
  }
  if (!state.started) state.time = battle.previewTime(now / 1000);
  renderFrame(state.time, elapsed);
  if (state.started) {
    updateHud(battle.story);
    updateNarration(battle.story.captions);
    updateAutoHide();
    updateSound(previousTime, state.time, battle.gunfire);
    if (++frameCount % 3 === 0) updateMap();
  }
  adaptQuality(elapsed);
}

/* ---------- 起動 ---------- */

const LOADING_STEPS = 5;

function showFailure(message) {
  const paragraph = document.createElement('p');
  paragraph.textContent = message;
  element('load').replaceChildren(paragraph);
}

/** 読み込みの進み具合。画面を描き直せるよう、いったんブラウザに処理を返す */
function createProgress(total) {
  let done = 0;
  return (message) => {
    done++;
    element('bar').style.width = Math.min(100, (done / total) * 100) + '%';
    if (message) element('lt').textContent = message;
    return new Promise((resolve) => setTimeout(resolve, 0));
  };
}

export async function startPlayer(definition) {
  battle = definition;
  const { shots } = battle;
  cuts = shots.filter((shot, i) => i && shot.stage !== shots[i - 1].stage).map((shot) => shot.from);
  Object.assign(limits, battle.freeCamera);
  bindControls(battle, { shotAt, renderFrame });
  try {
    initRenderer();
  } catch {
    showFailure('この端末ではWebGL 2を使えないため、3D表示を開始できません。別のブラウザでお試しください。');
    return;
  }
  try {
    const progress = createProgress(Object.keys(battle.images).length + LOADING_STEPS);
    await progress('地形を読み込んでいます');
    if (battle.insignia) setInsigniaStyle(battle.insignia);
    createStages(Object.keys(battle.stages));
    world = await battle.createWorld(renderer, progress);
    scene.add(world.sea, world.sky, ...world.terrain);
    await progress('艦艇を組み立てています');
    initAircraft(battle.aircraft);
    await progress();
    battle.buildScenes();
    await progress('最終準備をしています');
    initLabels(battle.labelRules, battle.places());
    battle.addExtraLabels?.();
    updateMap = battle.createMap(world);
    resize();
    new ResizeObserver(resize).observe(canvas);
    renderFrame(battle.previewTime(0), 0);
    progress();
    state.ready = true;
    element('load').hidden = true;
    element('go').disabled = false;
    element('go').textContent = '再生する';
    requestAnimationFrame(loop);
    prepareNarration();
  } catch (error) {
    console.error(error);
    showFailure('3D表示の準備中に問題が起きました。再読み込みしてください。');
  }
}
