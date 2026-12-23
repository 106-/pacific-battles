/* ミッドウェー海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, coast=沿岸, chart=立体の海図）
 * mood: 天候と時刻（world/moods.js） / fog: 霞の濃さ / terrain: 沿岸の地形
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ
 */
export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  midwayChart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  convoy: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'TR0', radius: 2200 },
  launch: { surface: 'ocean', mood: 'dawn', fog: 0.00007, center: 'AK0', radius: 3000 },
  island: { surface: 'coast', mood: 'morning', fog: 0.00004, terrain: 'island' },
  hangar: { surface: 'ocean', mood: 'hangar', fog: 0.0016, indoor: true },
  landBasedAttack: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'AKA', radius: 3200 },
  americanLaunch: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'ENA', radius: 2200 },
  torpedoSquadrons: { surface: 'ocean', mood: 'morning', fog: 0.00006, center: 'KGB', radius: 3600 },
  arashi: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'ARA', radius: 3200 },
  diveBombers: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'AKC', radius: 3600 },
  yorktownBombed: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'YKA', radius: 2400 },
  yorktownTorpedoed: { surface: 'ocean', mood: 'day', fog: 0.00005, center: 'YKB', radius: 2600 },
  hiryu: { surface: 'ocean', mood: 'lateAfternoon', fog: 0.00006, center: 'HIR', radius: 2600 },
  sunset: { surface: 'ocean', mood: 'dusk', fog: 0.00007, center: 'KGD', radius: 2400 },
  akagi: { surface: 'ocean', mood: 'night', fog: 0.0001, center: 'AKG', radius: 1800 },
  hiryuAdrift: { surface: 'ocean', mood: 'dawn', fog: 0.00008, center: 'HID', radius: 1800 },
  collision: { surface: 'ocean', mood: 'moonlight', fog: 0.00009, center: 'MIN', radius: 1800 },
  mikuma: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'MID', radius: 2200 },
  hammann: { surface: 'ocean', mood: 'day', fog: 0.00006, center: 'YK6', radius: 1800 },
  yorktownSinking: { surface: 'ocean', mood: 'dawn', fog: 0.00009, center: 'YK7', radius: 1800 },
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
