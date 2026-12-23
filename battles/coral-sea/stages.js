/* 珊瑚海海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=沿岸, chart=立体の海図）
 * mood: 天候と時刻（world/moods.js） / fog: 霞の濃さ / terrain: 沿岸の地形
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ
 */
export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  tulagi: { surface: 'coast', mood: 'day', fog: 0.00004, terrain: 'tulagi', center: 'KIK', radius: 2600 },
  neosho: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'NEO', radius: 1500 },
  shoho: { surface: 'ocean', mood: 'day', fog: 0.00007, center: 'SHO', radius: 2300 },
  cruisers: { surface: 'ocean', mood: 'day', fog: 0.00007, center: 'AUS', radius: 2000 },
  dusk: {
    surface: 'ocean',
    mood: (time) => (time >= 158.8 ? 'night' : 'dusk'),
    fog: 0.00009,
    center: 'LX1',
    radius: 2600,
  },
  shokaku: { surface: 'ocean', mood: 'overcast', fog: 0.00019, center: 'SK', radius: 2600 },
  lexington: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'LX', radius: 2500 },
  explosions: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'LX2', radius: 1800 },
  sinking: {
    surface: 'ocean',
    mood: (time) => (time >= 272.4 ? 'night' : 'dusk'),
    fog: 0.0001,
    center: 'LX3',
    radius: 1500,
  },
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
