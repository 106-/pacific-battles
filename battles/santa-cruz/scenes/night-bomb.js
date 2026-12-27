/* 夜明け前、瑞鶴のそばに落ちた飛行艇の爆弾 */
import { pos } from '../../../shared/math.js';
import { addFlight, dropBomb, trackedFlights } from '../../../shared/show/aircraft.js';
import { addBlast } from '../../../shared/show/attacks.js';
import { path, positionOn } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addSplash } from '../../../shared/world/effects/smoke-and-water.js';
import { addSkyClouds } from '../attack-parts.js';
import { addSailingShip, deckRows, parkPlanes } from '../ships.js';

/** 爆弾が海に落ちる時刻 */
const SPLASHES = [79.6, 80.1, 80.6, 81.1];

export function buildNightBomb() {
  const stage = stages.nightBomb;
  const period = [72, 92];
  // 爆弾のあと、大きく舵を切って北へ向かう
  const zuikaku = addSailingShip(
    stage,
    'ZK1',
    'shokaku0',
    path([-420, 160], [-160, 20], [40, -40], [250, 20], [330, 230]),
    period,
    { name: '空母 瑞鶴' },
  );
  parkPlanes(zuikaku, 'kateT', deckRows(10, -30));
  parkPlanes(zuikaku, 'zero', deckRows(6, 28));
  addSailingShip(stage, null, 'jpdd', path([-900, 900], [-420, 700], [0, 660], [360, 900]), period);
  addSailingShip(stage, null, 'jpdd', path([200, -720], [560, -720], [860, -520], [960, -200]), period);
  addSailingShip(stage, 'SK1', 'shokaku0', path([-1500, 1500], [-1200, 1380], [-940, 1400], [-760, 1640]), period, {
    name: '空母 翔鶴',
  });

  const target = positionOn(zuikaku, SPLASHES[0]);
  const over = (east, north, height) => pos(target.x + east, -target.z + north, height);
  trackedFlights.catalina = addFlight(
    stage,
    'pby',
    [over(2100, -1500, 520), over(1000, -640, 460), over(150, 40, 430), over(-900, 900, 470), over(-2400, 2000, 620)],
    73,
    88,
    { scale: 1.8, bank: 0.9 },
  );
  SPLASHES.forEach((time, i) => {
    const landing = positionOn(zuikaku, time, 30 - i * 36, 64 + i * 6);
    dropBomb(stage, landing.clone().add(new THREE.Vector3(120, 420, 90)), landing, time - 2.6, time, 3);
    addSplash(stage, landing, time, 120, 1.2, ['#8fa3b8', '#5d7188']);
    addBlast(stage, landing, time, 1, true);
  });
  addSkyClouds(stage, [-2600, 2800], { colA: '#3a475e', colB: '#3a475e', opacity: 0.5 });
}
