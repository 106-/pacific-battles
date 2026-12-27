/* 突入する機、撃たれる機、甲板の破れなど、この作品だけの部品 */
import { createRandom, mix } from '../../shared/math.js';
import { ModelBuilder } from '../../shared/models/geometry.js';
import { addFlight, planePose } from '../../shared/show/aircraft.js';
import { addClouds, explode } from '../../shared/show/attacks.js';
import { DECK_HEIGHTS } from '../../shared/show/carriers.js';
import { onStageFrame } from '../../shared/show/stage.js';
import { addParticles, MOTION } from '../../shared/world/effects/particles.js';
import { shipMaterial } from '../../shared/world/materials.js';

/** 戦場の遠くに散らす雲 */
export const addSkyClouds = (stage, [x, y] = [0, 0], options = {}) =>
  addClouds(stage, [x, y, 1800], {
    area: [15000, 240, 11000],
    count: 95,
    sizeFrom: 700,
    sizeTo: 1900,
    opacity: 0.62,
    ...options,
  });

/** 経路に沿って引く、炎と煙の尾 */
function addFireTrail(stage, points, t0, t1, options = {}) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  addParticles(
    stage,
    Array.from({ length: 8 }, (_, i) => curve.getPointAt(i / 7)),
    {
      motion: MOTION.smoke,
      t0,
      t1,
      pathTime: [t0, t1],
      life: 5.5,
      rise: 8,
      sizeFrom: 7,
      sizeTo: 38,
      spread: 6,
      count: 280,
      heat: 2.2,
      glow: 4,
      opacity: 0.74,
      area: [1, 1, 1],
      ...options,
    },
  );
}

/** 炎に包まれて艦へ突っ込む機。points の終わりが当たるところ */
export function crashInto(stage, type, points, t0, t1, strength = 1.6) {
  const flight = addFlight(stage, type, points, t0, t1, { scale: 2, bank: 0.5 });
  addFireTrail(stage, points, t0, t1);
  explode(stage, points.at(-1), t1, strength);
  return flight;
}

/**
 * 編隊の1機が撃たれ、炎を引いて落ちる。flight は抜ける前の編隊、drift は落ちるまでに動く量 [東, 高さ, 南]
 * 戻り値は撃たれるまでの飛行（射撃の的に使う）
 */
export function shootFromFormation(stage, type, flight, slot, hitAt, drift, seconds = 6) {
  const at = (t) => planePose(flight, mix(flight.t0, hitAt, t), slot).position;
  const cruising = addFlight(stage, type, [at(0), at(0.5), at(1)], flight.t0, hitAt, { scale: flight.scale });
  const [x, y, z] = drift;
  const hit = at(1);
  const falling = [0, 0.33, 0.68, 1].map((t) => hit.clone().add(new THREE.Vector3(x * t, y * t ** 1.7, z * t)));
  addFlight(stage, type, falling, hitAt, hitAt + seconds, { scale: flight.scale, ease: 1.1, bank: 0.3 });
  addFireTrail(stage, falling, hitAt, hitAt + seconds);
  explode(stage, hit, hitAt, 0.4);
  return cruising;
}

/**
 * 飛行甲板の破れ。黒く焼けた穴と、めくれた板を重ねる
 * forward: 穴の中心（艦首が正） / size: [長さ, 幅] / from: 現れる時刻
 */
export function addDeckWound(ship, forward, [length, width], from, seed = 3) {
  const random = createRandom(seed);
  const deck = DECK_HEIGHTS[ship.sizeOf];
  const shape = new ModelBuilder();
  const outline = (scale) =>
    Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const radius = scale * (0.78 + random() * 0.4);
      return [forward + Math.cos(angle) * radius * length * 0.5, Math.sin(angle) * radius * width * 0.5];
    });
  shape.extrude(outline(1.12), deck + 0.02, deck + 0.1, '#3b332b');
  shape.extrude(outline(0.8), deck + 0.1, deck + 0.2, '#14110f');
  for (let i = 0; i < 46; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 0.55 + random() * 0.5;
    shape.box(
      forward + Math.cos(angle) * radius * length * 0.5,
      deck + 0.1,
      Math.sin(angle) * radius * width * 0.5,
      1 + random() * 4.5,
      0.3 + random() * 1.8,
      0.5 + random() * 2,
      ['#2a231d', '#4c4034', '#6b5a45', '#1b1714'][i % 4],
      { rotation: random() * 3 },
    );
  }
  const wound = new THREE.Mesh(shape.build().solid, shipMaterial);
  ship.body.add(wound);
  onStageFrame(ship.stage, (time) => (wound.visible = time >= from));
}
