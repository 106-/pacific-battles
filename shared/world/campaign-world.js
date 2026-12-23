/* 珊瑚海・ミッドウェー・レイテ沖に共通の世界。外洋、沿岸の地形、立体の海図からなる */
import { colorTexture, dataTexture, readGrid, sampleGrid, smoothGrid } from './images.js';
import { applyMood, prepareMoods } from './moods.js';
import { createCampaignSky, createEnvironmentBaker } from './sky.js';
import { createLandMaterial, createTerrainMesh, squareArea } from './terrain.js';
import { SURFACE, uniforms } from './uniforms.js';

const CHART_AREA = squareArea(120000);

/** 名前＋C（色）・S（海岸までの距離）・H（高さ）の3枚組を、使える形にする */
export function prepareTiles(images, names, renderer) {
  const tiles = {};
  for (const name of names)
    tiles[name] = {
      image: images[name + 'C'],
      color: colorTexture(images[name + 'C'], renderer),
      shore: dataTexture(images[name + 'S'], renderer),
      shoreGrid: readGrid(images[name + 'S']),
      heightGrid: smoothGrid(readGrid(images[name + 'H'])),
    };
  return tiles;
}

/** 立体の海図。peak=画像の最大値の高さ, beach=海岸近くの高さの上限 */
export function createChart(tile, { peak, beach = 60, segments = 440 }) {
  const material = createLandMaterial({ ...tile, shoreScale: 8, area: CHART_AREA, isChart: true });
  const chart = new THREE.Group();
  chart.add(
    createTerrainMesh(CHART_AREA, segments, material, (x, y) => {
      const shore = (sampleGrid(tile.shoreGrid, CHART_AREA, x, y) - 127.5) * 8;
      if (shore <= 0) return Math.max(-60, shore * 0.1);
      const hill = peak ? (sampleGrid(tile.heightGrid, CHART_AREA, x, y) / 255) * peak : 0;
      return Math.min(beach, shore * 0.3) + hill;
    }),
  );
  return chart;
}

/**
 * 沿岸の地形。scales は {名前: {size, shoreScale, peak}}。
 * 舞台に合わせて select(名前) で切り替え、shoreDistance と groundHeight は名前を省くと選択中の地形を見る
 */
export function createCoasts(tiles, scales, meshOptions = {}) {
  const groups = {};
  let current = Object.keys(scales)[0];

  /** 海岸線までの距離。陸が正。地形の外は -900 */
  const shoreDistance = (x, y, name = current) => {
    const { size, shoreScale } = scales[name];
    if (Math.max(Math.abs(x), Math.abs(y)) >= size / 2 - 60) return -900;
    return (sampleGrid(tiles[name].shoreGrid, squareArea(size), x, y) - 127.5) * shoreScale;
  };
  const groundHeight = (x, y, name = current) => {
    const shore = shoreDistance(x, y, name);
    if (shore <= 0) return Math.max(-9, shore * 0.1);
    const { size, peak } = scales[name];
    return Math.min(3, shore * 0.1) + (sampleGrid(tiles[name].heightGrid, squareArea(size), x, y) / 255) * peak;
  };

  for (const name in scales) {
    const { size, shoreScale } = scales[name];
    const { segments = 300, castShadow = false } = meshOptions[name] || {};
    const area = squareArea(size);
    const mesh = createTerrainMesh(area, segments, createLandMaterial({ ...tiles[name], shoreScale, area }), (x, y) =>
      groundHeight(x, y, name),
    );
    mesh.castShadow = castShadow;
    groups[name] = new THREE.Group();
    groups[name].add(mesh);
  }

  const select = (name) => {
    for (const key in groups) groups[key].visible = key === name;
    if (!name) return;
    current = name;
    uniforms.coastShore.value = tiles[name].shore;
    uniforms.coastColor.value = tiles[name].color;
    uniforms.coastScale.value.set(scales[name].size, scales[name].shoreScale);
  };
  return { groups, shoreDistance, groundHeight, select };
}

/**
 * 空と天候を用意し、舞台の切り替えに応じて更新する。
 * chartTiles: 海図の舞台と同じ名前の地形画像 / coasts: createCoasts の戻り値
 */
export function createCampaignSetting({ renderer, sea, chartTiles, coasts, moods, moodOverrides }) {
  const sky = createCampaignSky();
  prepareMoods(moods, moodOverrides, createEnvironmentBaker(sky, renderer));
  return {
    sea,
    sky,
    terrain: coasts ? Object.values(coasts.groups) : [],
    enterStage(stage, time, lights, stageName) {
      uniforms.surface.value = SURFACE[stage.surface];
      sea.visible = sky.visible = !stage.indoor;
      if (stage.surface === 'chart') uniforms.chartColor.value = chartTiles[stageName].color;
      coasts?.select(stage.terrain);
      applyMood(typeof stage.mood === 'function' ? stage.mood(time) : stage.mood, lights);
    },
  };
}
