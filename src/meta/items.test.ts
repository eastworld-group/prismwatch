import { describe, expect, it } from 'vitest';
import { SETS, SLOTS, type CrateId, type ItemKey, type ItemSlot, type ItemTier, type Save, type SetId } from '../contracts';
import { CRATES, FORMS, HERO, itemKey, lessonOf, SURE } from '../data';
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
  return { ...s, runs: 15, armed: true, bag, worn: { ...s.worn, ...worn } };
}
function full(set: SetId, tier: ItemTier) {
  return Object.fromEntries(SLOTS.map(slot => [itemKey(set, slot, tier), 1]));
}

describe('crates', () => {
  it.each<CrateId>(['prime', 'salvage'])('matches %s odds over 20,000 openings before pity', crate => {
    const n = 20000, def = CRATES[crate], counts = def.odds.map(() => 0);
    const s = { ...newSave(), crates: { prime: 1, salvage: 1 } };
    for (let opened = 0; opened < n; opened++) {
      const { drops } = openCrate({ ...s, opened }, crate)!;
      for (const key of drops) counts[tierOf(key) - 1]!++;
    }
    expect(counts.reduce((a, b) => a + b)).toBe(n * def.pieces);
    def.odds.forEach((chance, i) => {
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
      const out = openCrate(s, 'prime')!, epic = out.drops.some(k => tierOf(k) >= SURE);
      expect(out.save.sinceEpic).toBe(epic ? 0 : s.sinceEpic + 1);
      if (s.sinceEpic === pity - 1) { forced++; expect(epic).toBe(true); }
      s = out.save;
    }
    expect(forced).toBeGreaterThan(0);
    expect(openCrate(s, 'salvage')!.save.sinceEpic).toBe(s.sinceEpic);
  });
});

it('offers one free weapon after two runs and keeps other guns out of early chests', () => {
  const action = { kind: 'first-gun', set: 'juno' } as const;
  const s = { ...newSave(), runs: 2, crates: { prime: 1, salvage: 1 } };
  expect(apply(newSave(), action)).toBeNull();
  expect(apply(s, { ...action, set: 'isla' })).toBeNull();
  for (let opened = 0; opened < 100; opened++) {
    const chest = openCrate({ ...s, opened }, 'prime')!;
    expect(chest.drops.every(k => !k.includes('-gun:'))).toBe(true);
  }
  const armed = apply(s, action)!;
  expect(armed).toMatchObject({ goal: 'juno', armed: true, worn: { gun: 'juno-gun:1' }, bag: { 'juno-gun:1': 1 } });
  expect(apply(armed, action)).toBeNull();
  expect(apply(armed, { kind: 'wear', item: 'juno-gun:1', slot: 'core' })).toBeNull();
  expect(apply(armed, { kind: 'wear', item: 'juno-core:1', slot: 'core' })).toBeNull();
  const empty = apply(armed, { kind: 'wear', item: null, slot: 'gun' })!;
  expect(runConfig(empty, options)).toMatchObject({ robot: 'rusty', gunTier: 0, loadout: ['popgun'] });
});

describe('merging', () => {
  it('uses spares first, then replaces a consumed item with the chosen set', () => {
    const a = 'juno-helmet:2', b = 'bram-helmet:2', c = 'nix-helmet:2';
    const s = bag({ [a]: 1, [b]: 3, [c]: 1 }, { helmet: c });
    const action = { kind: 'merge', item: a } as const;
    const out = apply(s, action)!;
    expect(out.bag).toEqual({ [b]: 1, [c]: 1, 'juno-helmet:3': 1 });
    expect(out.worn.helmet).toBe(c);
    expect(infoFor(out).slots.helmet.better).toBe('juno-helmet:3');
    expect(apply(out, action)).toBeNull();
    const small = bag({ [a]: 1, [b]: 1, [c]: 1 }, { helmet: c });
    expect(apply(small, action)?.worn.helmet).toBe('juno-helmet:3');
    expect(apply(s, { ...action, item: c })!.bag[c]).toBe(1);
  });

  it('protects the worn copy and the best goal copy, including when they coincide', () => {
    const s = bag({ 'rook-pack:2': 1, 'isla-pack:2': 1, 'nix-pack:2': 2 }, { pack: 'isla-pack:2' });
    expect(infoFor(s).merges).toBe(0);
    expect(apply(s, { kind: 'merge-all' })).toBeNull();
    expect(infoFor(s).bag.every(i => i.merges)).toBe(true);
    const same = bag(s.bag, { pack: 'rook-pack:2' });
    const out = apply(same, { kind: 'merge-all' })!;
    expect(out.bag).toEqual({ 'rook-pack:2': 1, 'nix-pack:3': 1 });
    expect(out.worn.pack).toBe('nix-pack:3');
  });

  it('prioritises the goal until the next rank, then favours the worn set, and chains up to SSS', () => {
    const s = bag({ 'rook-core:2': 2, 'isla-core:2': 1, 'bram-core:2': 1, 'isla-core:1': 1,
      'juno-glove:5': 9, 'hive-helmet:7': 3 }, { core: 'isla-core:1' });
    const preview = infoFor(s);
    expect(preview.merges).toBe(5);
    expect(preview.bag[0]).toMatchObject({ item: 'hive-helmet:7', merges: false });
    const out = apply(s, { kind: 'merge-all' })!;
    expect(out.counts.merges).toBe(preview.merges);
    expect(out.bag).toEqual({ 'rook-core:2': 1, 'rook-core:3': 1, 'isla-core:1': 1, 'juno-glove:7': 1, 'hive-helmet:7': 3 });
    expect(infoFor(out).merges).toBe(0);
    const ready = { ...s, bag: { ...s.bag, 'rook-core:3': 1 } };
    expect(apply(ready, { kind: 'merge-all' })!.bag['isla-core:3']).toBe(1);
    expect(apply({ ...ready, heroes: { rook: 1 } }, { kind: 'merge-all' })!.bag['rook-core:3']).toBe(2);
  });

  it('auto-equips a better gun of the same set and leaves changing sets to the player', () => {
    const s = bag({ 'nix-gun:1': 1, 'nix-gun:2': 3, 'isla-gun:5': 1, 'nix-core:3': 1, 'isla-core:3': 1 }, { gun: 'nix-gun:1' });
    const merged = apply(s, { kind: 'merge-all' })!;
    expect(merged.worn.gun).toBe('nix-gun:3');
    expect(merged.worn.core).toBe('nix-core:3');
    const best = apply(merged, { kind: 'wear-best' })!;
    expect(best.worn).toMatchObject({ gun: 'isla-gun:5', core: 'isla-core:3' });
  });
});

describe('robots and runs', () => {
  it('builds from owned pieces up to the weakest slot and keeps all pieces and permanent ranks', () => {
    const build = { kind: 'build-hero', set: 'rook' } as const;
    const partial = bag(Object.fromEntries(SLOTS.map(slot => [itemKey('rook', slot, slot === 'helmet' ? 2 : 5), 1])));
    expect(apply(partial, build)).toBeNull();
    const s = bag({ ...full('rook', 5), ...full('isla', 3) });
    expect(infoFor(s).next.text).toBe('Build Rook');
    const out = apply(s, build)!;
    expect(out.bag).toEqual(s.bag);
    expect(out).toMatchObject({ heroes: { rook: 3 }, partner: 'rook', goal: 'juno' });
    expect(infoFor(out).heroes[0]).toMatchObject({ needs: 6, done: 0, ready: false });
    expect(apply(out, build)).toBeNull();
    const another = apply(out, { ...build, set: 'isla' })!;
    expect(another.partner).toBe('rook');
    expect(infoFor(another).heroBonus).toBe('+16%');
    expect(apply(another, { kind: 'partner', set: 'nix' })).toBeNull();
    const alone = apply(another, { kind: 'partner', set: null })!;
    const ready = { ...alone, bag: full('rook', 7) };
    expect(infoFor(ready).next.text).toBe('Raise Rook');
    const raised = apply(ready, build)!;
    expect(raised.partner).toBeNull();
    expect(infoFor(raised).heroes[0]).toMatchObject({ rank: 5, needs: null, ready: false });
    expect(power(raised)).toBeGreaterThan(power(alone));
  });

  it('uses fallback weapons, ranks and partner power without duplicates', () => {
    const s: Save = { ...bag({ 'hive-gun:7': 1, 'rook-pack:6': 1 }, { gun: 'hive-gun:7', pack: 'rook-pack:6' }),
      heroes: { rook: 2 }, partner: 'rook' };
    const run = runConfig(s, options);
    expect(run.loadout).toEqual(['seeker-missiles', 'siege-rocket', 'gravity-charge', 'arc-coil']);
    expect(run.ready).toEqual([{ weapon: 'siege-rocket', rank: 1 }, { weapon: 'gravity-charge', rank: 2 }, { weapon: 'arc-coil', rank: 1 }]);
    expect(run.effects).toContainEqual({ kind: 'weapon', weapon: 'arc-coil', mul: { power: HERO.power[1] } });
    expect(infoFor(s).outfit).toMatchObject({ weapons: ['siege-rocket', 'gravity-charge'], partner: { set: 'rook', rank: 2 } });
    for (const gun of SETS) for (const pack of SETS) for (const partner of SETS) {
      const config = runConfig({ ...s, worn: { ...s.worn, gun: itemKey(gun, 'gun', 5), pack: itemKey(pack, 'pack', 3) },
        heroes: { [partner]: 1 }, partner }, options);
      expect(new Set(config.loadout).size).toBe(4);
    }
  });

  it('replaces earlier perks and adds every damage share once on top of bought damage', () => {
    const s = apply(bag(full('rook', 7)), { kind: 'wear-best' })!;
    const run = runConfig({ ...s, losses: { 1: 2 }, heroes: { rook: 2, bram: 1 } }, options);
    const stats = (id: string) => run.effects.flatMap(e => e.kind === 'stat' && e.stat === id ? e.amount : []);
    expect(stats('power-size')).toEqual([1]);
    expect(stats('splash-radius')).toEqual([0.25]);
    expect(stats('damage')).toHaveLength(2);
    expect(stats('damage')[1]).toBeCloseTo(6 * (0.25 + 0.25 + 3 * HERO.share + lessonOf(2)));
    expect(infoFor(s).sets).toEqual([{ set: 'rook', pieces: 6 }]);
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
    const worn = Object.fromEntries(SLOTS.map((slot, i) => [slot, itemKey(SETS[i]!, slot, slot === 'glove' ? odd : tier)])) as Record<ItemSlot, ItemKey>;
    return { ...newSave(), armed: true, worn: { ...newSave().worn, ...worn }, bag: Object.fromEntries(Object.values(worn).map(key => [key, 1])) };
  };
  it('needs all six places at the next tier, from any mix of sets', () => {
    expect(infoFor(at(2, 1)).form).toMatchObject({ form: 1, needs: 2, done: 5, ready: false });
    expect(apply(at(2, 1), { kind: 'evolve' })).toBeNull();
    const next = apply(at(2), { kind: 'evolve' })!;
    expect(next.form).toBe(2);
    expect(apply(next, { kind: 'evolve' })).toBeNull();
  });
  it('goes one step at a time to the last form, uses nothing up, stays, and always pays', () => {
    let s = at(7);
    for (let form = 2; form <= FORMS.length; form++) {
      expect(infoFor(s).next.text).toContain(FORMS[form - 1]!.name);
      const next = apply(s, { kind: 'evolve' })!;
      expect(next).toMatchObject({ form, bag: s.bag, worn: s.worn });
      expect(power(next)).toBeGreaterThan(power(s));
      expect(outfit(next).form).toBe(form);
      s = next;
    }
    expect(infoFor(s).form).toMatchObject({ needs: null, ready: false });
    const bare = { ...s, worn: newSave().worn };
    expect(clean(bare)!.form).toBe(7);
    expect(clean({ ...bare, form: 99 })!.form).toBe(7);
    expect(clean({ ...bare, form: undefined })!.form).toBe(1);
  });
});
