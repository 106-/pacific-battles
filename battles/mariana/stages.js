/* マリアナ沖海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=沿岸, chart=立体の海図）
 * mood: 天候と時刻（world/moods.js） / fog: 霞の濃さ / terrain: 沿岸の地形
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ
 */
export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  saipan: {
    surface: 'coast',
    mood: (time) => (time > 400 ? 'morning' : 'day'),
    fog: 0.00003,
    terrain: 'saipan',
    center: 'TEN',
    radius: 3600,
  },
  ozawa: {
    surface: 'ocean',
    mood: (time) => (time < 100 ? 'lateAfternoon' : 'dawn'),
    fog: 0.00006,
    center: 'TH0',
    radius: 3200,
  },
  taskForce: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'ESA', radius: 3400 },
  vanguard: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'CHT', radius: 2600 },
  launch: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'TH1', radius: 2400 },
  airBattle: { surface: 'ocean', mood: 'day', fog: 0.00005 },
  battleLine: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'SDK', radius: 2400 },
  carriers: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'BNK', radius: 2400 },
  shokaku: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'SKK', radius: 1800 },
  taiho: {
    surface: 'ocean',
    mood: (time) => (time < 291 ? 'day' : 'lateAfternoon'),
    fog: 0.00006,
    center: 'TH2',
    radius: 2000,
  },
  zuikaku: {
    surface: 'ocean',
    mood: (time) => (time < 400 ? 'lateAfternoon' : 'overcast'),
    fog: 0.00007,
    center: 'ZKK',
    radius: 2200,
  },
  pursuit: { surface: 'ocean', mood: 'lateAfternoon', fog: 0.00005, center: 'HOR', radius: 2800 },
  hiyo: {
    surface: 'ocean',
    mood: (time) => (time < 365.3 ? 'dusk' : 'night'),
    fog: 0.00006,
    center: 'HYO',
    radius: 2600,
  },
  night: { surface: 'ocean', mood: 'moonlight', fog: 0.00007, center: 'LEX', radius: 2400 },
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
