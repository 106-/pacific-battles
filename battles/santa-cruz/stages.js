/* 南太平洋海戦の舞台 */

/**
 * surface: 海面の種類（ocean=外洋, chart=立体の海図）
 * mood: 天候と時刻（world/moods.js） / fog: 霞の濃さ
 * center, radius: 位置図の下段に出す戦場の略図の中心（艦のid）と範囲（m）
 * drift: 海面の模様を流す速さ
 */
const ocean = (mood, center, radius, fog = 0.00006) => ({ surface: 'ocean', mood, fog, center, radius });

export const stages = {
  chart: { surface: 'chart', mood: 'day', fog: 0.0000042 },
  lone: ocean('day', 'HO0', 2400),
  nagumo: ocean('day', 'SK0', 2800),
  junyoCruise: ocean('day', 'JY0', 2400),
  vanguard: ocean('morning', 'HE0', 3400),
  rendezvous: ocean('lateAfternoon', 'HO1', 3000),
  nightBomb: ocean('moonlight', 'ZK1', 2200, 0.00007),
  search: { surface: 'ocean', mood: 'dawn', fog: 0.00005 },
  launch: ocean('morning', 'SK2', 2400),
  secondLaunch: ocean('morning', 'SK3', 2400),
  zuiho: ocean('morning', 'ZHB', 2000),
  usLaunch: ocean('morning', 'HO2', 2400),
  crossing: { surface: 'ocean', mood: 'morning', fog: 0.00005 },
  hornet: ocean('morning', 'HO3', 2400),
  shokaku: ocean('day', 'SK4', 2200),
  chikuma: ocean('day', 'CK', 2200),
  porter: ocean('day', 'POR', 1800),
  enterprise: ocean('day', 'EN2', 2200),
  smith: ocean('day', 'SMI', 1600),
  junyo: ocean('morning', 'JY1', 2400),
  lowCloud: ocean('overcast', 'EN3', 2400, 0.00009),
  tow: ocean('lateAfternoon', 'HO4', 1800),
  scuttle: ocean((time) => (time < 434.5 ? 'dusk' : 'night'), 'HO5', 1800),
  finalNight: ocean('moonlight', 'HO6', 2200, 0.00007),
  returning: ocean((time) => (time < 495 ? 'lateAfternoon' : 'overcast'), 'ZK5', 2400),
  studio: { surface: 'ocean', mood: 'day', fog: 0.00007, drift: 9 },
};
