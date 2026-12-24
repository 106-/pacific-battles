/* 東シナ海へ：輪形陣、見つかる艦隊、帰っていく味方の戦闘機、遅れる朝霜 */
import { pos } from '../../../shared/math.js';
import { addFlight, trackedFlights } from '../../../shared/show/aircraft.js';
import { slowToStop, straightPath } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSmoke } from '../../../shared/world/effects/smoke-and-water.js';
import { addLowClouds } from '../attack-parts.js';
import { addFormation, addRing, addSailingShip } from '../ships.js';

const HEADING = 170;

export function buildEastChinaSea() {
  buildRing();
  buildStraggler();
}

function buildRing() {
  const stage = stages.ring;
  addRing(stage, 'D', {
    course: straightPath(330, -60, HEADING, 700),
    heading: HEADING,
    period: [88, 122],
    radius: 620,
  });

  // 雲のすき間から艦隊を見つけた米空母の索敵機
  trackedFlights.scout = addFlight(
    stage,
    'f6f',
    [pos(2600, -2300, 940), pos(1250, -1250, 800), pos(200, -900, 770), pos(-1500, -1300, 860)],
    104.6,
    114,
    {
      scale: 2,
      formation: [
        [0, 0, 0],
        [-44, 4, 42],
      ],
    },
  );
  // 上空を守っていた零戦が、北東の九州へ帰る
  trackedFlights.cover = addFlight(
    stage,
    'zero52N',
    [pos(-1900, -500, 420), pos(-700, -120, 380), pos(500, 420, 430), pos(2700, 1900, 720)],
    108.6,
    121.6,
    {
      scale: 2,
      bank: 1,
      formation: [
        [0, 0, 0],
        [-34, -3, 32],
        [-34, -3, -32],
        [-68, -6, 64],
      ],
    },
  );
  addLowClouds(stage, [0, 1200], { opacity: 0.5 });
}

function buildStraggler() {
  const stage = stages.straggler;
  addSailingShip(stage, 'ASE', 'jpdd', straightPath(120, 0, HEADING, 240), [112, 130], {
    name: '駆逐艦 朝霜',
    pace: slowToStop(0.4, 0.3, 3, 1),
    wakeStrength: (time) => Math.max(0.25, 1 - (time - 116) * 0.09),
  });
  addFormation(stage, { origin: [-620, 150], heading: HEADING, distance: 420, period: [112, 130] }, [
    ['HSE', 'jpdd', 0, -330, '駆逐艦 初霜'],
    ['KSE', 'jpdd', 160, 260, '駆逐艦 霞'],
    ['YME', 'yamato', 640, -40, '戦艦 大和'],
    [null, 'akizuki', 420, 480],
    [null, 'akizuki', 380, -560],
    [null, 'jpdd', 1100, 420],
    [null, 'jpdd', 1060, -460],
    [null, 'agano', 1420, 0],
  ]);
  const track = Array.from({ length: 8 }, (_, i) => pos(108 - i * 15, 2 + i * 2.6, 14));
  addSmoke(stage, track, 106, 130, 0.45, {
    pathTime: [112, 130],
    heat: 0,
    opacity: 0.26,
    count: 130,
    colA: '#77746f',
    colB: '#4a4845',
  });
  addLowClouds(stage, [-600, 600], { opacity: 0.5 });
}
