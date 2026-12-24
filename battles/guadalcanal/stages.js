/* 第三次ソロモン海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=沿岸, chart=立体の海図）
 * mood: 天候と時刻（world/moods.js） / fog: 霞の濃さ / terrain: 沿岸の地形
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ
 */
export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  airRaid: { surface: 'coast', mood: 'day', fog: 0.00003, terrain: 'lunga', center: 'SFA', radius: 3200 },
  muster: { surface: 'coast', mood: 'dusk', fog: 0.00005, terrain: 'sound', center: 'SFM', radius: 2600 },
  voyage: { surface: 'ocean', mood: 'dusk', fog: 0.00006, center: 'HIA', radius: 2400 },

  // 第一夜
  squall: { surface: 'ocean', mood: 'moonlight', fog: 0.00016, center: 'HIB', radius: 2400 },
  column: { surface: 'coast', mood: 'moonlight', fog: 0.00006, terrain: 'sound', center: 'HEV', radius: 2600 },
  crossing: { surface: 'coast', mood: 'moonlight', fog: 0.00006, terrain: 'sound', center: 'CUS', radius: 1500 },
  searchlight: { surface: 'coast', mood: 'moonlight', fog: 0.00007, terrain: 'sound', center: 'ATL', radius: 1900 },
  melee: { surface: 'coast', mood: 'moonlight', fog: 0.00007, terrain: 'sound', center: 'HIC', radius: 1900 },
  barton: { surface: 'coast', mood: 'moonlight', fog: 0.00007, terrain: 'sound', center: 'BAR', radius: 1500 },
  yudachi: { surface: 'coast', mood: 'moonlight', fog: 0.00007, terrain: 'sound', center: 'YUB', radius: 1700 },
  aftermath: { surface: 'coast', mood: 'moonlight', fog: 0.00006, terrain: 'sound', center: 'HID', radius: 2800 },

  // 13日から14日
  hieiDay: {
    surface: 'coast',
    mood: (time) => (time < 250.1 ? 'morning' : time < 255.1 ? 'dusk' : 'night'),
    fog: 0.00004,
    terrain: 'sound',
    center: 'HIE',
    radius: 1900,
  },
  juneau: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'JUN', radius: 1900 },
  bombardment: { surface: 'coast', mood: 'moonlight', fog: 0.00005, terrain: 'lunga', center: 'SUZ', radius: 3600 },
  airfield: {
    surface: 'coast',
    mood: (time) => (time < 300 ? 'morning' : 'dawn'),
    fog: 0.00004,
    terrain: 'lunga',
  },
  kinugasa: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'KNG', radius: 1500 },
  convoy: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'TR4', radius: 3200 },

  // 第二夜
  kondo: { surface: 'ocean', mood: 'dusk', fog: 0.00006, center: 'KIA', radius: 2200 },
  lee: { surface: 'ocean', mood: 'dusk', fog: 0.00006, center: 'WAA', radius: 2400 },
  savo: { surface: 'coast', mood: 'moonlight', fog: 0.00006, terrain: 'sound', center: 'PRE', radius: 3000 },
  southDakota: { surface: 'coast', mood: 'moonlight', fog: 0.00006, terrain: 'sound', center: 'SDB', radius: 2200 },
  duel: { surface: 'coast', mood: 'moonlight', fog: 0.00006, terrain: 'sound', center: 'KIC', radius: 2200 },
  escape: { surface: 'ocean', mood: 'moonlight', fog: 0.00006, center: 'WAD', radius: 2400 },
  capsizing: { surface: 'ocean', mood: 'moonlight', fog: 0.00006, center: 'KID', radius: 1200 },

  beached: {
    surface: 'coast',
    mood: (time) => (time < 451.3 ? 'moonlight' : 'morning'),
    fog: 0.00004,
    terrain: 'lunga',
    center: 'TA1',
    radius: 2200,
  },
  ironBottom: { surface: 'coast', mood: 'day', fog: 0.000014, terrain: 'sound' },
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
