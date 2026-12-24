/* 右上の位置図（真珠湾のほかの作品で共用）。上は海域の海図、下は戦場の略図。どちらにもカメラの視野を重ねる */
import { flights, planePose } from '../show/aircraft.js';
import { fleetPosition, updateFleet } from '../show/fleets.js';
import { interpolatePoses, shipById, ships } from '../show/ships.js';
import { uniforms } from '../world/uniforms.js';
import { drawEye, drawViewCone } from './camera-view.js';
import { camera } from './renderer.js';
import { element, MODE, reduceMotion, state } from './state.js';

const JAPANESE_SHIPS = /^(jp|agano|akizuki|aoba|myoko|mikuma|atago|yamato|nagato)/;
const JAPANESE_AIRCRAFT = /kate|val|zero|betty|judy|jill/;
const RED = '#f0563e';
const BLUE = '#9ad8f7';
const CHART_SIZE = 120000;

/** 視野の扇形の長さ。カメラが図の外にいても、扇形が図の中ほどに届く */
const coneLength = ({ width, height }, [x, y]) =>
  Math.max(width / 2, Math.hypot(x - width / 2, y - height / 2) + width / 4);

const isJapanese = ({ side, model }) => side === 'jp' || (!side && JAPANESE_SHIPS.test(model));

/**
 * charts: {名前: {image, west, north, width, height}} 海図のうち切り出す範囲
 * chartFor(舞台名): 使う海図の名前
 * shade: 海図を暗くする濃さ
 * smallFleets: 小さい点で描く部隊の艦種
 * locations: {舞台名: () => 位置} いま映している場所
 * fromLonLat(経度, 緯度, 高さ, 海図名), shoreDistance(東, 北)
 */
export function createCampaignMap(options) {
  const { charts, chartFor, shade, fleets, smallFleets, locations, fromLonLat, shoreDistance } = options;
  const chartCanvas = element('map');
  const chart = chartCanvas.getContext('2d');
  const tacticalCanvas = element('tac');
  const tactical = tacticalCanvas.getContext('2d');
  const backgrounds = {};
  for (const name in charts) backgrounds[name] = drawBackground(charts[name], chartCanvas, shade);

  function drawChart() {
    const name = chartFor(state.shotStage);
    const { west, north, width, height } = charts[name];
    const toCanvas = (p) => [((p.x - west) / width) * chartCanvas.width, ((p.z + north) / height) * chartCanvas.height];
    const hour = uniforms.hour.value;
    // 海図の場面ではカメラの実際の位置から、戦場の場面ではその場所から向きだけを示す
    const isOnChart = state.stage.surface === 'chart';
    const eye = isOnChart && toCanvas(camera.position);
    // 海図を映していないあいだも、部隊をいまの時刻の場所まで進めておく
    if (!isOnChart) for (const ship of ships) if (ship.fleet) updateFleet(ship);
    const place = !isOnChart && locations[state.shotStage] && toCanvas(locations[state.shotStage]());
    chart.drawImage(backgrounds[name], 0, 0);
    if (eye) drawViewCone(chart, eye, coneLength(chartCanvas, eye));
    if (place) drawViewCone(chart, place, 80);
    chart.lineWidth = 3.4;
    chart.lineJoin = 'round';
    for (const fleet of fleets) {
      if ((fleet.chart || name) !== name || hour < (fleet.from ?? -1)) continue;
      const at = (h) => toCanvas(fromLonLat(...fleetPosition(fleet, h), 0, name));
      const latest = Math.min(hour, fleet.end ?? 999);
      chart.strokeStyle = fleet.side === 'jp' ? 'rgba(240,86,62,.95)' : 'rgba(140,208,245,.95)';
      chart.beginPath();
      for (let h = Math.max(fleet.route[0][0], latest - 60); h <= latest; h += 2) chart.lineTo(...at(h));
      chart.stroke();
      const [x, y] = at(latest);
      chart.fillStyle = fleet.side === 'jp' ? RED : BLUE;
      chart.beginPath();
      if (fleet.end && hour > fleet.end) {
        chart.moveTo(x - 9, y - 9);
        chart.lineTo(x + 9, y + 9);
        chart.moveTo(x + 9, y - 9);
        chart.lineTo(x - 9, y + 9);
        chart.stroke();
      } else {
        chart.arc(x, y, smallFleets.test(fleet.model) ? 6 : 9, 0, 7);
        chart.fill();
      }
    }
    if (eye) drawEye(chart, eye, 6);
    if (place) {
      const pulse = Math.sin(performance.now() * 0.004) * (reduceMotion ? 0 : 4);
      chart.strokeStyle = '#fff6df';
      chart.lineWidth = 4;
      chart.beginPath();
      chart.arc(...place, 20 + pulse, 0, 7);
      chart.stroke();
    }
  }

  function drawTactical() {
    const { stage, stageGroup, time } = state;
    tacticalCanvas.hidden = !stage.center || innerWidth <= 760;
    if (tacticalCanvas.hidden) return;
    const { width, height } = tacticalCanvas;
    const center = shipById[stage.center].node.position;
    const scale = width / 2 / stage.radius;
    const toCanvas = ({ x, z }) => [width / 2 + (x - center.x) * scale, height / 2 + (z - center.z) * scale];
    const isNight = stage.mood === 'moonlight';

    tactical.fillStyle = isNight ? '#0e2330' : stage.terrain ? '#1d5a63' : '#123a4a';
    tactical.fillRect(0, 0, width, height);
    if (stage.terrain) {
      tactical.fillStyle = isNight ? '#4c5a45' : '#8f9a70';
      for (let y = 0; y < height; y += 8)
        for (let x = 0; x < width; x += 8)
          if (shoreDistance((x - width / 2) / scale + center.x, -((y - height / 2) / scale + center.z)) > 0)
            tactical.fillRect(x, y, 8, 8);
    }
    const eye = toCanvas(camera.position);
    drawViewCone(tactical, eye, coneLength(tacticalCanvas, eye));
    tactical.strokeStyle = 'rgba(246,241,228,.28)';
    tactical.lineWidth = 2;
    for (const radius of [1000, 2000]) {
      tactical.beginPath();
      tactical.arc(width / 2, height / 2, radius * scale, 0, 7);
      tactical.stroke();
    }
    for (const ship of ships) {
      if (ship.stage !== stageGroup || !ship.node.visible) continue;
      if (ship.poses && interpolatePoses(ship.poses, time).sink > 20) continue;
      drawHull(toCanvas(ship.node.position), Math.max(7, (ship.length || 105) * 0.5 * scale * 1.25), ship);
    }
    for (const flight of flights) {
      if (flight.stage !== stageGroup || time < flight.t0 || time > flight.t1) continue;
      tactical.fillStyle = JAPANESE_AIRCRAFT.test(flight.type) ? '#ff8a70' : '#e8f6ff';
      for (let i = 0; i < flight.formation.length; i += 2) {
        const [x, y] = toCanvas(planePose(flight, time, i).position);
        tactical.fillRect(x - 2.5, y - 2.5, 5, 5);
      }
    }
    drawEye(tactical, eye, 6);
  }

  function drawHull(center, halfLength, ship) {
    tactical.save();
    tactical.translate(...center);
    tactical.rotate(-(ship.yaw || 0));
    tactical.fillStyle = isJapanese(ship) ? RED : BLUE;
    tactical.beginPath();
    tactical.moveTo(halfLength * 1.15, 0);
    tactical.lineTo(halfLength * 0.6, 5.5);
    tactical.lineTo(-halfLength, 5.5);
    tactical.lineTo(-halfLength, -5.5);
    tactical.lineTo(halfLength * 0.6, -5.5);
    tactical.fill();
    tactical.restore();
  }

  return function updateMap() {
    const isShown = state.mode !== MODE.guide && state.started;
    element('mapw').hidden = !isShown;
    if (!isShown) return;
    drawChart();
    drawTactical();
  };
}

function drawBackground({ image, west, north, width, height }, target, shade) {
  const background = document.createElement('canvas');
  background.width = target.width;
  background.height = target.height;
  const scale = 2048 / CHART_SIZE;
  const context = background.getContext('2d');
  context.drawImage(
    image,
    (west + CHART_SIZE / 2) * scale,
    (CHART_SIZE / 2 - north) * scale,
    width * scale,
    height * scale,
    0,
    0,
    background.width,
    background.height,
  );
  context.fillStyle = `rgba(8,26,34,${shade})`;
  context.fillRect(0, 0, background.width, background.height);
  return background;
}
