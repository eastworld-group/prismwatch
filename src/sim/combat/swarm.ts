import type { WeaponState } from '../../contracts';
import { PROJECTILE_KINDS } from '../../contracts';
import { SWARM, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { strength } from './damage';
import { launch } from './launch';
import { WALL, type Stats } from './state';
import { seekers, target } from './targeting';

/** What waits in a launcher. Part of `progress`, so a replay knows it. */
export interface Rack { left: number; total: number; queens: number; wait: number }

/** Damage on its way to each machine, so that no two missiles waste themselves on one that is as good as gone. */
function onTheWay(run: Battle) {
  const { reserve } = run.combat, { projectiles: p, tick } = run.state;
  if (reserve.tick === tick) return reserve.by;
  reserve.tick = tick;
  reserve.by.clear();
  for (let i = 0; i < p.count; i++) {
    const kind = PROJECTILE_KINDS[p.kind[i]!];
    if (p.source[i]! >= WALL || !p.target[i] || (kind !== 'missile' && kind !== 'queen')) continue;
    reserve.by.set(p.target[i]!, (reserve.by.get(p.target[i]!) ?? 0) + p.damage[i]! * strength(run, p.source[i]!));
  }
  return reserve.by;
}

/** The most urgent machine that does not have enough coming already. If all have, the most urgent one. */
export function prey(run: Battle, source: number, amount: number): number {
  const { enemies: e } = run.state, by = onTheWay(run), { taken } = run.combat;
  let some = false;
  for (let i = 0; i < e.count; i++) {
    const enough = by.size > 0 && (by.get(e.id[i]!) ?? 0) >= e.hp[i]! + e.shield[i]!;
    taken[i] = Number(enough);
    some ||= enough;
  }
  let i = target(run, seekers, some ? taken : undefined);
  if (i < 0 && some) i = target(run, seekers);
  if (i >= 0) by.set(e.id[i]!, (by.get(e.id[i]!) ?? 0) + amount * strength(run, source));
  return i;
}

function fire(run: Battle, slot: number, w: WeaponState, stats: Stats, rack: Rack) {
  const { enemies: e, aim } = run.state, main = slot === 0;
  const k = rack.total - rack.left--, big = rack.left < rack.queens;
  const amount = stats.damage! * (big ? SWARM.queen.damage : 1);
  const i = prey(run, slot, amount);
  if (i >= 0 && !w.targets.includes(e.id[i]!)) w.targets.push(e.id[i]!);
  const from = main ? TUNING.gun : TUNING.racks[k % TUNING.racks.length]!;
  let dx = main ? aim.x - from.x : i < 0 ? 0 : e.x[i]! - from.x, dy = main ? aim.y - from.y : i < 0 ? -1 : e.y[i]! - from.y;
  // Something beside him must not send them into the ground.
  if (dy > -1) { dx = 0; dy = -1; }
  const step = (k >> 1) % SWARM.steps / (SWARM.steps - 1);
  const fan = big ? 0 : (k % 2 ? 1 : -1) * (SWARM.near + (SWARM.far - SWARM.near) * step);
  launch(run, slot, big ? 'queen' : 'missile', i, amount, w.rank, from.x, from.y, false, 1, dx - dy * fan, dy + dx * fan);
}

export function swarm(run: Battle, slot: number, w: WeaponState, stats: Stats, count: number, rate: number) {
  const { racks } = run.combat.progress, rack = racks[slot] ??= { left: 0, total: 0, queens: 0, wait: 0 };
  if (w.cooldown > 0) w.cooldown -= rate;
  // It holds its fire until there is something to hunt.
  if (w.cooldown <= 0) {
    if (target(run, seekers) < 0) w.cooldown = 0;
    else {
      rack.total = rack.left = Math.min(rack.left + count, 4 * count);
      rack.queens = stats.queens ?? 0;
      rack.wait = 0;
      w.targets.length = 0;
      w.cooldown += stats.cooldown!;
    }
  }
  if (!rack.left || --rack.wait > 0) return;
  rack.wait = SWARM.every;
  for (let n = Math.ceil(rack.total / SWARM.within); n > 0 && rack.left; n--) fire(run, slot, w, stats, rack);
}
