/* 地形と海図の画像（パスはルートの index.html から） */
import { tileImages } from '../../shared/world/images.js';

export const images = tileImages('battles/bonomisaki/assets', {
  chart: 'map',
  tokuyama: 'tk', // 徳山湾と、沖の島々
  sasebo: 'sb', // 佐世保湾と、その入り口
});
