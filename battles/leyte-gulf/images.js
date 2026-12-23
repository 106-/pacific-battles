/* 地形と海図の画像（パスはルートの index.html から） */
import { tileImages } from '../../shared/world/images.js';

export const images = tileImages('battles/leyte-gulf/assets', {
  chart: 'map',
  beach: 'lb', // レイテ島の上陸海岸
  surigao: 'sg', // スリガオ海峡
  sibuyan: 'sb', // シブヤン海
});
