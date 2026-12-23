/* 対空砲火 */
import { pos } from '../../../shared/math.js';
import { shipById } from '../../../shared/show/ships.js';
import { stages } from '../../../shared/show/stage.js';
import { addTracers } from '../../../shared/world/effects/lights-and-fire.js';
import { addParticles, MOTION } from '../../../shared/world/effects/particles.js';

export function buildAntiAircraft() {
  const stage = stages.harbor;
  const addBursts = (t0, t1, count, center, area) =>
    addParticles(stage, pos(...center), {
      motion: MOTION.flak,
      t0,
      t1,
      life: 7,
      count,
      area,
      sizeFrom: 9,
      sizeTo: 44,
      heat: 1.6,
      glow: 6,
      opacity: 0.82,
      colA: '#2b2b2c',
      colB: '#19191a',
      wind: [-5, 0, 3],
    });

  addBursts(132, 158, 70, [500, -200, 520], [1500, 260, 1300]);
  addBursts(158, 199, 150, [600, -300, 900], [1700, 520, 1500]);
  addBursts(200, 248, 400, [100, -700, 700], [1700, 430, 1500]);
  addBursts(200, 248, 220, [-200, -1150, 430], [900, 230, 700]);
  /** 係留中の艦の機銃 */
  const gun = (id, count, t0, t1) => ({ position: shipById[id].home.clone().setY(18), count, t0, t1 });
  addTracers(stage, [
    gun('MD', 10, 128, 250),
    gun('TN', 10, 130, 250),
    gun('AZ', 6, 130, 171),
    gun('CA', 8, 130, 250),
    gun('HEL', 10, 126, 250),
    gun('PA', 14, 130, 250),
    gun('HON', 10, 132, 250),
    gun('NOR', 10, 132, 250),
    gun('DOB', 12, 134, 250),
    gun('WHI', 12, 134, 250),
    gun('CUR', 12, 132, 250),
    gun('RAL', 8, 126, 250),
    gun('SFR', 8, 133, 250),
    gun('TAN', 8, 120, 250),
    { position: pos(-400, -900, 10), count: 14, t0: 201, t1: 250 },
    { position: pos(300, -1200, 10), count: 14, t0: 201, t1: 250 },
  ]);
}
