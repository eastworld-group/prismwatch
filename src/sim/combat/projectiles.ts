import { PROJECTILE_KINDS, type ProjectileKind } from '../../contracts';
import { COMBAT, ELITE } from '../../data';
import { weaponStats } from '../build';
import type { Battle } from '../core/battle';
import { damage } from './damage';
import { directHit } from './fusions';
import { aftermath, blast, gravity } from './ground';
import { statsOf, type Stats } from './state';
import { radii, seekers, target } from './targeting';

function trackedEnemy(run: Battle, i: number, retarget: boolean): number {
  const { enemies: e, projectiles: p } = run.state;
  const id = p.target[i]!;
  let slot = id ? p.targetSlot[i]! : -1;
  if (id && (slot >= e.count || e.id[slot] !== id)) {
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

function impact(run: Battle, i: number, enemy: number, kind: ProjectileKind, stats: Stats) {
  const { projectiles: p } = run.state;
  const x = p.aimX[i]!, y = p.aimY[i]!, rank = p.rank[i]!;
  const amount = p.damage[i]!, source = p.source[i]!;
  if (p.secondary[i]) {
    if (enemy >= 0) damage(run, source, enemy, amount, true);
    if (kind === 'drone' && --run.combat.lives[i]! > 0) {
      p.target[i] = 0;
      return;
    }
    run.removeShot(i);
    return;
  }
  run.removeShot(i);
  if (kind === 'charge') {
    gravity(run, source, x, y, amount, rank);
    return;
  }
  if (enemy >= 0) directHit(run, source, enemy, amount, stats);
  aftermath(run, source, x, y, enemy, amount, stats);
  const cluster = run.build.hooks.get('cluster-warheads')?.params;
  if (kind === 'missile' && cluster) {
    blast(run, source, x, y, cluster.radius! * run.build.stats['splash-radius'], amount * cluster.share!, 'green', enemy);
  }
}

export function flyProjectiles(run: Battle) {
  const { projectiles: p, enemies: e } = run.state;
  // Consecutive shots usually belong to the same volley.
  let previous = -1, previousRank = -1, stats: Stats | undefined;
  for (let i = p.count - 1; i >= 0; i--) {
    const kind = PROJECTILE_KINDS[p.kind[i]!]!;
    if (kind === 'bolt') continue;
    const rank = p.rank[i]!, source = p.secondary[i] ? -1 : p.source[i]!;
    const lob = kind === 'rocket' || kind === 'charge';
    const drone = kind === 'drone';
    const wait = drone || (source < 0 && kind === 'missile');
    const enemy = trackedEnemy(run, i, !lob && (wait || rank >= 2));
    if (enemy < 0 && !lob) {
      if (!wait) run.removeShot(i);
      continue;
    }
    if (!stats || previous !== source || previousRank !== rank) {
      stats = source < 0 ? weaponStats(run.build, 'seeker-missiles', 1) : statsOf(run, source, rank);
      previous = source;
      previousRank = rank;
    }
    const dx = p.aimX[i]! - p.x[i]!, dy = p.aimY[i]! - p.y[i]!;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = enemy < 0 ? 0 : radii[e.kind[enemy]!]! * (e.elite[enemy] ? ELITE.radius : 1);
    const speed = drone ? COMBAT.droneSpeed : stats.speed!;
    if (distance <= radius + speed) {
      impact(run, i, enemy, kind, stats);
      continue;
    }
    const scale = speed / distance, turn = drone ? COMBAT.droneTurn : stats.turn!;
    p.vx[i]! += (dx * scale - p.vx[i]!) * turn;
    p.vy[i]! += (dy * scale - p.vy[i]!) * turn;
    p.prevX[i] = p.x[i]!;
    p.prevY[i] = p.y[i]!;
    p.x[i]! += p.vx[i]!;
    p.y[i]! += p.vy[i]!;
  }
}
