import { describe, expect, it } from 'vitest';
import type { CrateId, GearKey, Save } from '../contracts';
import { CRATES, EPIC, GEAR, PARTS } from '../data';
import { openCrate, tierOf } from './gear';
import { apply, runConfig } from './index';
import { infoFor } from './info';
import { newSave } from './save';

function bag(gear: Save['gear'], worn: GearKey | null = null): Save {
  const s = newSave();
  return { ...s, gear, parts: { ...s.parts, barrel: { level: 3, gear: worn } } };
}

describe('gear', () => {
  it('keeps the chosen family, spends spares first and wears the result if the worn piece was needed', () => {
    const a = 'long-barrel:2', b = 'boss-cracker:2', c = 'thumper:2';
    const action = { kind: 'merge', gear: a } as const;
    const s = bag({ [a]: 1, [b]: 3, [c]: 1 }, c);
    const out = apply(s, action)!;
    expect(out.gear).toEqual({ [b]: 1, [c]: 1, 'long-barrel:3': 1 });
    expect(out.parts.barrel.gear).toBe(c);
    expect(infoFor(out).parts.barrel.better).toBe(true);
    expect(infoFor(out).power).toBeGreaterThan(infoFor(s).power);
    expect(apply(out, action)).toBeNull();
    for (const worn of [a, b] as const) {
      const small = bag({ [a]: 1, [b]: 1, [c]: 1 }, worn);
      expect(apply(small, action)?.parts.barrel.gear).toBe('long-barrel:3');
    }
    expect(apply(s, { kind: 'wear', slot: 'loader', gear: c })).toBeNull();
    expect(apply(s, { kind: 'wear', slot: 'barrel', gear: 'thumper:3' })).toBeNull();
  });

  it('chains merges across slots, favours worn families, stops at Legendary and wears the best', () => {
    const s = bag({ 'thumper:1': 1, 'long-barrel:1': 8, 'boiler:4': 2, 'recycler:4': 1, 'bank-door:5': 3 }, 'thumper:1');
    expect(infoFor(s).merges).toBe(5);
    expect(infoFor(s).canMerge('bank-door:5')).toBe(false);
    const out = apply(s, { kind: 'merge-all' })!;
    expect(out.gear).toEqual({ 'thumper:3': 1, 'boiler:5': 1, 'bank-door:5': 3 });
    expect(out.parts.barrel).toEqual({ level: 3, gear: 'thumper:3' });
    expect(out.parts.generator.gear).toBe('boiler:5');
    expect(out.counts.merges).toBe(5);
    expect(infoFor(out).merges).toBe(0);
    expect(apply(out, { kind: 'merge-all' })).toBeNull();
    expect(s.gear['long-barrel:1']).toBe(8);
  });

  it('keeps the worn family when merging spares from a different tier', () => {
    const s = bag({ 'thumper:1': 1, 'thumper:2': 1, 'long-barrel:2': 2 }, 'thumper:1');
    const out = apply(s, { kind: 'merge-all' })!;
    expect(out.gear).toEqual({ 'thumper:1': 1, 'thumper:3': 1 });
    expect(out.parts.barrel.gear).toBe('thumper:3');
  });

  it('keeps the optics perk alongside Power Shot levels, gear damage and all three abilities', () => {
    const base = newSave();
    const save: Save = {
      ...base, gear: { 'opera-glasses:3': 1 },
      parts: { ...base.parts, optics: { level: 25, gear: 'opera-glasses:3' } },
    };
    expect(infoFor(save).parts.optics).toMatchObject({ now: '+227%', after: '+235%', top: '+267%' });
    const { effects } = runConfig(save, { stage: 1, endless: false, seed: 1 });
    expect(effects).toEqual(expect.arrayContaining([
      { kind: 'stat', stat: 'power-damage', amount: 1.92 },
      { kind: 'stat', stat: 'power-damage', amount: 0.35 },
      { kind: 'stat', stat: 'lock-width', amount: 0.3 },
      { kind: 'stat', stat: 'power-size', amount: 0.2 },
      { kind: 'behaviour', hook: 'power-echo', params: { share: 0.35 } },
      { kind: 'behaviour', hook: 'power-chain', params: { refund: 0.85 } },
    ]));
  });

  it('adds level and gear totals and replaces the Rare perk at Legendary', () => {
    const s = bag({ 'long-barrel:5': 1 }, 'long-barrel:5');
    const info = infoFor(s);
    expect(info.parts.barrel).toMatchObject({ now: '+120%', after: '+130%' });
    expect(info.parts.plating.after).toBe('+8');
    expect(info.parts.optics.after).toBe('+8%');
    expect(info.parts.generator.after).toBe('+3%');
    expect(info.outfit.gear.barrel).toBe(5);
    const { effects } = runConfig(s, { stage: 1, endless: false, seed: 1 });
    const { perks } = GEAR.find(g => g.id === 'long-barrel')!;
    expect(effects).toContainEqual(PARTS.find(p => p.slot === 'barrel')!.perTier[4]);
    expect(effects).toContainEqual(perks[1].effect);
    expect(effects).not.toContainEqual(perks[0].effect);
  });
});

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
    expect(Object.values(first.save.parts).map(p => p.gear)).toContain(first.drops[0]);
    let forced = 0;
    while (s.crates.prime > 0) {
      const out = openCrate(s, 'prime')!, epic = out.drops.some(k => tierOf(k) >= EPIC);
      expect(out.save.sinceEpic).toBe(epic ? 0 : s.sinceEpic + 1);
      if (s.sinceEpic === pity - 1) { forced++; expect(epic).toBe(true); }
      s = out.save;
    }
    expect(forced).toBeGreaterThan(0);
    expect(openCrate(s, 'salvage')!.save.sinceEpic).toBe(s.sinceEpic);
  });
});
