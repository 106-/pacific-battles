/* 地形と海図の画像（パスはルートの index.html から） */
import { tileImages } from '../../shared/world/images.js';

export const images = tileImages('battles/midway/assets', {
  chart: 'map', // 北太平洋
  midwayChart: 'op', // ミッドウェー周辺
  island: 'mi', // ミッドウェー環礁
});
