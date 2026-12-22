import { ELITE, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { damage } from './damage';
import { refreshSlow } from './statuses';
import { radii } from './targeting';

const { cyan, magenta } = TUNING.fusion;

function slow(run: Battle, i: number) {
  run.state.enemies.cyanUntil[i] = run.state.tick + cyan.slowTicks;
  refreshSlow(run, i);
}

// Continue on the line from the gun through the victim. Only the first body on that ray is pierced.
function pierce(run: Battle, first: number): number {
  const e = run.state.enemies;
  const x = e.x[first]!, y = e.y[first]!;
  const dx = x - TUNING.gun.x, dy = y - TUNING.gun.y;
  const lengthSquared = dx * dx + dy * dy;
  let best = -1, closest = Infinity;
  for (let i = 0; i < e.count; i++) {
    if (e.hp[i]! <= 0 || e.y[i]! < 0) continue;
    const ox = e.x[i]! - x, oy = e.y[i]! - y;
    const forward = ox * dx + oy * dy;
    if (forward <= 0 || forward > closest) continue;
    const cross = ox * dy - oy * dx;
    const radius = radii[e.kind[i]!]! * (e.elite[i] ? ELITE.radius : 1);
    if (cross * cross > radius * radius * lengthSquared) continue;
    if (forward < closest || e.id[i]! < e.id[best]!) {
      closest = forward;
      best = i;
    }
  }
  return best;
}

function jump(run: Battle, source: number, first: number, base: number) {
  const { grid, visited } = run;
  const e = run.state.enemies;
  visited[0] = first;
  for (let n = 1; n <= magenta.jumps; n++) {
    const from = visited[n - 1]!;
    const x = e.x[from]!, y = e.y[from]!;
    const count = grid.circle(x, y, magenta.range);
    let best = -1, nearest = Infinity;
    for (let j = 0; j < count; j++) {
      const i = grid.matches[j]!;
      let seen = false;
      for (let k = 0; k < n; k++) if (visited[k] === i) seen = true;
      if (seen) continue;
      const dx = e.x[i]! - x, dy = e.y[i]! - y;
      const distance = dx * dx + dy * dy;
      if (distance < nearest || (distance === nearest && e.id[i]! < e.id[best]!)) {
        best = i;
        nearest = distance;
      }
    }
    if (best < 0) break;
    visited[n] = best;
    damage(run, source, best, base * magenta.damageShare, true, 'magenta');
  }
}

export function directHit(run: Battle, source: number, i: number, base: number) {
  damage(run, source, i, base, false);
  if (run.state.fusions.includes('cyan')) {
    slow(run, i);
    const next = pierce(run, i);
    if (next >= 0) {
      damage(run, source, next, base * cyan.pierceShare, true, 'cyan');
      slow(run, next);
    }
  }
  if (run.state.fusions.includes('magenta')) jump(run, source, i, base);
}
