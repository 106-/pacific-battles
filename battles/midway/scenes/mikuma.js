/* 三隈の最期 */
import { addAntiAirGuns, addClouds, addFlak, diveBomb, explode } from '../../../shared/show/attacks.js';
import { burnShip } from '../../../shared/show/fires.js';
import { path, poses, positionOn, shipById, slowToStop } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addOilSlick } from '../../../shared/world/effects/water-surface.js';
import { addEscorts, addSailingShip, japanese } from '../ships.js';

export function buildMikuma() {
  const stage = stages.mikuma;
  const period = [332, 356];

  const mikuma = addSailingShip(
    stage,
    'MID',
    'mikuma',
    path([-300, 0], [-20, 30], [160, 20], [260, 10]),
    period,
    japanese({
      name: '重巡 三隈',
      labelHeight: 46,
      fate: 'のち沈没',
      fateAt: 344.6,
      pace: slowToStop(0.42, 0.1),
      poses: poses([343, 0, 0, 0], [348, -7, 1.4, -0.3]),
    }),
  );
  addSailingShip(
    stage,
    'MOD',
    'mogB',
    path([-1100, 420], [-700, 520], [-240, 640], [200, 820]),
    period,
    japanese({ name: '重巡 最上', labelHeight: 46, sizeOf: 'mikuma' }),
  );
  addEscorts(period, stage, [
    ['jpdd', -500, -420, 6, 420],
    ['jpdd', -900, 1000, 10, 460],
  ]);

  [
    [340.4, 60, -40, 1],
    [341.2, 30, 0],
    [342, -30, 38, 1],
    [342.6, -10, 2],
    [343.4, -60, 0],
    [344.2, 20, -36, 1],
    [345, 50, 1],
    [345.8, -90, -34, 1],
  ].forEach(([time, forward, starboard, miss], i) =>
    diveBomb(stage, 'sbd', positionOn(mikuma, time, forward, starboard, miss ? 0 : 10), time, 230 + i * 19, {
      miss,
      lane: (i % 5) - 2,
      strength: 1.5,
      splashHeight: 115,
    }),
  );
  diveBomb(stage, 'sbd', positionOn(shipById.MOD, 343.8, -60, 0, 9), 343.8, 150, { strength: 1.2 });
  diveBomb(stage, 'sbd', positionOn(shipById.MOD, 345.4, 30, 36), 345.4, 160, { miss: true });
  explode(stage, positionOn(mikuma, 344.4, -34, 0, 9), 344.4, 3);

  burnShip(mikuma, { t0: 341.3, t1: 356, at: [24, 0, 9], smoke: 1.5, fire: 1.6, count: 240 });
  burnShip(mikuma, { t0: 343.5, t1: 356, at: [-46, 0, 8], smoke: 2.2, fire: 2, count: 300, life: 17, rise: 270 });
  burnShip(shipById.MOD, { t0: 343.9, t1: 356, at: [-60, 0, 8], smoke: 0.8, fire: 0.9 });

  addAntiAirGuns(stage, [
    [mikuma, 338, 344, 20],
    [shipById.MOD, 338, 347, 20],
  ]);
  addFlak(stage, [0, 200, 800], { t0: 338, t1: 347, count: 120, area: [1000, 360, 900] });

  addClouds(stage, [0, 1500, 2000], { area: [12000, 200, 9000], count: 70, sizeFrom: 700, sizeTo: 1700, opacity: 0.6 });

  addOilSlick(stage, positionOn(mikuma, 345), 200, 343, 900, 10);
}
