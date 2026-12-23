/* 地形と海図の画像（パスはルートの index.html から） */
import { tileImages } from '../../shared/world/images.js';

export const images = tileImages('battles/coral-sea/assets', {
  chart: 'map',
  tulagi: 'tc', // 泊地のまわり
  florida: 'tf', // フロリダ島を含む広い範囲
});
