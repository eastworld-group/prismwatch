import { describe, expect, it } from 'vitest';
import { FIELD_H, FIELD_W, SETS, type GunBuild, type ItemTier, type Marvel, type SetId } from '../../contracts';
import { gunWeapon, ITEMS, LEGENDS, powersOf, SET_DEFS, TUNING } from '../../data';
import { applyEffect } from '../build';
import type { Battle } from '../core/battle';
import { addEnemy, arena } from '../core/fixtures';
import { spawnEnemy } from '../core/spawning';
import { step } from '../core/step';
import { launch } from './launch';
import { blastOff, breakRock, crater, crown, legends } from './legends';
import { flyProjectiles } from './projectiles';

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

describe('what a second look found', () => {
  const field = (weapon: Parameters<typeof arena>[0], set: SetId, build: 0 | 1, tier: 0 | 1 = 0) => {
    const run = arena(weapon);
    for (const p of powersOf({ set, slot: 'gun', build }, (8 + tier) as ItemTier)) applyEffect(run.build, p.effect);
    run.state.weapons[0]!.cooldown = 1e9;
    return run;
  };

  it('breaks rocks into pieces that are no new shots: no second critical hit, none used up', () => {
    const run = field('siege-rocket', 'rook', 1), { projectiles: p } = run.state;
    applyEffect(run.build, { kind: 'behaviour', hook: 'tenth-shot', params: { every: 2, multiplier: 10 } });
    run.shotCount = 1;
    launch(run, 0, 'boulder', -1, 100, 1, 270, 500, false, 1, 0, -1);
    expect(p.damage[0]).toBe(1000);
    const events = run.events.length;
    breakRock(run, 0, 100);
    breakRock(run, 0, 72);
    expect(p.count).toBe(3);
    // The shares of the pieces and of what is left add up to less than one rock and a half, never to ten.
    for (let i = 0; i < 3; i++) expect(p.damage[i]).toBeLessThan(1000);
    expect(run.shotCount).toBe(2);
    expect(run.events.slice(events).filter(e => e.kind === 'fire')).toEqual([]);
    for (let i = 1; i < 3; i++) expect(p.size[i]).toBeGreaterThan(0);
  });

  it('gives a new machine all its armour, whoever had its place before', () => {
    const run = arena(), i = addEnemy(run, 100, 100);
    run.state.enemies.shaken[i] = 1;
    run.removeEnemy(i);
    expect(run.state.enemies.shaken[spawnEnemy(run, 0, 100, 100)]).toBe(0);
  });

  it.each([['sonic-horn', 'cosmo', 'dance'], ['cryo-beam', 'isla', 'palace']] as const)('%s lets go of a machine that has left the field meanwhile', (weapon, set, kind) => {
    const run = field(weapon, set, 1), { enemies: e } = run.state, y = kind === 'palace' ? LEGENDS.isla[1].effect[0]! : null;
    const wall = y?.kind === 'behaviour' ? y.params.y! : 400, i = addEnemy(run, 200, wall, 1e6, 'hulk');
    e.y[i] = e.prevY[i] = wall - 24;
    if (kind === 'dance') run.combat.progress.clocks['legend-dance'] = 1e6; else run.combat.progress.clocks['legend-palace'] = 1e6;
    if (kind === 'dance') blastOff(run);
    // The third tick: held, but not yet cooled by the wall.
    for (let t = 0; t < 40 && e.slow[i] !== 0; t++) { legends(run); run.state.tick++; }
    expect(e.slow[i]).toBe(0);
    e.cryoUntil[i] = 0;
    // A push throws it off the top.
    e.y[i] = e.prevY[i] = -40;
    legends(run);
    expect(e.slow[i]).toBe(1);
    expect(run.combat.progress.stopped).toEqual([]);
  });

  it('keeps a frozen machine frozen when the dance is over', () => {
    const run = field('sonic-horn', 'cosmo', 1), { enemies: e } = run.state, i = addEnemy(run, 200, 300, 1e6);
    run.combat.progress.clocks['legend-dance'] = 1e6;
    blastOff(run);
    legends(run);
    e.frozenUntil[i] = 500;
    run.combat.progress.marvels.length = 0;
    legends(run);
    expect(e.slow[i]).toBe(0);
  });

  it('has four craters at most, and every one of them finishes its eruptions', () => {
    for (const tier of [0, 1] as const) {
      const run = field('siege-rocket', 'rook', 0, tier), { marvels } = run.combat.progress, born = new Map<number, number>(), power = LEGENDS.rook[0].effect[tier]!;
      const { most, bursts } = power.kind === 'behaviour' ? power.params : {};
      addEnemy(run, 100, 100, 1e9);
      for (let n = 0; n < 6; n++) crater(run, 60 + n * 60, 300);
      expect(marvels).toHaveLength(most!);
      for (let t = 0; t < 400; t++) {
        const from = run.events.length;
        crater(run, 300, 400);
        const now = run.combat.progress.marvels.filter(m => m.kind === 'geyser' && m.left > 0);
        expect(now.length).toBeLessThanOrEqual(most!);
        const ids = new Map(now.map(m => [`${m.x}:${m.y}`, m.id]));
        legends(run);
        run.state.tick++;
        for (const e of run.events.slice(from)) if (e.kind === 'splash') { const id = ids.get(`${e.x}:${e.y}`); if (id !== undefined) born.set(id, (born.get(id) ?? 0) + 1); }
      }
      const done = [...born].filter(([id]) => !run.combat.progress.marvels.some(m => m.id === id));
      expect(done.length).toBeGreaterThanOrEqual(most!);
      // The ones that share a spot count together, so only the first four are looked at one by one.
      for (const [, n] of done.slice(0, 4)) expect(n).toBe(bursts);
    }
  });

  it('hurts both machines that bump into each other in the dance, whoever comes first', () => {
    const power = LEGENDS.cosmo[1].effect[0]!, { reach, sway, beat } = (power.kind === 'behaviour' ? power.params : {}) as Record<string, number>;
    for (const swap of [false, true]) {
      const run = field('sonic-horn', 'cosmo', 1), { enemies: e } = run.state;
      run.combat.progress.clocks['legend-dance'] = 1e6;
      const a = addEnemy(run, 0, 300, 1e6), b = addEnemy(run, 0, 300, 1e6);
      blastOff(run);
      const m = run.combat.progress.marvels[0]!;
      m.age = 2 * beat! - 1;
      // Too far apart before this step, and near enough after it.
      const step = e.id[a]! % 2 ? 1 : -1, gap = reach! + sway!;
      expect(e.id[b]! % 2).not.toBe(e.id[a]! % 2);
      e.x[a] = 270 - step * gap / 2;
      e.x[b] = 270 + step * gap / 2;
      if (swap) for (const column of [e.x, e.id]) [column[a], column[b]] = [column[b]!, column[a]!];
      legends(run);
      expect(Math.abs(e.x[a]! - e.x[b]!)).toBeLessThan(reach!);
      expect(e.hp[a]).toBeLessThan(1e6);
      expect(e.hp[b]).toBe(e.hp[a]);
    }
  });

  it('decides about a crown at the first machine, and never sets one down in empty air', () => {
    const run = field('ray-gun', 'cosmo', 0), { projectiles: p } = run.state;
    crown(run, 100, 100, 50);
    addEnemy(run, gun.x, 600, 1e6);
    run.grid.rebuild();
    launch(run, 0, 'ring', 0, 10, 1, gun.x, gun.y, false, 1, 0, -1);
    run.combat.progress.blades[p.id[0]!]!.broken = 1;
    while (p.count && p.y[0]! > 500) flyProjectiles(run);
    expect(p.count).toBe(1);
    // Now there is room again, but its chance is gone.
    run.combat.progress.marvels.length = 0;
    while (p.count) flyProjectiles(run);
    expect(run.combat.progress.marvels).toHaveLength(0);
  });

  it('forgets a machine that fell out of a black hole once it is gone', () => {
    const run = arena(), i = addEnemy(run, 100, 100), id = run.state.enemies.id[i]!;
    run.combat.progress.vanished.add(id).add(999);
    run.removeEnemy(i);
    expect([...run.combat.progress.vanished]).toEqual([999]);
  });
});
