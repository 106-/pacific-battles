/* 複数のシェーダーが共有する値。シェーダー側の短い名前は、各マテリアルの uniforms で対応づける */

const number = (value) => ({ value });
const vector = (...xyz) => ({ value: new THREE.Vector3(...xyz) });
const color = (value) => ({ value: new THREE.Color(value) });

export const uniforms = {
  time: number(0), // 再生時刻（秒）。煙や水柱はこれだけで決まるので、巻き戻しても同じ絵になる
  clock: number(0), // 実時間（秒）。波や揺らぎに使い、停止中も進む
  hour: number(0), // 作中の経過時間（時）。海図の航跡に使う

  sunInView: vector(),
  sunInWorld: vector(),
  fogColor: color('#b9cdd2'),
  fogDensity: number(0.00005),

  // 天候（moods.js が設定する）
  smokeAmbient: vector(),
  smokeSunlight: vector(),
  foamBrightness: vector(1, 1, 1),
  skyMiddle: color('#fff'),
  skyZenith: color('#fff'),
  sunGlow: color('#fff'),
  cloudColor: color('#fff'),
  cloudShape: vector(), // 雲の出始め、濃くなる値、量
  sunDisc: number(1),
  waveHeight: number(1),

  // 海面
  surface: number(0), // SURFACE の値
  drift: number(0), // 外洋の模様を東へ流す距離
  deepWater: vector(),
  chartColor: number(null),
  coastShore: number(null),
  coastColor: number(null),
  coastScale: { value: new THREE.Vector2(36000, 8) }, // 一辺の長さ、海岸までの距離の倍率
};

/** 海面の描き方 */
export const SURFACE = { ocean: 0, coast: 1, chart: 2 };
