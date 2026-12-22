import { PROJECTILE_KINDS, type ProjectileKind } from '../../contracts';
import { TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { rockets, seekers } from './targeting';

export function launch(run: Battle, source: number, kind: ProjectileKind, enemy: number, amount: number,
  rank: number, x: number, y: number, secondary = false) {
  const { projectiles: p, enemies: e, tick, weapons } = run.state;
  const tenth = run.build.hooks.get('tenth-shot')?.params;
  if (tenth && kind !== 'mini-missile' && ++run.shotCount % tenth.every! === 0) amount *= tenth.multiplier!;
  run.emit({ tick, kind: 'fire', slot: source, weapon: weapons[source]!.weapon, target: e.id[enemy]! });
  if (p.count === p.capacity) {
    let newest = 0;
    for (let j = 1; j < p.count; j++) if (p.id[j]! > p.id[newest]!) newest = j;
    p.damage[newest]! += amount;
    return;
  }
  const i = p.count++;
  const def = kind === 'rocket' ? rockets : seekers;
  const speed = def.ranks[rank - 1]!.stats.speed!;
  p.id[i] = run.nextId++;
  p.kind[i] = PROJECTILE_KINDS.indexOf(kind);
  p.source[i] = source;
  p.secondary[i] = Number(secondary);
  p.rank[i] = rank;
  p.damage[i] = amount;
  p.x[i] = p.prevX[i] = x;
  p.y[i] = p.prevY[i] = y;
  p.target[i] = e.id[enemy]!;
  p.targetSlot[i] = enemy;
  p.aimX[i] = e.x[enemy]!;
  p.aimY[i] = e.y[enemy]!;
  const dx = p.aimX[i]! - x, dy = p.aimY[i]! - y;
  const scale = speed / Math.max(1, Math.sqrt(dx * dx + dy * dy));
  p.vx[i] = dx * scale;
  p.vy[i] = dy * scale;
}

export function launchFromRack(run: Battle, source: number, enemy: number, damage: number, index: number, free = false) {
  const rack = TUNING.racks[index % TUNING.racks.length]!;
  const weapon = run.state.weapons[source]!;
  const kind = !free && weapon.weapon === 'siege-rocket' ? 'rocket' : 'missile';
  launch(run, source, kind, enemy, damage, free ? 1 : weapon.rank, rack.x, rack.y, free);
}
