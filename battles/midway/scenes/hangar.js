/* 空母の格納庫。九七式艦攻の兵装転換（魚雷→爆弾→魚雷） */
import { clamp, createRandom, mix } from '../../../shared/math.js';
import { ModelBuilder } from '../../../shared/models/geometry.js';
import { aircraftMeshes } from '../../../shared/show/aircraft.js';
import { onStageFrame, stages } from '../../../shared/show/stage.js';
import { shipMaterial } from '../../../shared/world/materials.js';

const LENGTH = 132;
const WIDTH = 25;
const HEIGHT = 6.6;
const WALL = '#8d948f';
const FRAME = '#7d847f';
const TORPEDO = '#7d8787';
const TORPEDO_HEAD = '#3a3f42';
const BOMB = '#565d54';
const UNIFORMS = ['#b9b39c', '#a39d86', '#c4bfab', '#8f8a72'];
const uniformColor = (i) => UNIFORMS[i % UNIFORMS.length];
export function buildHangar() {
  const stage = stages.hangar;
  addRoom(stage);
  addLamps(stage);
  const planes = addPlanes(stage);
  const crews = addLoadingCrews(stage);
  addCrowd(stage);
  onStageFrame(stage, (time) => {
    for (const plane of planes) plane.update(time);
    for (const crew of crews) crew.update(time);
  });
}

function addMesh(stage, builder, { castShadow = false, receiveShadow = false } = {}) {
  const mesh = new THREE.Mesh(builder.build().solid, shipMaterial);
  Object.assign(mesh, { castShadow, receiveShadow });
  stage.add(mesh);
  return mesh;
}

function addRoom(stage) {
  const room = new ModelBuilder();

  // 床
  room.box(0, -0.4, 0, LENGTH, 0.4, WIDTH, '#5d625f');
  for (let i = 0; i < 22; i++) room.box(-LENGTH / 2 + i * 6.1, 0.005, 0, 0.12, 0.02, WIDTH, '#4b504d');

  // 側壁、床の白線、肋骨、配管
  room.mirror((side) => {
    room.box(0, 0, side * (WIDTH / 2 + 0.2), LENGTH, HEIGHT, 0.4, WALL);
    room.box(0, 0.01, side * 7.9, LENGTH, 0.02, 0.16, '#c9b45a');
    for (let i = 0; i < 23; i++) {
      const x = -LENGTH / 2 + i * 6;
      room.box(x, 0, side * (WIDTH / 2 - 0.25), 0.55, HEIGHT, 0.5, FRAME);
      room.tube(
        [x + 0.5, HEIGHT - 1.6, side * (WIDTH / 2 - 0.2)],
        [x + 0.5, HEIGHT, side * (WIDTH / 2 - 2.4)],
        0.16,
        FRAME,
        4,
      );
    }
    for (const [y, radius, color] of [
      [4.4, 0.16, '#6b726d'],
      [5, 0.1, '#7a3b34'],
      [5.6, 0.16, '#6b726d'],
    ]) {
      const z = side * (WIDTH / 2 - 0.5);
      room.tube([-LENGTH / 2, y, z], [LENGTH / 2, y, z], radius, color, 6);
    }
  });

  // 天井と梁
  room.box(0, HEIGHT, 0, LENGTH, 0.3, WIDTH, '#777e79', { hasBottom: true });
  for (let i = 0; i < 23; i++)
    room.box(-LENGTH / 2 + i * 6, HEIGHT - 0.75, 0, 0.4, 0.75, WIDTH, '#6d746f', { hasBottom: true });

  // 前後の壁と防火扉
  room.box(-LENGTH / 2, 0, 0, 0.4, HEIGHT, WIDTH, FRAME);
  room.box(LENGTH / 2, 0, 0, 0.4, HEIGHT, WIDTH, FRAME);
  for (const x of [-LENGTH / 2 + 0.3, LENGTH / 2 - 0.3])
    for (let i = 0; i < 7; i++) room.box(x, 0.4, -9 + i * 3, 0.16, 5, 2.5, i % 2 ? '#6b726d' : '#747b76');
  addRacks(room);
  addScatteredBombs(room);
  addMesh(stage, room, { receiveShadow: true });
}

function addBomb(builder, x, y, z, angle = 0, color = BOMB) {
  const LENGTH = 2.7;
  const RADIUS = 0.36;
  const at = (forward) => [x + Math.cos(angle) * LENGTH * forward, y, z + Math.sin(angle) * LENGTH * forward];
  builder.tube(at(-0.5), at(0.32), RADIUS, color, 10);
  builder.tube(at(0.32), at(0.5), RADIUS, color, 10, 0.05);
  const [tailX, , tailZ] = at(-0.55);
  builder.box(tailX, y - 0.5, tailZ, 0.5, 1, 0.06, color, { rotation: -angle });
}

/** 壁ぎわの架台。右舷側に爆弾3発、左舷側に魚雷1本 */
function addRacks(builder) {
  for (let i = 0; i < 9; i++) {
    const x = -50 + i * 12.4;
    builder.box(x, 0, 10.6, 4.2, 0.35, 1.8, '#5b4a35');
    for (const z of [10.1, 10.9, 10.5]) addBomb(builder, x, 0.75, z);
    builder.box(x, 0, -10.6, 4.2, 0.35, 1.8, '#5b4a35');
    builder.tube([x - 2.7, 0.72, -10.4], [x + 2.2, 0.72, -10.4], 0.24, TORPEDO, 9);
    builder.tube([x + 2.2, 0.72, -10.4], [x + 2.8, 0.72, -10.4], 0.24, TORPEDO_HEAD, 9, 0.08);
  }
}

/** 外したまま床に置かれた爆弾 */
function addScatteredBombs(builder) {
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    addBomb(builder, -46 + ((i * 31) % 92), 0.4, side * (8.7 + (i % 3) * 0.5), 0.4 + i, i % 3 ? BOMB : '#4c534b');
  }
}

function addLamps(stage) {
  const lamps = new ModelBuilder();
  for (let i = 0; i < 11; i++)
    lamps.mirror((side) => lamps.box(-60 + i * 12, HEIGHT - 1, side * 5.4, 2.2, 0.16, 0.42, '#ffffff'));
  const glowing = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4, 2.6), fog: false });
  stage.add(new THREE.Mesh(lamps.build().solid, glowing));
}

/** 並んだ艦攻。魚雷・爆弾・何もなしの3つの形を時刻で切り替える */
function addPlanes(stage) {
  return Array.from({ length: 8 }, (_, i) => {
    const variants = {};
    for (const type of ['kateT', 'kateN', 'kateB']) {
      const mesh = new THREE.Mesh(aircraftMeshes[type].geometry, shipMaterial);
      mesh.position.set(-49 + i * 14, 2.05, i % 2 ? 1.1 : -1.1);
      mesh.castShadow = true;
      stage.add(mesh);
      variants[type] = mesh;
    }
    const torpedoOff = 108 + i * 0.35;
    const bombOn = 111.4 + i * 0.25;
    const bombOff = 116.4 + i * 0.45;
    const loadAt = (time) => {
      if (time < torpedoOff) return 'kateT';
      if (time < bombOn) return 'kateN';

      if (time < bombOff || i >= 4) return 'kateB'; // 後ろの4機は爆弾のまま
      return time < bombOff + 1 ? 'kateN' : 'kateT';
    };
    const update = (time) => {
      for (const type in variants) variants[type].visible = type === loadAt(time);
    };
    return { update };
  });
}

/** 整備員。stoop は前かがみの度合い */
function addMan(builder, x, z, angle, color, stoop) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rotation = -angle;
  builder.box(x - sin * 0.12, 0, z + cos * 0.12, 0.2, 0.84, 0.17, '#4d4a40', { rotation });
  builder.box(x + sin * 0.12, 0, z - cos * 0.12, 0.2, 0.84, 0.17, '#4d4a40', { rotation });
  builder.box(x + cos * stoop * 0.18, 0.84, z + sin * stoop * 0.18, 0.27, 0.62, 0.46, color, { rotation });
  const reach = 0.3 + stoop * 0.3;
  builder.box(x + cos * reach, 1.2, z + sin * reach, 0.55, 0.13, 0.5, color, { rotation });
  builder.cylinder(x + cos * stoop * 0.34, 1.48, z + sin * stoop * 0.34, 0.115, 0.25, '#c79f7c', {
    sides: 8,
    topColor: '#3a352c',
  });
}

/** 魚雷か爆弾を台車に載せて押す6人 */
function addCart(stage, load, color) {
  const cart = new ModelBuilder();
  cart.box(0, 0.18, 0, 2.6, 0.22, 0.9, '#6d5a3a');
  cart.mirror((side) => {
    for (const x of [-1, 1]) cart.cylinder(x, 0, side * 0.5, 0.2, 0.2, '#222222', { sides: 8 });
  });
  if (load === 'torpedo') {
    cart.tube([-2.7, 0.72, 0], [2.2, 0.72, 0], 0.24, '#8a9494', 10);
    cart.tube([2.2, 0.72, 0], [2.8, 0.72, 0], 0.24, TORPEDO_HEAD, 10, 0.08);
  } else {
    cart.tube([-1.3, 0.78, 0], [0.9, 0.78, 0], 0.37, BOMB, 10);
    cart.tube([0.9, 0.78, 0], [1.4, 0.78, 0], 0.37, BOMB, 10, 0.05);
  }
  for (const [x, z, angle] of [
    [-3.3, 0.5, 0],
    [-3.3, -0.5, 0],
    [-1.2, 1.1, 0],
    [1.4, 1.1, 0],
    [0.6, -1.1, 0],
    [3.5, 0, 3.14],
  ])
    addMan(cart, x, z, angle, color, 1);
  return addMesh(stage, cart, { castShadow: true });
}

/** 台車の往復：魚雷を下ろし、爆弾を運び、また魚雷を運ぶ */
function addLoadingCrews(stage) {
  const crews = [];
  const addCrew = (load, route, t0, t1, i) => {
    const cart = addCart(stage, load, uniformColor(i));
    crews.push({ update: (time) => moveCart(cart, route, t0, t1, time) });
  };
  for (let i = 0; i < 6; i++) {
    const x = -42 + i * 14;
    const side = i % 2 ? 1 : -1;
    addCrew(
      'torpedo',
      [
        [x + 7, side * -1.4],
        [x + 8, side * 6],
        [x + 20, side * 7],
      ],
      106 + i * 0.3,
      111.6 + i * 0.3,
      i,
    );
    addCrew(
      'bomb',
      [
        [x - 6, side * 7],
        [x + 4, side * 6.4],
        [x + 7, side * -1.6],
      ],
      107.6 + i * 0.3,
      112.4 + i * 0.2,
      i + 1,
    );
    addCrew(
      'torpedo',
      [
        [x + 20, side * 7.2],
        [x + 9, side * 6.2],
        [x + 7, side * -1.4],
      ],
      115.4 + i * 0.2,
      120 + i * 0.2,
      i + 2,
    );
  }
  return crews;
}

/** [x, z] の並び route を t0〜t1 でたどる */
function moveCart(cart, route, t0, t1, time) {
  cart.visible = time > t0 - 1.5 && time < t1 + 1.2;
  const progress = clamp((time - t0) / (t1 - t0)) * (route.length - 1);
  const leg = Math.min(route.length - 2, Math.floor(progress));
  const [x0, z0] = route[leg];
  const [x1, z1] = route[leg + 1];
  cart.position.set(mix(x0, x1, progress - leg), 0, mix(z0, z1, progress - leg));
  cart.rotation.y = Math.atan2(-(z1 - z0), x1 - x0);
}

/** 両舷で働く整備員 */
function addCrowd(stage) {
  const crowd = new ModelBuilder();
  const random = createRandom(7);
  for (let i = 0; i < 64; i++) {
    const x = -58 + random() * 116;
    const side = random() > 0.5 ? 1 : -1;
    const z = side * (5 + random() * 5.4);
    const angle = random() * 6.28;
    addMan(crowd, x, z, angle, uniformColor(i), random() * 0.9);
  }
  addMesh(stage, crowd, { castShadow: true });
}
