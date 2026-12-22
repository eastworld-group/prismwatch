import type { Colour, FusionColour } from '../../contracts';
import { COMBAT, ELITE, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { damage } from './damage';
import { statsOf, type Stats } from './state';
import { chill, refreshSlow, setAlight } from './statuses';
import { definitions, radii } from './targeting';

const { cyan, magenta } = TUNING.fusion;

export function fused(run: Battle, colour: FusionColour) {
  const { skill, fusions } = run.state;
  return fusions.includes(colour) || (skill.id === 'eclipse' && skill.active > 0);
}

function slow(run: Battle, i: number) {
  run.state.enemies.cyanUntil[i] = run.state.tick + Math.ceil(cyan.slowTicks * run.build.stats['slow-time']);
  refreshSlow(run, i);
}

// Collect bodies on the ray in distance order, breaking ties by stable entity id.
export function trace(run: Battle, x: number, y: number, dx: number, dy: number, limit: number, includeOrigin = false) {
  const { line } = run.combat;
  const e = run.state.enemies;
  const lengthSquared = dx * dx + dy * dy;
  let count = 0;
  for (let i = 0; i < e.count; i++) {
    if (e.hp[i]! <= 0 || e.y[i]! < 0) continue;
    const ox = e.x[i]! - x, oy = e.y[i]! - y;
    const forward = ox * dx + oy * dy;
    if (forward < 0 || (!includeOrigin && forward === 0)) continue;
    const cross = ox * dy - oy * dx;
    const radius = radii[e.kind[i]!]! * (e.elite[i] ? ELITE.radius : 1);
    if (cross * cross > radius * radius * lengthSquared) continue;
    let j = count;
    while (j > 0) {
      const prev = line[j - 1]!;
      const distance = (e.x[prev]! - x) * dx + (e.y[prev]! - y) * dy;
      if (distance < forward || (distance === forward && e.id[prev]! < e.id[i]!)) break;
      if (j < limit) line[j] = prev;
      j--;
    }
    if (j < limit) line[j] = i;
    count = Math.min(limit, count + 1);
  }
  return count;
}

export function jump(run: Battle, source: number, x: number, y: number, first: number, amount: number,
  jumps: number, range: number, colour: Colour | FusionColour, stats?: Stats) {
  const { grid, combat: { chained } } = run;
  const { enemies: e, tick } = run.state;
  chained.fill(0, 0, e.count);
  if (first >= 0) chained[first] = 1;
  for (let n = 0; n < jumps; n++) {
    const count = grid.circle(x, y, range);
    let best = -1, nearest = Infinity;
    for (let j = 0; j < count; j++) {
      const i = grid.matches[j]!;
      if (chained[i]) continue;
      const dx = e.x[i]! - x, dy = e.y[i]! - y;
      const distance = dx * dx + dy * dy;
      if (distance < nearest || (distance === nearest && e.id[i]! < e.id[best]!)) {
        best = i;
        nearest = distance;
      }
    }
    if (best < 0) break;
    chained[best] = 1;
    const from = { x, y };
    x = e.x[best]!;
    y = e.y[best]!;
    run.emit({ tick, kind: 'arc', from, to: { x, y }, rail: false, colour });
    damage(run, source, best, amount, true, colour === 'magenta' ? colour : undefined);
    if (stats) chill(run, source, best, stats);
  }
}

export function directHit(run: Battle, source: number, i: number, base: number, stats = statsOf(run, source)) {
  const e = run.state.enemies;
  const x = e.x[i]!, y = e.y[i]!;
  damage(run, source, i, base, false);
  chill(run, source, i, stats);
  if (stats.burnDps && (!stats.splash || stats.dps)) setAlight(run, source, i, stats);
  const cold = fused(run, 'cyan');
  if (cold) slow(run, i);
  if (cold || stats.pierce) {
    const count = trace(run, x, y, x - TUNING.gun.x, y - TUNING.gun.y, Math.max(cold ? 1 : 0, stats.pierce ?? 0));
    for (let j = 0; j < count; j++) {
      const next = run.combat.line[j]!;
      if (cold && !j) {
        damage(run, source, next, base * cyan.pierceShare, true, 'cyan');
        slow(run, next);
      }
      if (j < (stats.pierce ?? 0)) {
        damage(run, source, next, base, true);
        chill(run, source, next, stats);
      }
    }
  }
  if (stats.jumps) jump(run, source, x, y, i, base * (stats.jumpShare ?? COMBAT.jumpShare),
    stats.jumps, stats.jumpRange ?? COMBAT.jumpRange, definitions.get(run.state.weapons[source]!.weapon)!.colour, stats);
  if (fused(run, 'magenta')) jump(run, source, x, y, i, base * magenta.damageShare, magenta.jumps, magenta.range, 'magenta');
}
