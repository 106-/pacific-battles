/* 再生時刻と作中の時刻の対応 */
import { clamp, mix } from '../math.js';

/**
 * clock: [再生時刻, 作中の経過時間（分）] の並び。間は一定の速さで進む
 * 最初の行より前は firstMinutes を返す
 */
export const createClock =
  (clock, firstMinutes = 0) =>
  (time) => {
    const next = clock.findIndex(([t]) => time < t);
    if (next === 0) return firstMinutes;
    if (next < 0) return clock.at(-1)[1];
    const [t0, minutes0] = clock[next - 1];
    const [t1, minutes1] = clock[next];
    return mix(minutes0, minutes1, clamp((time - t0) / (t1 - t0)));
  };

/**
 * 画面の時計。{date: 小さく出す行, clock: 大きく出す行} を返す関数を作る
 * firstDay: {year, month, day}。minutesAt の 0 分にあたる日 / isDateOnly(時刻): 時分を出さない場面か
 */
export const createClockText = ({ firstDay, minutesAt, isDateOnly }) => {
  const { year, month, day } = firstDay;
  return (time) => {
    const minutes = Math.floor(minutesAt(time) + 1e-6);
    const now = new Date(Date.UTC(year, month - 1, day, 0, minutes));
    const monthAndDay = `${now.getUTCMonth() + 1}月${now.getUTCDate()}日`;
    if (isDateOnly(time)) return { date: `${year}年`, clock: monthAndDay };
    const hour = now.getUTCHours();
    const minute = String(now.getUTCMinutes()).padStart(2, '0');
    return {
      date: `${year}年${monthAndDay} 現地時間`,
      clock: `午${hour < 12 ? '前' : '後'}${hour % 12}時${minute}分`,
    };
  };
};

/** 再生を始める前に題名の後ろで流す映像。from〜to を往復する。period は1往復の秒数 */
export const pingPong =
  ({ from, to, period }) =>
  (seconds) => {
    const phase = (seconds % period) / (period / 2);
    return mix(from, to, phase < 1 ? phase : 2 - phase);
  };
