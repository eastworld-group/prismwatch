import { TICKS_PER_SECOND } from '../../contracts';
import { ELITE, ENEMIES, FOES, TUNING } from '../../data';
import type { Battle } from '../core/battle';

const speedPerTick = ENEMIES.map(enemy => enemy.speed / TICKS_PER_SECOND);

/** How well cold and pushes still hold this machine: 1 when new, 0 once it is used to them. */
export function gripOn(run: Battle, i: number) {
  const [from, gone] = FOES.held;
  return Math.max(0, Math.min(1, (gone - run.state.enemies.held[i]!) / (gone - from)));
}

/** Speed as it falls now, or with `free` as if nothing held it. */
export function fallSpeed(run: Battle, i: number, free = false) {
  const e = run.state.enemies;
  const kind = e.kind[i]!, id = ENEMIES[kind]!.id;
  let dy = speedPerTick[kind]! * run.rules.speed * (free ? 1 : 1 - (1 - e.slow[i]!) * gripOn(run, i)) * (e.elite[i] ? ELITE.speed * run.rules.eliteSpeed : 1);
  if (id === 'warhead' || id === 'dart') {
    const y = e.y[i]!;
    dy *= FOES.fallFrom + (FOES.fallTo - FOES.fallFrom) * Math.max(0, y / TUNING.baseLine);
  }
  return dy;
}

export function fallVelocity(run: Battle, i: number) {
  const e = run.state.enemies, id = ENEMIES[e.kind[i]!]!.id;
  const dy = fallSpeed(run, i);
  if (id === 'warhead' || id === 'dart') {
    const remaining = TUNING.baseLine - e.y[i]!;
    // Interpolate by remaining height so a freeze or a push cannot change the landing point.
    const share = remaining > 0 ? Math.min(1, dy / remaining) : 1;
    e.vx[i] = (e.landingX[i]! - e.x[i]!) * share;
  } else if (id === 'skipper') {
    e.vx[i] = dy * (e.landingX[i]! > e.x[i]! ? FOES.skipSlope : -FOES.skipSlope);
  }
  return dy;
}

export function advanceEnemies(run: Battle) {
  const e = run.state.enemies;
  for (let i = 0; i < e.count; i++) {
    e.prevX[i] = e.x[i]!;
    e.prevY[i] = e.y[i]!;
    if (e.slow[i]! < 1) e.held[i]! += fallSpeed(run, i, true) - fallSpeed(run, i);
    e.y[i]! += fallVelocity(run, i);
    e.x[i]! += e.vx[i]!;
  }
}
