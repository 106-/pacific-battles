/* 名札の出しかた（珊瑚海・ミッドウェー・レイテ沖） */
import { interpolatePoses } from '../show/ships.js';
import { isWide } from './free-camera.js';
import { element, MODE, state } from './state.js';

export const campaignLabelRules = {
  shipClass: (ship) => (ship.side || 'us') + (ship.fate ? ' kx' : ''),

  isShown({ id, target, group }, wanted) {
    const isFree = state.mode === MODE.free;
    if (target.measure)
      return isWide() && (isFree || wanted.has(id)) && state.time > target.from && state.time < target.to;
    if (isFree)
      return target.node
        ? target.stage === state.stageGroup && target.node.visible
        : group === (isWide() ? state.stageName : state.stage.terrain);
    return (wanted.has(id) && (!target.node || target.node.visible)) || wanted.has(group);
  },

  /** 名札の根元。沈んだ艦なら null */
  anchor({ target }) {
    if (target.measure) return target.measure();
    if (!target.node) return target.clone();
    const point = target.node.position.clone();
    point.y = Math.max(target.labelHeight || 40, 14);
    if (target.fleet) {
      if (target.isSunk) point.y = 200;
      return point;
    }
    if (target.poses) {
      const { sink } = interpolatePoses(target.poses, state.time);
      if (sink > 18) return null;
      point.y = Math.max(12, point.y - sink);
    }
    return point;
  },

  note({ target, fate }) {
    if (target.fleet) return target.fate || '';
    if (!target.node || !fate || !target.poses) return '';
    return state.time > (target.fateAt ?? target.poses[0][0] + 3) ? fate : '';
  },

  /** 時計・位置図・字幕の場所を空ける */
  layout(width, height) {
    const isNarrow = width < 760;
    const mapWidth = width <= 760 ? 146 : 250;
    const mapHeight = element('mapw').hidden ? 0 : element('mapw').offsetHeight + 24;
    return {
      max: isNarrow ? 8 : 22,
      isBlocked: ({ top, bottom, left, right }) =>
        top < 8 ||
        bottom > height - (isNarrow ? 205 : 136) ||
        (right > width - mapWidth && top < mapHeight) ||
        (isNarrow ? top < 92 : top < 110 && left < 280),
    };
  },
};
