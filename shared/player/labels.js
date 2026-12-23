/* 艦や地名の名札。重ならないように上へずらして並べる */
import { clamp } from '../math.js';
import { ships } from '../show/ships.js';
import { camera } from './renderer.js';
import { canvas, element, MODE, state } from './state.js';

const labels = [];
/** 名札を出す条件など。campaign-labels.js か作品側の定義を使う */
let rules;

/**
 * target: 艦、固定の位置（Vector3）、または {measure, from, to}（2点の間に出す注記）
 * group: まとめて指定するときの名前
 */
export function addLabel({ id, name, fate, className = '', target, group = null }) {
  const box = document.createElement('div');
  box.className = 'lb ' + className;
  box.style.display = 'none';
  const title = document.createElement('b');
  title.textContent = name;
  const note = document.createElement('span');
  const pole = document.createElement('i');
  box.append(title, note, pole);
  element('labels').append(box);
  labels.push({
    id,
    name,
    fate,
    target,
    group,
    box,
    note,
    pole,
    noteText: undefined,
    width: 0,
    height: 0,
    shown: false,
  });
}

/** places: [名前, 位置, グループ, 大きく出すか] */
export function initLabels(labelRules, places) {
  rules = labelRules;
  for (const ship of ships)
    if (ship.name)
      addLabel({
        id: ship.id,
        name: ship.name,
        fate: ship.fate,
        className: rules.shipClass(ship),
        target: ship,
        group: rules.shipGroup?.(ship),
      });
  for (const [name, target, group, isBig] of places)
    addLabel({ id: name, name, className: isBig ? 'place big' : 'place', target, group });
}

function hide(label) {
  if (!label.shown) return;
  label.box.style.display = 'none';
  label.shown = false;
}

function show(label) {
  if (label.shown) return;
  label.box.style.display = '';
  label.shown = true;
  label.width = 0;
}

function setNote(label, text) {
  if (label.noteText === text) return;
  label.note.textContent = text;
  label.noteText = text;
  label.width = 0;
}

/** 画面に入る名札を、カメラに近い順に返す */
function visibleLabels(shot, width, height) {
  const wanted = new Set(shot.labels || []);
  const found = [];
  for (const label of labels) {
    const enabled = state.labels && state.started && state.mode !== MODE.guide;
    const point = enabled && rules.isShown(label, wanted) ? rules.anchor(label) : null;
    if (point) {
      const distance = point.distanceTo(camera.position);
      point.project(camera);
      const onScreen = point.z < 1 && Math.abs(point.x) < 1.02 && Math.abs(point.y) < 1.02;
      if (onScreen && !rules.isTooFar?.(label, distance)) {
        const order = label.target.measure ? 0 : distance;
        found.push({ label, order, x: (point.x * 0.5 + 0.5) * width, y: (-point.y * 0.5 + 0.5) * height });
        continue;
      }
    }
    hide(label);
  }
  return found.sort((a, b) => a.order - b.order);
}

/** すでに置いた名札と重ならない高さまで上げる */
function stackAbove(placed, left, y, { width, height }) {
  let top = y - 22 - height;
  for (let tries = 0; tries < 14; tries++) {
    const hit = placed.find(
      (other) =>
        Math.abs(other.x - left) < (other.width + width) / 2 + 5 &&
        top < other.top + other.height + 4 &&
        top + height + 4 > other.top,
    );
    if (!hit) break;
    top = hit.top - height - 5;
  }
  return top;
}

export function updateLabels(shot) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const layout = rules.layout(width, height);
  const placed = [];
  for (const { label, x, y } of visibleLabels(shot, width, height)) {
    if (placed.length >= layout.max) {
      hide(label);
      continue;
    }
    show(label);
    setNote(label, rules.note(label, shot));
    if (!label.width) {
      label.width = label.box.offsetWidth;
      label.height = label.box.offsetHeight;
    }
    const center = clamp(x, label.width / 2 + 6, width - label.width / 2 - 6);
    const top = stackAbove(placed, center, y, label);
    const box = { top, bottom: top + label.height, left: center - label.width / 2, right: center + label.width / 2 };
    if (layout.isBlocked(box, y)) {
      hide(label);
      continue;
    }
    placed.push({ x: center, top, width: label.width, height: label.height });
    label.box.style.transform = `translate(${box.left.toFixed(1)}px,${top.toFixed(1)}px)`;
    label.pole.style.height = Math.max(6, y - top - label.height) + 'px';
    label.pole.style.left = x - center + label.width / 2 + 'px';
  }
}
