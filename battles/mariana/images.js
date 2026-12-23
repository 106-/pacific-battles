/* 地形と海図の画像（パスはルートの index.html から） */
import { tileImages } from '../../shared/world/images.js';

export const images = tileImages('battles/mariana/assets', {
  chart: 'map',
  saipan: 'sp', // サイパン島の南部
});
