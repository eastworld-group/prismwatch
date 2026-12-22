import { describe, expect, it } from 'vitest';
import type { Save, WeaponId } from '../../contracts';
import { STAGES, TREE, WEAPONS } from '../../data';
import { createMeta } from '../../meta';
import { newSave, pack } from '../../meta/save';
import { badge, frontier, masteryView, nextTrait, openTabs, seenId, stageBoss, stageName, swapped, traitRows, unexplained, upgradeTab } from './logic';

const known = (more: Partial<Save> = {}) => {
  const data = new Map<string, string>(), meta = createMeta({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); } });
  if (!meta.importText(btoa(pack({ ...newSave(), ...more })))) throw new Error('the save was refused');
  return meta;
};

describe('tabs', () => {
  it('shows a new player only Home, and grows with the save', () => {
    expect(openTabs(known())).toEqual(['home']);
    expect(openTabs(known({ runs: 1 }))).toEqual(['home', 'robots', 'weapons']);
    expect(openTabs(known({ runs: 50, stagesWon: STAGES.map((s) => s.id) })).length).toBeGreaterThan(3);
  });
  it('explains a feature once', () => {
    expect(unexplained(known(), 'weapons')).toBeNull();
    expect(unexplained(known({ runs: 1 }), 'weapons')?.feature).toBe('upgrades');
    expect(unexplained(known({ runs: 1, seen: [seenId('upgrades')] }), 'weapons')).toBeNull();
  });
  it('counts only what can be paid for now, and leads there', () => {
    const poor = known({ runs: 1 }), rich = known({ runs: 1, scrap: 5000 });
    expect([badge(poor, 'robots'), badge(poor, 'weapons')]).toEqual([0, 0]);
    expect(badge(rich, 'robots')).toBe(1);
    expect(badge(rich, 'weapons')).toBe(rich.save.loadout.length);
    // Closed features never count, however rich.
    expect(badge(known({ scrap: 5000 }), 'weapons')).toBe(0);
    expect([upgradeTab(poor), upgradeTab(rich)]).toEqual(['weapons', 'robots']);
  });
  it('agrees with the rules about what the base can buy', () => {
    const meta = known({ runs: 50, scrap: 100000, stagesWon: STAGES.map((s) => s.id) });
    // The base opens with a stage, so this reads 0 while that stage does not exist.
    expect(badge(meta, 'base')).toBe(!meta.info.features.base ? 0 : TREE.filter((n) => meta.info.nodeBlocked(n.id) === null).length);
  });
});

describe('stages', () => {
  it('points at the first stage not won', () => { expect(frontier(known())).toBe(1); });
  it('has a name for any stage, and a boss only where there is one', () => {
    expect(stageName(1)).toBe(STAGES[0]!.name);
    expect(stageName(99)).toBe('Stage 99');
    expect(stageBoss(99)).toBeNull();
  });
});

describe('loadout', () => {
  const four: WeaponId[] = ['seeker-missiles', 'lance-laser', 'siege-rocket', 'cryo-beam'];
  it('puts a weapon in, or changes places with one that is already there', () => {
    expect(swapped(four, 1, 'arc-coil')).toEqual(['seeker-missiles', 'arc-coil', 'siege-rocket', 'cryo-beam']);
    expect(swapped(four, 0, 'cryo-beam')).toEqual(['cryo-beam', 'lance-laser', 'siege-rocket', 'seeker-missiles']);
    expect(four[1]).toBe('lance-laser');
  });
});

describe('traits and mastery', () => {
  it('keeps every trait closed at level 1, and ends after the last one', () => {
    const { save } = known();
    for (const w of WEAPONS) {
      expect(traitRows(save, w.id).every((r) => !r.open && r.chosen === null), w.id).toBe(true);
      expect(nextTrait(w.id, 99)).toBeNull();
    }
  });
  it('starts without a mark and names the next one', () => {
    expect(masteryView(newSave(), 'rook')).toMatchObject({ waves: 0, marks: 0, name: null });
    expect(masteryView(newSave(), 'rook').next).not.toBeNull();
  });
});
