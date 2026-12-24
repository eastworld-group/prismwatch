import { PROJECTILE_KINDS, type HurtBy } from '../../contracts';
import { FOES, TUNING } from '../../data';
import type { Battle } from '../core/battle';

const bolt = PROJECTILE_KINDS.indexOf('bolt');

export function shootBolt(run: Battle, x: number, y: number) {
  const p = run.state.projectiles;
  // Leave at least one slot for player fire. Never merge damage across teams.
  if (p.count === p.capacity || run.bolts === TUNING.maxProjectiles - 1) {
    if (!run.bolts) return false;
    p.damage[p.capacity]! += FOES.boltDamage;
    return true;
  }
  const i = --p.capacity;
  run.bolts++;
  p.id[i] = run.nextId++;
  p.kind[i] = bolt;
  p.x[i] = p.prevX[i] = p.aimX[i] = x;
  p.y[i] = p.prevY[i] = y;
  p.aimY[i] = TUNING.baseLine;
  p.vy[i] = FOES.boltSpeed;
  p.damage[i] = FOES.boltDamage;
  p.vx[i] = p.target[i] = p.targetSlot[i] = p.source[i] = p.rank[i] = p.secondary[i] = 0;
  return true;
}

export function parkBolts(run: Battle) {
  if (!run.bolts) return;
  const p = run.state.projectiles;
  p.count -= run.bolts;
  p.capacity -= run.bolts;
  run.moveShots(p.capacity, p.count, run.bolts);
}

/** Those still in the air when the last boss comes go with the machines that shot them. Only while they are parked. */
export function dropBolts(run: Battle) {
  run.state.projectiles.capacity += run.bolts;
  run.bolts = 0;
}

export function flyBolts(run: Battle, hitBase: (run: Battle, amount: number, x: number, by: HurtBy) => void) {
  const p = run.state.projectiles;
  for (let i = p.capacity; i < TUNING.maxProjectiles; i++) {
    p.prevY[i] = p.y[i]!;
    p.y[i]! += p.vy[i]!;
    if (p.y[i]! < TUNING.baseLine) continue;
    hitBase(run, p.damage[i]!, p.x[i]!, 'bolt');
    // The first reserved slot has already flown, so it can fill this gap.
    if (i !== p.capacity) run.moveShots(i, p.capacity, 1);
    p.capacity++;
    run.bolts--;
  }
}

export function restoreBolts(run: Battle) {
  if (!run.bolts) return;
  const p = run.state.projectiles;
  run.moveShots(p.count, p.capacity, run.bolts);
  p.capacity += run.bolts;
  p.count += run.bolts;
}
