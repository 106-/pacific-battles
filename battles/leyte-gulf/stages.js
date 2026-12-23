/* レイテ沖海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=沿岸, chart=立体の海図）
 * mood: 天候と時刻（world/moods.js） / fog: 霞の濃さ / terrain: 沿岸の地形
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ
 */
export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  landing: { surface: 'coast', mood: 'day', fog: 0.00003, terrain: 'beach', center: 'WV0', radius: 3600 },
  submarines: { surface: 'ocean', mood: 'night', fog: 0.00012, center: 'DAR', radius: 1200 },
  palawan: { surface: 'ocean', mood: 'dawn', fog: 0.00008, center: 'ATA', radius: 2000 },
  princeton: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'PRI', radius: 1800 },
  sibuyan: { surface: 'coast', mood: 'day', fog: 0.000045, terrain: 'sibuyan', center: 'MUS', radius: 2200 },
  musashi: {
    surface: 'coast',
    mood: (time) => (time >= 142.5 ? 'night' : 'dusk'),
    fog: 0.00007,
    terrain: 'sibuyan',
    center: 'MU2',
    radius: 1600,
  },
  torpedoBoats: { surface: 'coast', mood: 'moonlight', fog: 0.00008, terrain: 'surigao', center: 'MOA', radius: 1900 },
  destroyerAttack: {
    surface: 'coast',
    mood: 'moonlight',
    fog: 0.00008,
    terrain: 'surigao',
    center: 'YSB',
    radius: 2800,
  },
  battleLine: { surface: 'coast', mood: 'moonlight', fog: 0.00007, terrain: 'surigao', center: 'MID', radius: 2600 },
  nachiCollision: {
    surface: 'coast',
    mood: 'moonlight',
    fog: 0.00008,
    terrain: 'surigao',
    center: 'MOD',
    radius: 2200,
  },
  samarContact: { surface: 'ocean', mood: 'haze', fog: 0.00013, center: 'GBA', radius: 4200 },
  samarCharge: { surface: 'ocean', mood: 'haze', fog: 0.00013, center: 'JOH', radius: 3000 },
  gambierBay: { surface: 'ocean', mood: 'haze', fog: 0.00011, center: 'GBC', radius: 3000 },
  kamikaze: { surface: 'ocean', mood: 'day', fog: 0.00007, center: 'STL', radius: 2000 },
  enganoStrike: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'ZKA', radius: 2600 },
  zuikaku: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'ZKB', radius: 2200 },
  kuritaTurn: { surface: 'ocean', mood: 'haze', fog: 0.0001, center: 'YMR', radius: 2400 },
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
