/* 右上の位置図。湾の略図に、艦、機体、カメラの視野を重ねる */
import { MODE, element, state } from '../../shared/player/state.js';
import { camera } from '../../shared/player/renderer.js';
import { flights, planePose } from '../../shared/show/aircraft.js';
import { ships } from '../../shared/show/ships.js';
import { stages } from '../../shared/show/stage.js';

/** 描く範囲（m） */
const AREA = { west: -2800, north: 2400, size: 5400 };
/** 同じ範囲の、画像 farS での位置と大きさ（画素） */
const IMAGE_CROP = [232, 212, 540, 540];
const LAND = [202, 196, 172, 235];
const WATER = [38, 84, 92, 215];
const SUNK = '#c8321f';

/** 海岸までの距離の画像を、陸と水に塗り分ける */
function drawBackground(shoreImage, size) {
  const background = document.createElement('canvas');
  background.width = background.height = size;
  const context = background.getContext('2d');
  context.drawImage(shoreImage, ...IMAGE_CROP, 0, 0, size, size);
  const image = context.getImageData(0, 0, size, size);
  for (let i = 0; i < image.data.length; i += 4) image.data.set(image.data[i] > 127 ? LAND : WATER, i);
  context.putImageData(image, 0, 0);
  return background;
}

function shipColor({ id, name, condition, poses }) {
  const isLost = condition === 'lost' && poses && state.time > poses[0][0] + 3;
  if (isLost || id === 'midget2') return SUNK;
  return id && name ? '#17323c' : '#4b6a72';
}

export function createMap({ images }) {
  const canvas = element('map');
  const context = canvas.getContext('2d');
  const size = canvas.width;
  const unit = size / 240;
  const background = drawBackground(images.farS, size);
  const toCanvas = ({ x, z }) => [((x - AREA.west) / AREA.size) * size, ((AREA.north + z) / AREA.size) * size];

  const drawDot = (center, radius) => {
    context.beginPath();
    context.arc(...center, radius * unit, 0, 7);
    context.fill();
  };

  function drawView(eye) {
    const target = toCanvas(state.lookAt);
    const angle = Math.atan2(target[1] - eye[1], target[0] - eye[0]);
    context.fillStyle = 'rgba(255,250,235,.26)';
    context.beginPath();
    context.moveTo(...eye);
    context.arc(...eye, size * 0.5, angle - 0.36, angle + 0.36);
    context.fill();
  }

  function drawShip(ship) {
    const halfLength = ((ship.length * 0.024 * size) / 240) * 1.3;
    context.save();
    context.translate(...toCanvas(ship.node.position));
    context.rotate(-ship.yaw);
    context.fillStyle = shipColor(ship);
    context.fillRect(-halfLength, -unit * 1.25, halfLength * 2, unit * 2.5);
    context.restore();
  }

  return function updateMap() {
    const isShown = state.stageName === 'harbor' && state.mode !== MODE.guide && state.started;
    element('mapw').hidden = !isShown;
    if (!isShown) return;
    const eye = toCanvas(camera.position);
    context.drawImage(background, 0, 0);
    drawView(eye);
    for (const ship of ships) if (ship.stage === stages.harbor) drawShip(ship);
    context.fillStyle = '#e23a24';
    for (const flight of flights) {
      if (flight.stage !== stages.harbor || state.time < flight.t0 || state.time > flight.t1) continue;
      drawDot(toCanvas(planePose(flight, state.time).position), flight.formation.length > 1 ? 2.6 : 1.8);
    }
    context.fillStyle = '#fff8e6';
    drawDot(eye, 3);
  };
}
