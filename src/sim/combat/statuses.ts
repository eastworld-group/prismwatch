import { TICKS_PER_SECOND } from '../../contracts';
import { ELITE, ENEMIES, TUNING } from '../../data';
import type { Battle } from '../core/battle';

export const BEAM_PERIOD = 6;
const speedPerTick = ENEMIES.map(enemy => enemy.speed / TICKS_PER_SECOND);
const cyanSlow = 1 - TUNING.fusion.cyan.slow;

export function refreshSlow(run: Battle, i: number) {
  const { tick, enemies: e } = run.state;
  const cryo = tick < e.cryoUntil[i]! ? e.cryoSlow[i]! : 1;
  const cyan = tick < e.cyanUntil[i]! ? cyanSlow : 1;
  e.slow[i] = tick < e.frozenUntil[i]! ? 0 : Math.min(cryo, cyan);
}

export function expireSlows(run: Battle) {
  const { tick, enemies: e } = run.state;
  for (let i = 0; i < e.count; i++) {
    if (e.slow[i] === 1) continue;
    if (e.cryoUntil[i] === tick || e.frozenUntil[i] === tick || e.cyanUntil[i] === tick) refreshSlow(run, i);
  }
}

// Move only after the last grid query, so all hits this tick see the same positions.
export function advanceEnemies(run: Battle) {
  const e = run.state.enemies;
  for (let i = 0; i < e.count; i++) {
    e.prevX[i] = e.x[i]!;
    e.prevY[i] = e.y[i]!;
    const speed = speedPerTick[e.kind[i]!]! * (e.elite[i] ? ELITE.speed : 1);
    e.y[i]! += speed * e.slow[i]!;
  }
}
