/* 坊ノ岬沖海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=沿岸, chart=立体の海図）
 * mood: 天候と時刻（shared/world/moods.js） / fog: 霞の濃さ / terrain: 沿岸の地形
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ / indoor: 海面と空を出さない（海の底）
 */
export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },

  // 4月6日
  anchorage: { surface: 'coast', mood: 'day', fog: 0.00003, terrain: 'tokuyama', center: 'YMA', radius: 1800 },
  sortie: { surface: 'coast', mood: 'lateAfternoon', fog: 0.000034, terrain: 'tokuyama', center: 'YMB', radius: 2400 },
  channel: { surface: 'ocean', mood: 'moonlight', fog: 0.00008, center: 'YMC', radius: 2200 },
  submarines: { surface: 'ocean', mood: 'moonlight', fog: 0.00008, center: 'THR', radius: 2600 },

  // 4月7日
  ring: { surface: 'ocean', mood: 'overcast', fog: 0.00009, center: 'YMD', radius: 1700 },
  straggler: { surface: 'ocean', mood: 'overcast', fog: 0.0001, center: 'ASE', radius: 2200 },
  launch: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'BNK', radius: 2400 },
  battleships: { surface: 'ocean', mood: 'morning', fog: 0.00007, center: 'TEN', radius: 2200 },
  strikeForce: { surface: 'ocean', mood: 'haze', fog: 0.00007 },
  firstWave: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'YMF', radius: 2200 },
  yahagi: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'YHG', radius: 1700 },
  hamakaze: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'HMG', radius: 1700 },
  asashimo: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'ASG', radius: 1700 },
  suzutsuki: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'YMH', radius: 1500 },
  listing: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'YMI', radius: 1800 },
  yahagiSinking: { surface: 'ocean', mood: 'overcast', fog: 0.00013, center: 'YHJ', radius: 1700 },
  lastTurn: { surface: 'ocean', mood: 'overcast', fog: 0.00012, center: 'YMK', radius: 1700 },
  capsizing: { surface: 'ocean', mood: 'overcast', fog: 0.00009, center: 'YML', radius: 2200 },
  survivors: { surface: 'ocean', mood: 'overcast', fog: 0.00012, center: 'YKM', radius: 1700 },
  scuttling: {
    surface: 'ocean',
    mood: (time) => (time < 360.4 ? 'lateAfternoon' : 'moonlight'),
    fog: 0.00009,
    center: 'KSN',
    radius: 1900,
  },

  // 4月8日とその後
  astern: { surface: 'ocean', mood: 'dawn', fog: 0.00007, center: 'SZP', radius: 1500 },
  sasebo: { surface: 'coast', mood: 'day', fog: 0.00003, terrain: 'sasebo', center: 'SZQ', radius: 2400 },
  remnants: { surface: 'coast', mood: 'dusk', fog: 0.00004, terrain: 'sasebo', center: 'YKR', radius: 1800 },
  seabed: { surface: 'ocean', mood: 'deepSea', fog: 0.0042, indoor: true },
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
