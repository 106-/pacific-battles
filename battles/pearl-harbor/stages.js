/* 真珠湾攻撃の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=湾内, chart=島の全景）
 * fog: 霞の濃さ / drift: 海面の模様を流す速さ
 */
export const stages = {
  openSea: { surface: 'ocean', fog: 0.000062, drift: 13 },
  ward: { surface: 'ocean', fog: 0.00009, drift: 13 },
  island: { surface: 'chart', fog: 0.0000052, drift: 13 },
  harbor: { surface: 'coast', fog: 0.000052, drift: 13 },
  studio: { surface: 'ocean', fog: 0.00008, drift: 13 },
};
