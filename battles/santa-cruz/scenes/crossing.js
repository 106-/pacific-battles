/* 空の上ですれ違う両軍の攻撃隊と、引き返した瑞鳳の零戦 */
import { pos } from '../../../shared/math.js';
import { addFlight, planePose, trackedFlights, vFormation } from '../../../shared/show/aircraft.js';
import { addClouds } from '../../../shared/show/attacks.js';
import { stages } from '../../../shared/show/stage.js';
import { shootFromFormation } from '../attack-parts.js';
import { addFighterGuns } from '../gunfire.js';

const HEIGHT = 1900;
/** 両軍がすれ違う時刻と、編隊の速さ（m/秒。画面で追いやすいように縮めている） */
const MEET_AT = 160.6;
const SPEED = 260;
/** 米軍の進む向き。日本軍はその逆 */
const WEST_NORTHWEST = { x: -0.86, y: 0.51 };

/** すれ違う点からの距離 along、右へのずれ lane の位置 */
const lineAt = (along, lane, height) =>
  pos(
    WEST_NORTHWEST.x * along + WEST_NORTHWEST.y * lane,
    WEST_NORTHWEST.y * along - WEST_NORTHWEST.x * lane,
    HEIGHT + height,
  );

function flyLine(stage, type, direction, lane, height, count, t0, t1, slots = vFormation(count, 44, 3)) {
  const along = (time) => direction * (time - MEET_AT) * SPEED;
  const points = [0, 0.33, 0.67, 1].map((t) => lineAt(along(t0 + (t1 - t0) * t), lane, height + Math.sin(t * 5) * 12));
  return addFlight(stage, type, points, t0, t1, { scale: 2.1, formation: slots });
}

export function buildCrossing() {
  const stage = stages.crossing;
  trackedFlights.eastbound = flyLine(stage, 'kateT', -1, -260, 60, 9, 153, 171);
  flyLine(stage, 'val', -1, -520, 150, 9, 153.6, 171.6);
  flyLine(stage, 'zero', -1, -380, 330, 7, 153.2, 171.2);
  buildZuihoZeros(stage);
  addClouds(stage, [-600, 400, 480], {
    area: [12000, 260, 11000],
    count: 190,
    sizeFrom: 600,
    sizeTo: 1900,
    opacity: 0.82,
  });
}

/** エンタープライズ隊。撃たれる機を編隊から抜き、別の飛行として落とす */
function buildZuihoZeros(stage) {
  const groups = {
    tbf42: { lane: 60, height: 0, count: 8 },
    f4f: { lane: 150, height: 170, count: 8 },
  };
  const losses = [
    [167.4, 'tbf42', 2, [-900, -1050, 420]],
    [169.6, 'tbf42', 5, [-1100, -1050, -300]],
    [171, 'f4f', 3, [-1000, -1150, 520]],
    [172.6, 'f4f', 6, [-1100, -1150, 160]],
    [174, 'f4f', 1, [-900, -1150, -420]],
  ];
  const whole = {};
  for (const type in groups) {
    const { lane, height, count } = groups[type];
    const lost = losses.filter(([, name]) => name === type).map(([, , slot]) => slot);
    const slots = vFormation(count, 50, 4);
    const flight = flyLine(stage, type, 1, lane, height, count, 153, 178, slots);
    whole[type] = { ...flight, formation: slots };
    flight.formation = slots.filter((_, slot) => !lost.includes(slot));
    trackedFlights['westbound_' + type] = flight;
  }
  flyLine(stage, 'sbd', 1, -40, -60, 3, 153, 178);

  const guns = [];
  losses.forEach(([time, type, slot, drift], i) => {
    const victim = shootFromFormation(stage, type, whole[type], slot, time, drift);
    const at = planePose(whole[type], time, slot).position;
    // 東の高いところ、朝日を背にして降ってくる
    const near = (along, lane, up) => at.clone().add(lineAt(along, lane, up - HEIGHT));
    const side = i % 2 ? 1 : -1;
    const zeros = addFlight(
      stage,
      'zero',
      [
        near(-1500, side * 500, 1150),
        near(-800, side * 260, 560),
        near(-230, side * 50, 110),
        near(420, side * -120, -160),
        near(1300, side * -560, -60),
        near(2200, side * -1100, 420),
      ],
      time - 4.4,
      time + 5,
      {
        scale: 2.1,
        formation: [
          [0, 0, 0],
          [-80, 6, side * 54],
        ],
        bank: 1.8,
      },
    );
    trackedFlights['zuihoZeros' + i] = zeros;
    guns.push([zeros, 0, victim, 0, time - 0.95, time + 0.05]);
  });
  addFighterGuns(stage, guns);
}
