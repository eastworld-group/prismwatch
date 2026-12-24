import { missile, opposite } from './quirks';
import { FIELD_W, PROJECTILE_KINDS, type ProjectileKind } from '../../contracts';
import { COMBAT, SWARM, TUNING } from '../../data';
import { weaponStats } from '../build';
import type { Battle } from '../core/battle';
import { throwBlade } from './blade';
import { WALL, statsOf, type Stats } from './state';
import { seekers, target } from './targeting';

/** Shots that can hit several machines one after the other. */
const SEVERAL: ReadonlySet<ProjectileKind> = new Set(['bolt', 'bounce', 'blade', 'boulder', 'drone', 'ring', 'wave']);

export function shotDamage(run: Battle, source: number, stats: Stats, amount: number) {
  const tenth = run.build.hooks.get('tenth-shot')?.params;
  if (tenth && ++run.shotCount % tenth.every! === 0) amount *= tenth.multiplier!;
  if (stats.every && ++run.combat.progress.counters[source]! % stats.every === 0) amount *= stats.everyMul ?? 1;
  return amount;
}

/** `piece`: a part of a shot that has been fired already. Its damage is final, and it counts as no new shot. */
export function launch(run: Battle, source: number, kind: ProjectileKind, enemy: number, amount: number,
  rank: number, x: number, y: number, secondary = false, lives = 1, dirX = 0, dirY = 0, piece = false) {
  const { projectiles: p, enemies: e, tick, weapons } = run.state;
  if (kind === 'drone' || kind === 'mini-missile') secondary = true;
  const wall = source >= WALL;
  const stats = wall ? run.turretStats[source - WALL]! : secondary ? weaponStats(run.build, kind === 'blade' ? 'buzz-blade' : 'seeker-missiles', 1) : statsOf(run, source, rank);
  if (!wall && !secondary && !piece) amount = shotDamage(run, source, stats, amount);
  if (!wall && !piece && kind !== 'bounce') run.emit({ tick, kind: 'fire', slot: source, weapon: weapons[source]!.weapon, target: e.id[enemy] ?? 0 });
  if (p.count === p.capacity) {
    let newest = -1;
    for (let j = 0; j < p.count; j++) {
      if ((wall || p.source[j]! >= WALL) && p.source[j] !== source) continue;
      // These hit several machines, so they cannot take over a shot.
      const kind = PROJECTILE_KINDS[p.kind[j]!]!;
      if (!SEVERAL.has(kind) && (newest < 0 || p.id[j]! > p.id[newest]!)) newest = j;
    }
    if (newest >= 0) p.damage[newest]! += amount * lives / Math.max(1, run.combat.lives[newest]!);
    return;
  }
  if (!wall && kind === 'slug' && run.slugs) run.slugs.fired++;
  const i = p.count++;
  const speed = kind === 'drone' ? COMBAT.droneSpeed : stats.speed! * (!wall && (kind === 'missile' || kind === 'queen') ? SWARM.slow : 1);
  p.id[i] = run.nextId++;
  p.kind[i] = PROJECTILE_KINDS.indexOf(kind);
  p.source[i] = source;
  p.secondary[i] = Number(secondary);
  p.rank[i] = rank;
  p.idle[i] = p.age[i] = p.last[i] = p.size[i] = 0;
  run.combat.lives[i] = lives;
  p.damage[i] = amount;
  p.x[i] = p.prevX[i] = x;
  p.y[i] = p.prevY[i] = y;
  p.target[i] = e.id[enemy] ?? 0;
  p.targetSlot[i] = Math.max(0, enemy);
  p.aimX[i] = e.x[enemy] ?? x;
  p.aimY[i] = e.y[enemy] ?? y;
  const directed = dirX !== 0 || dirY !== 0;
  const dx = directed ? dirX : p.aimX[i]! - x, dy = directed ? dirY : p.aimY[i]! - y;
  const scale = speed / Math.max(1, Math.sqrt(dx * dx + dy * dy));
  p.vx[i] = dx * scale;
  p.vy[i] = dy * scale;
  if (kind === 'boulder' || kind === 'ring' || kind === 'wave') run.combat.progress.blades[p.id[i]!] = { age: 0, turn: 0, dx: 0, dy: 0, hit: {} };
  missile(run, i, kind);
  if (!source && !secondary && !piece && kind !== 'bounce') opposite(run, amount, dx, dy);
  if (kind === 'blade') run.combat.progress.blades[p.id[i]!] = throwBlade(p.vx[i]!, p.vy[i]!, stats);
}

export function launchFromRack(run: Battle, source: number, enemy: number, damage: number, index: number, free = false) {
  // The gun in the hand fires from its muzzle. Everything else leaves the shoulder.
  const rack = source === 0 && !free ? TUNING.gun : TUNING.racks[index % TUNING.racks.length]!;
  const weapon = run.state.weapons[source]!;
  const kind = free ? 'missile' : weapon.weapon === 'siege-rocket' ? 'rocket'
    : weapon.weapon === 'gravity-charge' ? 'charge' : 'missile';
  // More than one from the same muzzle would hide behind each other, so the others start at an angle and turn in.
  const fan = source === 0 && !free ? Math.ceil(index / 2) * (index % 2 ? 1 : -1) * COMBAT.rocketSpread : 0;
  const { enemies: e } = run.state, dx = fan ? e.x[enemy]! - rack.x : 0, dy = fan ? e.y[enemy]! - rack.y : 0;
  launch(run, source, kind, enemy, damage, free ? 1 : weapon.rank, rack.x, rack.y, free, 1, dx - dy * fan, dy + dx * fan);
}

// Skills and hooks may fire before the first enemy is visible.
export function salvo(run: Battle, count: number, amount: number, drone = false, lives = 1, wide = false, source = 0) {
  const e = run.state.enemies;
  run.selected.fill(0, 0, e.count);
  for (let j = 0; j < count; j++) {
    let i = target(run, seekers, run.selected);
    if (i < 0 && j) {
      run.selected.fill(0, 0, e.count);
      i = target(run, seekers);
    }
    if (i >= 0) run.selected[i] = 1;
    const rack = TUNING.racks[j % TUNING.racks.length]!;
    const x = wide ? (j + 0.5) * FIELD_W / count : rack.x;
    launch(run, source, drone ? 'drone' : 'missile', i, amount, 1, x, rack.y, true, lives);
  }
}
