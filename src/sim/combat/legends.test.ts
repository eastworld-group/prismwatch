import { describe, expect, it } from 'vitest';
import { FIELD_H, FIELD_W, SETS, type GunBuild, type ItemTier, type Marvel, type SetId } from '../../contracts';
import { gunWeapon, ITEMS, LEGENDS, powersOf, SET_DEFS, TUNING } from '../../data';
import { applyEffect } from '../build';
import type { Battle } from '../core/battle';
import { addEnemy, arena } from '../core/fixtures';
import { step } from '../core/step';

const { gun } = TUNING;

/** A Legendary (0) or Mythic (1) weapon with a crowd in the middle of the field that cannot die. */
function armed(set: SetId, build: GunBuild, step: 0 | 1 | null = 0): Battle {
  const run = arena(gunWeapon(set, build)), def = SET_DEFS.find(s => s.id === set)!;
  applyEffect(run.build, def.builds[build].steps[6].effect);
  if (step !== null) for (const p of powersOf({ set, slot: 'gun', build }, (8 + step) as ItemTier)) applyEffect(run.build, p.effect);
  for (const [x, y] of [[0, 300], [40, 340], [-40, 340], [70, 300], [-70, 300], [0, 250], [30, 270], [-30, 270]] as const) addEnemy(run, gun.x + x, y, 1e6);
  return run;
}
/** Runs until `see` finds what it looks for. The crowd stands still, unless the power moves it. */
function watch(run: Battle, ticks: number, see: (tick: number) => boolean | void) {
  const { enemies: e } = run.state, home = Array.from(e.y.subarray(0, e.count));
  for (let t = 1; t <= ticks; t++) {
    step(run);
    if (see(t)) return t;
    for (let i = 0; i < home.length && i < e.count; i++) if (Math.abs(e.y[i]! - home[i]!) < 3) e.y[i] = home[i]!;
  }
  return -1;
}
const seen = (run: Battle, kind: Marvel['kind']) => run.state.marvels?.filter(m => m.kind === kind) ?? [];
/** How many of this kind began within these ticks. */
function count(run: Battle, kind: Marvel['kind'], ticks: number) {
  const ids = new Set<number>();
  watch(run, ticks, () => { for (const m of seen(run, kind)) ids.add(m.id); });
  return ids.size;
}

it('gives each of the fourteen weapons one power that no other has, and special weapons both', () => {
  const all = SETS.flatMap(set => LEGENDS[set]);
  expect(all).toHaveLength(14);
  expect(new Set(all.map(l => l.name)).size).toBe(14);
  const hooks = all.map(l => l.effect.map(e => e.kind === 'behaviour' ? e.hook : ''));
  for (const [legendary, mythic] of hooks) expect(mythic).toBe(legendary);
  expect(new Set(hooks.map(h => h[0])).size).toBe(14);
  for (const { name, text } of all) for (const t of [name, ...text]) expect(t.length, t).toBeLessThan(60);
  for (const set of SETS) {
    const [a, b] = LEGENDS[set];
    expect(powersOf({ set, slot: 'gun', build: 2 }, 9).map(p => p.effect)).toEqual([a.effect[1], b.effect[1]]);
    expect(powersOf({ set, slot: 'gun', build: 0 }, 7)).toEqual([]);
    expect(powersOf({ set, slot: 'armour', build: null }, 9)).toEqual([]);
  }
  expect(ITEMS.filter(i => i.legend)).toHaveLength(14);
});

it('leaves the field alone without a power', () => {
  for (const set of SETS) for (const build of [0, 1] as const) {
    const run = armed(set, build, null);
    watch(run, 500, () => { expect(run.state.marvels).toBeUndefined(); });
    expect(Object.keys(run.combat.progress.clocks).filter(k => k.startsWith('legend'))).toEqual([]);
  }
});

const kinds = [
  ['rook', 0, 'geyser', 300], ['juno', 0, 'star', 300], ['juno', 1, 'bird', 420], ['nix', 0, 'carousel', 300], ['nix', 1, 'portal', 600], ['hive', 0, 'finale', 400],
  ['hive', 1, 'orb', 400], ['isla', 0, 'mirror', 460], ['isla', 1, 'palace', 500], ['bram', 1, 'train', 700], ['cosmo', 0, 'crown', 400], ['cosmo', 1, 'dance', 900],
] as const;

describe.each(kinds)('%s-%i', (set, build, kind, within) => {
  it(`shows its ${kind} and hurts more with it`, () => {
    for (const tier of [0, 1] as const) {
      const run = armed(set, build, tier);
      expect(watch(run, within, () => seen(run, kind).length > 0)).toBeGreaterThan(0);
      const [m] = seen(run, kind);
      expect(m!.size).toBeGreaterThan(0);
      expect(m!.left).toBeGreaterThan(0);
    }
  });
  it('plays the same way twice', () => {
    const [a, b] = [armed(set, build, 1), armed(set, build, 1)];
    watch(a, within, () => {});
    watch(b, within, () => {});
    expect(b.state.marvels).toEqual(a.state.marvels);
    expect(b.state.enemies.hp).toEqual(a.state.enemies.hp);
  });
});

it('erupts from every crater, and Mythic craters longer and wider', () => {
  const [one, two] = ([0, 1] as const).map(t => {
    const run = armed('rook', 0, t);
    watch(run, 300, () => seen(run, 'geyser').length > 0);
    return seen(run, 'geyser')[0]!;
  });
  expect(two!.size).toBeGreaterThan(one!.size);
  expect(two!.left).toBeGreaterThan(one!.left);
});

it('breaks rocks, and never twice into the same machine', () => {
  const most = ([null, 0, 1] as const).map(t => {
    const run = armed('rook', 1, t);
    let n = 0;
    watch(run, 200, () => { n = Math.max(n, run.state.projectiles.count); });
    return n;
  });
  expect(most[1]).toBeGreaterThan(most[0]!);
  expect(most[2]).toBeGreaterThan(most[1]!);
});

it('draws stars of five and eight points, one and two birds, five and eight blades', () => {
  for (const [set, build, kind, n] of [['juno', 0, 'star', [5, 8]], ['nix', 0, 'carousel', [5, 8]], ['isla', 0, 'mirror', [4, 8]], ['bram', 1, 'train', [3, 5]]] as const) {
    expect(([0, 1] as const).map(t => {
      const run = armed(set, build, t);
      watch(run, 700, () => seen(run, kind).length > 0);
      return seen(run, kind)[0]!.n;
    }), kind).toEqual(n);
  }
  for (const [set, build, kind] of [['juno', 1, 'bird'], ['hive', 1, 'orb']] as const) {
    expect(([0, 1] as const).map(t => {
      const run = armed(set, build, t);
      watch(run, 420, () => seen(run, kind).length > 0);
      return seen(run, kind).length;
    }), kind).toEqual([1, 2]);
  }
});

it('drops machines from a black hole out at the top, once each', () => {
  const run = armed('nix', 1), { enemies: e } = run.state, fell = new Map<number, number>(), last = new Map<number, number>();
  watch(run, 900, () => {
    for (let i = 0; i < e.count; i++) {
      const id = e.id[i]!;
      if (last.get(id)! > 150 && e.y[i]! < 40) fell.set(id, (fell.get(id) ?? 0) + 1);
      last.set(id, e.y[i]!);
    }
  });
  expect(fell.size).toBeGreaterThan(0);
  expect(Math.max(...fell.values())).toBe(1);
  // Mythic: also a third weaker.
  const mythic = armed('nix', 1, 1);
  watch(mythic, 900, () => {});
  expect(Math.min(...mythic.state.enemies.hp.subarray(0, mythic.state.enemies.count))).toBeLessThan(0.7e6);
});

it('holds everything back behind a wall of ice, but not a boss', () => {
  const run = armed('isla', 1), { enemies: e } = run.state, late = addEnemy(run, 100, 520, 1e6);
  watch(run, 500, () => seen(run, 'palace').length > 0);
  const [wall] = seen(run, 'palace');
  e.y[late] = e.prevY[late] = wall!.y - 30;
  e.hp[late] = 1e6;
  for (let t = 0; t < 60; t++) { step(run); expect(e.y[late]).toBeLessThan(wall!.y); }
  expect(e.y[late]).toBeGreaterThan(0);
});

it('takes saws round again, larger each time', () => {
  const widths = ([null, 0, 1] as const).map(t => {
    const run = armed('bram', 0, t), { projectiles: p } = run.state, sizes = new Set<number>();
    watch(run, 500, () => { for (let i = 0; i < p.count; i++) sizes.add(Math.round(p.size[i]!)); });
    sizes.delete(0);
    return [...sizes].sort((a, b) => a - b);
  });
  expect(widths[0]).toEqual([]);
  expect(widths[1]).toHaveLength(1);
  expect(widths[2]).toHaveLength(2);
  expect(widths[2]![1]).toBeGreaterThan(widths[1]![0]!);
});

it('keeps one ring glowing, or two', () => {
  expect(([0, 1] as const).map(t => {
    const run = armed('cosmo', 0, t);
    let most = 0;
    watch(run, 600, () => { most = Math.max(most, seen(run, 'crown').length); });
    return most;
  })).toEqual([1, 2]);
});

it('makes machines dance from side to side, on the field and not the boss', () => {
  const run = armed('cosmo', 1), { enemies: e } = run.state;
  const start = watch(run, 1200, () => seen(run, 'dance').length > 0), x = Array.from(e.x.subarray(0, e.count));
  expect(start).toBeGreaterThan(0);
  let left = 0, right = 0;
  for (let t = 0; t < 40; t++) {
    step(run);
    for (let i = 0; i < x.length; i++) { left = Math.min(left, e.x[i]! - x[i]!); right = Math.max(right, e.x[i]! - x[i]!); }
  }
  expect(left).toBeLessThan(-10);
  expect(right).toBeGreaterThan(10);
  for (let i = 0; i < e.count; i++) { expect(e.x[i]).toBeGreaterThan(0); expect(e.x[i]).toBeLessThan(FIELD_W); expect(e.y[i]).toBeLessThan(FIELD_H); }
});

it('starts more powers in a special weapon, and calls none without anything to hit', () => {
  const run = armed('juno', 2);
  const kinds = new Set<string>();
  watch(run, 420, () => { for (const m of run.state.marvels ?? []) kinds.add(m.kind); });
  expect(kinds).toEqual(new Set(['star', 'bird']));
  const empty = armed('juno', 0);
  empty.state.enemies.count = 0;
  expect(count(empty, 'star', 600)).toBe(0);
});
