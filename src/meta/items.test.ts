import { describe, expect, it } from 'vitest';
import { SETS, SLOTS, WAYS, type ItemKey, type ItemSlot, type ItemTier, type Save, type SetId } from '../contracts';
import { CRATES, FORMS, HERO, itemKey, lessonOf, PAIRS, SET_DEFS, SIDE_POWER, STAGES, SURE, WAY_DEFS } from '../data';
import { outfit, power } from './config';
import { tierOf } from './items';
import { apply, runConfig } from './index';
import { infoFor } from './info';
import { bySlot } from './progression';
import { openCrate } from './rewards';
import { clean, newSave } from './save';

const options = { stage: 1, endless: false, seed: 1 };
function bag(bag: Save['bag'], worn: Partial<Save['worn']> = {}): Save {
  const s = newSave();
  return { ...s, runs: 15, way: 'missile', bag, worn: { ...s.worn, ...worn } };
}
function full(set: SetId, tier: ItemTier) {
  return Object.fromEntries(SLOTS.map(slot => [itemKey(set, slot, tier), 1]));
}

describe('crates', () => {
  it.each([0, 1, 2, 3, 4, 5].flatMap(level => (['prime', 'salvage'] as const).map(crate => [crate, level] as const)))('matches %s odds at chest level %i over 20,000 openings before pity', (crate, level) => {
    const n = 20000, def = CRATES[crate], odds = def.odds[level]!, counts = odds.map(() => 0);
    const s = { ...newSave(), stagesWon: STAGES.slice(0, level * 5).map(d => d.id), crates: { prime: 1, salvage: 1 } };
    for (let opened = 0; opened < n; opened++) {
      const { drops } = openCrate({ ...s, opened }, crate)!;
      for (const key of drops) counts[tierOf(key) - 1]!++;
    }
    expect(counts.reduce((a, b) => a + b)).toBe(n * def.pieces);
    expect(infoFor(s).chests).toMatchObject({ level: level + 1, better: level < 5 ? level * 5 + 5 : null });
    odds.forEach((chance, i) => {
      const percent = 100 * counts[i]! / (n * def.pieces);
      if (!chance) expect(percent).toBe(0);
      else expect(Math.abs(percent - chance)).toBeLessThan(0.8);
    });
  });

  it('repeats the same drops, equips empty slots immediately and never goes past pity', () => {
    const pity = CRATES.prime.pity!;
    let s = { ...newSave(), crates: { prime: 500, salvage: 1 } };
    const first = openCrate(s, 'prime')!;
    expect(first).toEqual(openCrate(s, 'prime'));
    expect(Object.values(first.save.worn)).toContain(first.drops[0]);
    let forced = 0;
    while (s.crates.prime > 0) {
      const out = openCrate(s, 'prime')!, epic = out.drops.some(k => tierOf(k) >= SURE[0]!);
      expect(out.save.sinceEpic).toBe(epic ? 0 : s.sinceEpic + 1);
      if (s.sinceEpic === pity - 1) { forced++; expect(epic).toBe(true); }
      s = out.save;
    }
    expect(forced).toBeGreaterThan(0);
    expect(openCrate(s, 'salvage')!.save.sinceEpic).toBe(s.sinceEpic);
  });
});

it('offers the three paths once after two runs and keeps guns out of early chests', () => {
  const action = { kind: 'choose-way', way: 'laser' } as const;
  const s: Save = { ...newSave(), runs: 2, crates: { prime: 1, salvage: 1 }, bag: { 'bram-pack:1': 2, 'bram-core:1': 1 }, worn: { ...newSave().worn, pack: 'bram-pack:1' } };
  expect(apply(newSave(), action)).toBeNull();
  expect(apply(s, { ...action, way: 'ghost' as 'laser' })).toBeNull();
  expect(infoFor(s).road).toMatchObject({ way: null, set: null, name: 'Scrap Rusty' });
  for (let opened = 0; opened < 100; opened++) {
    const chest = openCrate({ ...s, opened }, 'prime')!;
    expect(chest.drops.every(k => !k.includes('-gun:'))).toBe(true);
  }
  const armed = apply(s, action)!;
  expect(armed).toMatchObject({ goal: 'isla', way: 'laser', worn: { gun: 'juno-gun:1', pack: 'juno-pack:1' }, bag: { 'juno-gun:1': 1, 'juno-pack:1': 2, 'bram-core:1': 1 } });
  expect(infoFor(armed).road).toMatchObject({ way: 'laser', set: 'juno', name: 'Laser Rusty' });
  expect(apply(armed, action)).toBeNull();
  for (let opened = 0; opened < 100; opened++)
    for (const key of openCrate({ ...armed, opened }, 'prime')!.drops) if (/-(gun|pack):/.test(key)) expect(key).toMatch(/^juno/);
  expect(apply(armed, { kind: 'wear', item: 'juno-gun:1', slot: 'core' })).toBeNull();
  expect(apply(armed, { kind: 'wear', item: 'juno-core:1', slot: 'core' })).toBeNull();
  const empty = apply(armed, { kind: 'wear', item: null, slot: 'gun' })!;
  expect(runConfig(empty, options)).toMatchObject({ robot: 'rusty', gunTier: 0, loadout: ['popgun', 'scorch-jet'] });
});

describe('merging', () => {
  it('makes the set being collected, uses spares first, and wears the result when a worn item was needed', () => {
    const a = 'juno-helmet:2', b = 'bram-helmet:2', c = 'nix-helmet:2';
    const s = bag({ [a]: 1, [b]: 3, [c]: 1 }, { helmet: c });
    const out = apply(s, { kind: 'merge', item: a })!;
    expect(out.bag).toEqual({ [b]: 1, [c]: 1, 'hive-helmet:3': 1 });
    expect(out.worn.helmet).toBe(c);
    expect(infoFor(out).slots.helmet.better).toBe('hive-helmet:3');
    expect(apply(out, { kind: 'merge', item: a })).toBeNull();
    const small = bag({ [a]: 1, [b]: 1, [c]: 1 }, { helmet: c });
    expect(apply(small, { kind: 'merge', item: a })).toMatchObject({ bag: { 'hive-helmet:3': 1 }, worn: { helmet: 'hive-helmet:3' } });
  });

  it('merges everything in one press, up to SSS, and wears what is better', () => {
    const s = bag({ 'rook-core:2': 2, 'isla-core:2': 1, 'bram-core:2': 1, 'rook-gun:1': 3, 'juno-glove:5': 9, 'hive-helmet:7': 3 },
      { core: 'isla-core:2', gun: 'rook-gun:1' });
    const preview = infoFor(s);
    expect(preview.merges).toBe(6);
    expect(preview.bag[0]).toMatchObject({ item: 'hive-helmet:7', merges: false });
    const out = apply(s, { kind: 'merge-all' })!;
    expect(out.counts.merges).toBe(preview.merges);
    expect(out.bag['hive-core:3']).toBe(1);
    expect(Object.entries(out.bag).filter(([key]) => key.includes('core')).reduce((n, [, count]) => n + count, 0)).toBe(2);
    expect(out.bag).toMatchObject({ 'rook-gun:2': 1, 'hive-glove:7': 1, 'hive-helmet:7': 3 });
    expect(out.worn).toMatchObject({ core: 'hive-core:3', gun: 'rook-gun:2', glove: 'hive-glove:7' });
    expect(infoFor(out).merges).toBe(0);
    expect(apply(out, { kind: 'merge-all' })).toBeNull();
  });

  it('never swaps equal tiers, so a set bonus stays', () => {
    const s = { ...bag({ 'nix-core:2': 1, 'isla-core:2': 1, 'nix-glove:1': 3 }, { core: 'nix-core:2' }), goal: 'isla' } as Save;
    expect(apply(s, { kind: 'merge-all' })!.worn.core).toBe('nix-core:2');
    expect(apply(s, { kind: 'wear-best' })?.worn.core ?? s.worn.core).toBe('nix-core:2');
  });
});

describe('robots and runs', () => {
  it('builds from owned gear with any weapon and backpack, up to the weakest slot, and keeps everything', () => {
    const build = { kind: 'build-hero', set: 'hive' } as const;
    const gear = (set: SetId, tier: ItemTier) => ({ ...full('rook', tier), ...full(set, tier) });
    const partial = bag({ ...gear('hive', 5), 'hive-helmet:5': 0, 'hive-helmet:2': 1 });
    expect(apply(partial, build)).toBeNull();
    const s = bag({ ...full('rook', 5), ...gear('hive', 5), ...full('isla', 3) });
    // Rusty is Rook already.
    expect(infoFor(s).heroes[0]).toMatchObject({ set: 'rook', done: 6, ready: false });
    expect(apply(s, { kind: 'build-hero', set: 'rook' })).toBeNull();
    const out = apply(s, build)!;
    expect(out.bag).toEqual(s.bag);
    expect(out).toMatchObject({ heroes: { hive: 3 }, partner: 'hive', goal: 'juno' });
    expect(infoFor(out).heroes[3]).toMatchObject({ needs: 6, done: 0, ready: false });
    expect(apply(out, build)).toBeNull();
    const another = apply(out, { ...build, set: 'isla' })!;
    expect(another).toMatchObject({ partner: 'hive', heroes: { hive: 3, isla: 1 } });
    expect(infoFor(another).heroBonus).toBe('+16%');
    expect(apply(another, { kind: 'partner', set: 'nix' })).toBeNull();
    const alone = apply(another, { kind: 'partner', set: null })!;
    const ready = { ...alone, bag: gear('hive', 7) };
    const raised = apply(ready, build)!;
    expect(raised.partner).toBeNull();
    expect(infoFor(raised).heroes[3]).toMatchObject({ rank: 5, needs: null, ready: false });
    expect(power(raised)).toBeGreaterThan(power(alone));
  });

  it('never offers a robot before robots are open', () => {
    const early: Save = { ...bag(full('hive', 3)), robot: 0, runs: 3, stagesWon: [] };
    const offered = infoFor(early).heroes.some(h => h.ready);
    expect(offered && !apply(early, { kind: 'build-hero', set: 'hive' })).toBe(false);
  });

  it('keeps the side weapon while no main weapon is worn', () => {
    const s: Save = { ...bag({ 'rook-pack:3': 1 }, { pack: 'rook-pack:3' }), form: 3, robot: 0, side: 0 };
    expect(runConfig(s, options).loadout).toEqual(['popgun', 'siege-rocket', 'lance-laser']);
  });

  it('refuses old text without any progress in it', () => {
    for (const v of [{ version: 3, gear: {} }, { version: 2, paths: {} }, { version: 3, parts: { barrel: {} } }, { version: 4, levels: { core: null } }]) expect(clean(v)).toBeNull();
  });

  it('carries five different weapons on each of the 24 roads, with their ranks and strengths', () => {
    const s: Save = { ...bag({ 'rook-gun:7': 1, 'rook-pack:6': 1 }, { gun: 'rook-gun:7', pack: 'rook-pack:6' }),
      form: 5, robot: 0, side: 1, build: 0, heroes: { hive: 2 }, partner: 'hive' };
    const run = runConfig(s, options);
    expect(run.loadout).toEqual(['siege-rocket', 'seeker-missiles', 'arc-coil', 'buzz-blade', 'gravity-charge']);
    expect(runConfig({ ...s, build: null }, options).loadout.slice(0, 2)).toEqual(['seeker-missiles', 'siege-rocket']);
    expect(run.ready).toEqual([{ weapon: 'seeker-missiles', rank: 1 }, { weapon: 'arc-coil', rank: 2 }, { weapon: 'buzz-blade', rank: 1 }, { weapon: 'gravity-charge', rank: 1 }]);
    expect(run.effects).toContainEqual({ kind: 'weapon', weapon: 'gravity-charge', mul: { power: HERO.power[1] } });
    expect(run.effects).toContainEqual({ kind: 'weapon', weapon: 'buzz-blade', mul: { power: SIDE_POWER } });
    expect(run.effects).toContainEqual(SET_DEFS[0]!.builds[0].effect);
    expect(infoFor(s).outfit).toMatchObject({ robot: 'rook', side: 'blade', build: 0, partner: { set: 'hive', rank: 2 } });
    const names = new Set<string>();
    for (const way of WAYS) for (const robot of [0, 1] as const) for (const side of [0, 1] as const) for (const build of [0, 1] as const) {
      const road = clean({ ...s, way, robot, side, build, partner: null })!, own = infoFor(road).road;
      names.add(own.name);
      for (const partner of SETS) if (partner !== own.set)
        expect(new Set(runConfig({ ...road, heroes: { [partner]: 1 }, partner }, options).loadout).size).toBe(5);
    }
    expect(names.size).toBe(24);
  });

  it('can bring together the two weapons of every pair on some road', () => {
    const loadouts = SETS.flatMap(set => ([0, 1] as const).flatMap(side => ([0, 1] as const).flatMap(build => [null, ...SETS.filter(p => p !== set)].map(partner => {
      const way = WAYS.find(id => WAY_DEFS.find(d => d.id === id)!.sets.includes(set))!, robot = WAY_DEFS.find(d => d.id === way)!.sets.indexOf(set) as 0 | 1;
      const s: Save = { ...bag({ [`${set}-gun:7`]: 1, [`${set}-pack:7`]: 1 }, { gun: `${set}-gun:7`, pack: `${set}-pack:7` }), form: 7, way, robot, side, build, heroes: partner ? { [partner]: 1 } : {}, partner };
      return runConfig(s, options).loadout;
    }))));
    for (const { id, needs } of PAIRS) expect(loadouts.some(l => needs!.weapons!.every(w => l.includes(w))), id).toBe(true);
  });
  it('lets a mission for the Rail Driver go on with the weapon that Nix carries now', () => {
    const nix: Save = { ...bag({ 'nix-gun:3': 1, 'nix-pack:3': 1 }, { gun: 'nix-gun:3', pack: 'nix-pack:3' }), way: 'blade', robot: 0, form: 3, side: 0, build: null, runs: 40 };
    expect(clean({ ...nix, orders: [{ id: 'rail-damage', progress: 3000 }] })!.orders).toContainEqual({ id: 'gravity-damage', progress: 1500 });
  });

  it('replaces earlier perks and adds every damage share once on top of bought damage', () => {
    const s = apply(bag(full('rook', 7)), { kind: 'wear-best' })!;
    const run = runConfig({ ...s, losses: { 1: 2 }, heroes: { hive: 2, bram: 1 } }, options);
    const stats = (id: string) => run.effects.flatMap(e => e.kind === 'stat' && e.stat === id ? e.amount : []);
    expect(stats('power-size')).toEqual([1]);
    expect(stats('splash-radius')).toEqual([0.25]);
    expect(stats('damage')).toHaveLength(2);
    expect(stats('damage')[1]).toBeCloseTo(6 * (0.25 + 0.25 + 3 * HERO.share + lessonOf(2)));
    expect(infoFor(s).sets).toEqual([{ set: 'rook', pieces: 4 }]);
  });

  it('raises power even when a higher tier breaks a set', () => {
    for (const slot of SLOTS) {
      const item: ItemKey = itemKey('nix', slot, 4);
      const s = bag({ ...full('juno', 3), [item]: 1 }, bySlot(k => itemKey('juno', k, 3)));
      expect(infoFor(s).powerAfter({ kind: 'wear', slot, item }), slot).toBeGreaterThan(power(s));
    }
  });
});

describe('evolution', () => {
  const at = (tier: ItemTier, odd: ItemTier = tier): Save => {
    const worn = Object.fromEntries(SLOTS.map((slot, i) => [slot, itemKey(slot === 'gun' || slot === 'pack' ? 'rook' : SETS[i]!, slot, slot === 'glove' ? odd : tier)])) as Record<ItemSlot, ItemKey>;
    return { ...newSave(), way: 'missile', goal: 'hive', coins: 10000, worn: { ...newSave().worn, ...worn }, bag: Object.fromEntries(Object.values(worn).map(key => [key, 1])) };
  };
  it('needs all six places at the next tier, from any mix of sets', () => {
    expect(infoFor(at(2, 1)).form).toMatchObject({ form: 1, needs: 2, asks: 'robot', done: 5, ready: false });
    expect(apply(at(2, 1), { kind: 'evolve' })).toBeNull();
    const next = apply(at(2), { kind: 'evolve', choice: 0 })!;
    expect(next.form).toBe(2);
    expect(infoFor(next).form).toMatchObject({ needs: 3, asks: 'side' });
    expect(apply(next, { kind: 'evolve', choice: 0 })).toBeNull();
    // Better items than needed: a second tap must not answer the next question.
    const twice = apply(at(5), { kind: 'evolve', choice: 0, from: 1 })!;
    expect(twice).toMatchObject({ form: 2, robot: 0, side: null });
    expect(apply(twice, { kind: 'evolve', choice: 0, from: 1 })).toBeNull();
    expect(apply(twice, { kind: 'evolve', choice: 0, from: 2 })).toMatchObject({ form: 3, side: 0 });
  });
  it('asks for a robot, a side path and a build on the way, uses nothing up, and always pays', () => {
    let s = at(7);
    const names = [infoFor(s).road.name];
    for (let form = 2; form <= FORMS.length; form++) {
      const { asks } = infoFor(s).form;
      if (asks) expect(apply(s, { kind: 'evolve' })).toBeNull();
      const next = apply(s, { kind: 'evolve', ...(asks && { choice: 1 }) })!;
      expect(next.form).toBe(form);
      expect(power(next)).toBeGreaterThan(power(s));
      expect(outfit(next).form).toBe(form);
      expect(SLOTS.map(slot => tierOf(next.worn[slot]))).toEqual(SLOTS.map(() => 7));
      names.push(infoFor(next).road.name);
      expect(clean(next)).toEqual(next);
      s = next;
    }
    expect(names).toEqual(['Missile Rusty', 'Little Hive', 'Blade Hive', 'Steel Blade Hive', 'Stormcaller', 'Blazing Stormcaller', 'Prism Stormcaller']);
    expect(s).toMatchObject({ robot: 1, side: 1, build: 1, goal: 'rook', worn: { gun: 'hive-gun:7', pack: 'hive-pack:7', core: at(7).worn.core } });
    expect(infoFor(s).form).toMatchObject({ needs: null, asks: null, ready: false });
    const bare = { ...s, worn: newSave().worn };
    expect(clean(bare)!.form).toBe(7);
    expect(clean({ ...bare, form: 99 })!.form).toBe(7);
    expect(clean({ ...bare, form: undefined })).toMatchObject({ form: 1, robot: 1, side: null, build: null });
    expect(clean({ ...bare, way: 'ghost' })).toMatchObject({ form: 1, way: null, robot: null });
  });
  it('lets the player change any choice for coins, and keeps everything else', () => {
    const s: Save = { ...at(5), form: 4, robot: 0, side: 0, heroes: { juno: 2, bram: 1 }, partner: 'juno' }, { price } = infoFor(s).road;
    expect(apply({ ...s, coins: price - 1 }, { kind: 'change', ask: 'side', to: 1 })).toBeNull();
    for (const none of [{ ask: 'way', to: 0 }, { ask: 'robot', to: 0 }, { ask: 'build', to: 1 }] as const) expect(apply(s, { kind: 'change', ...none })).toBeNull();
    const laser = apply(s, { kind: 'change', ask: 'way', to: 1 })!;
    expect(laser).toMatchObject({ way: 'laser', form: 4, robot: 0, side: 0, coins: s.coins - price, worn: { gun: 'juno-gun:5', pack: 'juno-pack:5' }, heroes: s.heroes, partner: 'bram', levels: s.levels });
    expect(infoFor(laser).road.name).toBe('Steel Missile Juno');
    expect(clean(laser)).toEqual(laser);
    const isla = apply(laser, { kind: 'change', ask: 'robot', to: 1 })!;
    expect(isla).toMatchObject({ robot: 1, worn: { gun: 'isla-gun:5' } });
    expect(runConfig(isla, options).robot).toBe('isla');
  });
});
