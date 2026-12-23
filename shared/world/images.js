/* 地形画像の読み込みと、画素の読み取り */
import { clamp, mix } from '../math.js';

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(Error('画像を読み込めません: ' + src));
    image.src = src;
  });

/** {名前: パス} をまとめて読み込む。1枚終わるごとに onProgress を呼ぶ */
export async function loadImages(paths, onProgress) {
  const images = {};
  await Promise.all(
    Object.entries(paths).map(async ([name, src]) => {
      images[name] = await loadImage(src);
      onProgress();
    }),
  );
  return images;
}

/** 地形の3枚組（色・海岸までの距離・高さ）のパス。names は {名前: ファイル名の頭} */
export function tileImages(folder, names) {
  const paths = {};
  for (const [name, file] of Object.entries(names)) {
    paths[name + 'C'] = `${folder}/${file}C.jpg`;
    paths[name + 'S'] = `${folder}/${file}S.png`;
    paths[name + 'H'] = `${folder}/${file}H.png`;
  }
  return paths;
}

export const colorTexture = (image, renderer) => createTexture(image, renderer, true);
/** 海岸までの距離など、数値として使う画像 */
export const dataTexture = (image, renderer) => createTexture(image, renderer, false);

function createTexture(image, renderer, isColor) {
  const texture = new THREE.Texture(image);
  texture.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (!isColor) {
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  }
  texture.needsUpdate = true;
  return texture;
}

/** 赤成分だけの正方形の格子 {values, size} にする */
export function readGrid(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const values = new Float32Array(canvas.width * canvas.height);
  for (let i = 0; i < values.length; i++) values[i] = pixels[i * 4];
  return { values, size: canvas.width };
}

/** 3×3でならす。8ビット画像の段差が地形に出るのを防ぐ */
export function smoothGrid({ values, size }) {
  const smoothed = values.slice();
  for (let y = 1; y < size - 1; y++)
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      const beside = values[i - 1] * 2 + values[i + 1] * 2 + values[i - size] * 2 + values[i + size] * 2;
      const diagonal = values[i - size - 1] + values[i - size + 1] + values[i + size - 1] + values[i + size + 1];
      smoothed[i] = (values[i] * 4 + beside + diagonal) / 16;
    }
  return { values: smoothed, size };
}

/** 格子を補間して読む。area は格子が覆う範囲 */
export function sampleGrid({ values, size }, area, x, y) {
  const u = clamp(((x - area.west) / area.size) * size - 0.5, 0, size - 1.001);
  const v = clamp(((area.north - y) / area.size) * size - 0.5, 0, size - 1.001);
  const column = u | 0;
  const row = v | 0;
  const i = row * size + column;
  return mix(
    mix(values[i], values[i + 1], u - column),
    mix(values[i + size], values[i + size + 1], u - column),
    v - row,
  );
}
