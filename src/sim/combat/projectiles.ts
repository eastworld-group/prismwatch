import { PROJECTILE_KINDS } from '../../contracts';
import { ELITE } from '../../data';
import type { Battle } from '../core/battle';
import { damage, splash } from './damage';
import { directHit } from './fusions';
import { ignite } from './ground';
import { launch } from './launch';
import { radii, rockets, seekers, target } from './targeting';

const rocketKind = PROJECTILE_KINDS.indexOf('rocket');
const missileRanks = seekers.ranks;
const rocketRanks = rockets.ranks;

function trackedEnemy(run: Battle, i: number, retarget: boolean): number {
  const { enemies: e, projectiles: p } = run.state;
  const id = p.target[i]!;
  if (!id) return -1;
  let slot = p.targetSlot[i]!;
  if (slot >= e.count || e.id[slot] !== id) {
    // The target may have moved slots during last tick's removals.
    slot = e.id.indexOf(id);
    if (slot >= e.count) slot = -1;
  }
  if (slot < 0 || e.hp[slot]! <= 0 || e.y[slot]! < 0) {
    slot = retarget ? target(run, seekers) : -1;
    p.target[i] = slot < 0 ? 0 : e.id[slot]!;
  }
  if (slot >= 0) {
    p.targetSlot[i] = slot;
    p.aimX[i] = e.x[slot]!;
    p.aimY[i] = e.y[slot]!;
  }
  return slot;
}

function impact(run: Battle, i: number, enemy: number, rocket: boolean) {
  const { projectiles: p } = run.state;
  const x = p.aimX[i]!, y = p.aimY[i]!, rank = p.rank[i]!;
  const amount = p.damage[i]!, source = p.source[i]!;
  const secondary = !!p.secondary[i];
  run.removeShot(i);
  if (secondary) {
    if (enemy >= 0) damage(run, source, enemy, amount, true);
    return;
  }
  if (enemy >= 0) directHit(run, source, enemy, amount);
  const scale = run.build.stats['splash-radius'];
  if (rocket) {
    const stats = rocketRanks[rank - 1]!.stats;
    const radius = stats.splash! * scale;
    splash(run, source, x, y, radius, amount, 'red', enemy);
    if (stats.burnTicks) ignite(run, source, x, y, radius, stats.burnDps!, stats.burnTicks);
    return;
  }
  const cluster = run.build.hooks.get('cluster-warheads')?.params;
  if (cluster) splash(run, source, x, y, cluster.radius! * scale, amount * cluster.share!, 'green', enemy);
  const stats = missileRanks[rank - 1]!.stats;
  if (!stats.minis) return;
  const next = target(run, seekers);
  if (next < 0) return;
  for (let j = 0; j < stats.minis; j++) {
    launch(run, source, 'mini-missile', next, stats.miniDamage!, rank, x, y, true);
  }
}

export function flyProjectiles(run: Battle) {
  const { projectiles: p, enemies: e } = run.state;
  const hitRadii = radii;
  // Descending order leaves newly launched minis and swapped-in, already moved shots for next tick.
  for (let i = p.count - 1; i >= 0; i--) {
    const rocket = p.kind[i] === rocketKind;
    const rank = p.rank[i]!;
    const stats = (rocket ? rocketRanks : missileRanks)[rank - 1]!.stats;
    const enemy = trackedEnemy(run, i, !rocket && rank >= 2);
    // Rockets still explode at the last known position.
    if (enemy < 0 && !rocket) {
      run.removeShot(i);
      continue;
    }
    const dx = p.aimX[i]! - p.x[i]!, dy = p.aimY[i]! - p.y[i]!;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = enemy < 0 ? 0 : hitRadii[e.kind[enemy]!]! * (e.elite[enemy] ? ELITE.radius : 1);
    const speed = stats.speed!;
    if (distance <= radius + speed) {
      impact(run, i, enemy, rocket);
      continue;
    }
    const scale = speed / distance;
    p.vx[i]! += (dx * scale - p.vx[i]!) * stats.turn!;
    p.vy[i]! += (dy * scale - p.vy[i]!) * stats.turn!;
    p.prevX[i] = p.x[i]!;
    p.prevY[i] = p.y[i]!;
    p.x[i]! += p.vx[i]!;
    p.y[i]! += p.vy[i]!;
  }
}
