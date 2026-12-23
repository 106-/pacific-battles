/* 地名と、名札の出しかた */
import { pos } from '../../shared/math.js';
import { MODE, state } from '../../shared/player/state.js';
import { stages } from '../../shared/show/stage.js';
import { fromFordIsland } from './geography.js';

/** [名前, 東, 北, 高さ, グループ, 大きく出すか] */
const PLACES = [
  ['真珠湾', -300, 0, 900, 'island', true],
  ['ホイラー飛行場', -7980, 13180, 900, 'island'],
  ['ヒッカム飛行場', 900, -3150, 300, 'island'],
  ['カネオヘ基地', 19700, 9525, 500, 'island'],
  ['エヴァ飛行場', -8290, -4320, 400, 'island'],
  ['オパナ・レーダー', -5180, 35550, 700, 'island'],
  ['ホノルル', 10570, -6530, 400, 'island'],
  ['フォード島', ...fromFordIsland(-150, 60, 20), 'harbor', true],
  ['海軍工廠', 420, -1330, 40, 'harbor'],
  ['1010ドック', 310, -1085, 25, 'docks'],
  ['潜水艦基地', 1480, -640, 30, 'harbor'],
  ['燃料タンク群', 1860, -520, 30, 'harbor'],
  ['ヒッカム飛行場', 900, -3150, 30, 'harbor'],
  ['ホスピタル・ポイント', -640, -1610, 20, 'harbor'],
  ['東入江', 900, 1500, 5, 'harbor'],
  ['中央入江', -1650, 900, 5, 'harbor'],
  ['湾口へ', -1050, -2900, 5, 'harbor'],
  ['格納庫', ...fromFordIsland(-800, -400, 30), 'airfield'],
  ['第1乾ドック', 30, -1330, 30, 'docks'],
  ['浮きドック', -345, -1439, 30, 'docks'],
];

export const places = () =>
  PLACES.map(([name, east, north, height, group, isBig]) => [name, pos(east, north, height), group, isBig]);

/** 名札の枠の色（shared/player.css） */
const CONDITION_CLASSES = { lost: ' kx', damaged: ' kd', intact: ' ko' };
/** 自由視点で、被害のない艦の名札を出す距離の上限 */
const FREE_VIEW_DISTANCE = 5200;

export const labelRules = {
  shipClass: ({ side = 'us', condition }) => side + (CONDITION_CLASSES[condition] || ''),
  shipGroup({ stage }) {
    if (stage === stages.openSea) return 'carriers';
    return stage === stages.ward ? 'ward' : null;
  },

  isShown({ id, target, group }, wanted) {
    if (state.mode === MODE.free) {
      if (target.node) return target.stage === state.stageGroup;
      if (state.stageName === 'island') return group === 'island';
      return state.stageName === 'harbor' && group !== 'island';
    }
    return wanted.has(id) || wanted.has(group) || (group === 'ward' && state.stageName === 'ward');
  },

  anchor({ id, target }) {
    if (!target.node) return target.clone();
    const point = target.node.position.clone();
    const isCapsized = id === 'OK' && state.time > 153;
    point.y = Math.max(target.labelHeight || 40, 14) * (isCapsized ? 0.5 : 1);
    return point;
  },

  isTooFar: ({ target }, distance) =>
    state.mode === MODE.free && target.node && distance > FREE_VIEW_DISTANCE && !target.condition,

  /** 結末は、まとめの場面では全艦、自由視点では被害を受けた艦だけに添える */
  note({ target, fate }, shot) {
    if (!fate || !(shot.showFates || state.mode === MODE.free)) return '';
    const isDecided = target.poses && state.time > target.poses[0][0] + 6;
    return state.time > 248 || isDecided ? fate : '';
  },

  /** 時計・位置図・字幕の場所を空ける */
  layout(width, height) {
    const isNarrow = width < 640;
    const hasMap = width > 760 && state.stageName === 'harbor';
    return {
      max: isNarrow ? 7 : 22,
      isBlocked: ({ top, left, right }, anchorY) =>
        top < (isNarrow ? 56 : 30) ||
        anchorY > height - (isNarrow ? 100 : 80) ||
        (hasMap && right > width - 236 && top < 262) ||
        (top < 120 && left < 270),
    };
  },
};
