/* 地形と海図の画像（パスはルートの index.html から） */
import { tileImages } from '../../shared/world/images.js';

export const images = tileImages('battles/guadalcanal/assets', {
  chart: 'map',
  sound: 'is', // 鉄底海峡（サボ島とガダルカナル島のあいだ）
  lunga: 'lu', // ガダルカナル島の北岸。ルンガ岬からタサファロンガまで
});
