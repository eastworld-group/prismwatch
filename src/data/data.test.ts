import { describe, expect, it } from 'vitest';
import { ITEM_TIERS, SETS, WAYS, SLOTS } from '../contracts/ids';
import { HOOKS, STATS, TWIST_IDS } from '../contracts/content';
import { FIELD_W, TICKS_PER_SECOND } from '../contracts';
import { ASCENSION, ascensionRules, BOSSES, CARDS, CHAPTERS, CRATES, dropOdds, ECONOMY, ENEMIES, FAMILIES, huntOf, ITEMS, MERGE, ROBOTS, SET_DEFS, WAY_DEFS, FORMS, SLOT_DEFS, slotCost, stageRules, STAGES, STARTERS, TUNING, TWISTS, WEAPONS } from './index';

const points = Object.fromEntries(ENEMIES.map((e) => [e.id, e.points]));

describe('content', () => {
  it('gives every stage its own boss and brings an earlier boss back on wave eight', () => {
    expect(STAGES.map(s => s.id)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    const finals = STAGES.map(s => s.waves.at(-1)!);
    expect(finals.map(w => w.boss)).toEqual(BOSSES.map(b => b.id));
    expect(new Set(finals.map(w => w.boss)).size).toBe(30);
    finals.slice(0, 10).forEach((wave, i) => {
      const waves = STAGES[i]!.waves;
      expect(waves.filter(w => w.mini)).toHaveLength(1);
      expect(finals.slice(0, Math.max(1, i)).map(w => w.boss)).toContain(waves[7]!.mini);
      expect(!!Object.keys(wave.enemies).length).toBe(i >= 6);
      expect(wave.elite).toBeUndefined();
    });
  });

  it('gives later chapters twists that change something, and every stage a trophy', () => {
    expect(TUNING.stageHp).toHaveLength(STAGES.length);
    expect(CHAPTERS.flatMap(c => [c.first, c.last])).toEqual([1, 10, 11, 20, 21, 30]);
    STAGES.forEach(({ id, twists, trophy, waves }, i) => {
      expect(twists, `${id}`).toHaveLength(Math.floor(i / 10));
      expect(trophy.text.length).toBeLessThan(60);
      const foes = new Set(waves.flatMap(w => Object.keys(w.enemies)));
      if (twists.includes('menders')) expect(foes).toContain('mender');
      if (twists.includes('brood')) expect(foes).toContain('splitter');
      expect(waves.filter(w => w.mini)).toHaveLength(twists.includes('packs') ? 3 : 1);
      // The small boss is never the one that waits at the end.
      expect(waves.every(w => w.mini !== waves.at(-1)!.boss || id === 1)).toBe(true);
    });
    expect(new Set(STAGES.flatMap(s => s.twists))).toEqual(new Set(TWIST_IDS));
    expect(TWISTS.map(t => t.id)).toEqual([...TWIST_IDS]);
    const plain = JSON.stringify(stageRules(0, []));
    for (const id of TWIST_IDS) if (id !== 'packs') expect(JSON.stringify(stageRules(0, [id])), id).not.toBe(plain);
    for (const [family, cards] of Object.entries(STARTERS)) for (const id of cards) {
      const card = CARDS.find(c => c.id === id)!;
      expect([card.family, card.needs?.weapons]).toEqual([family, undefined]);
    }
  });

  it.each(BOSSES)('$name leaves time to aim even at maximum ascension', boss => {
    const { warningCut } = ascensionRules(ASCENSION.length);
    const reaction = 0.4 * TICKS_PER_SECOND;
    expect(boss.attacks).toHaveLength(3);
    expect([1, 2]).toContain(boss.second.attacks.length);
    for (const attack of [...boss.attacks, ...boss.second.attacks]) {
      const warning = attack.warnTicks - warningCut;
      const targets = attack.rule === 'true-one' ? 1 : attack.marks.length;
      const aim = attack.rule === 'true-one' ? Math.max(...attack.marks.map(m => m.need))
        : attack.marks.reduce((sum, mark) => sum + mark.need, 0);
      expect(warning).toBeGreaterThanOrEqual(BOSSES.indexOf(boss) >= 6 ? 2 * TICKS_PER_SECOND : 90);
      expect(aim).toBeGreaterThan(0);
      // Even allowing another reaction interval to move between targets.
      expect(aim + targets * reaction).toBeLessThanOrEqual(warning);
      for (const mark of attack.marks) {
        if (mark.open) expect((mark.open[1] - mark.open[0]) * warning).toBeGreaterThanOrEqual(mark.need + reaction);
        if (mark.to) expect(Math.abs(mark.to.x) + boss.sway + mark.radius).toBeLessThanOrEqual(FIELD_W / 2);
        expect(Math.abs(mark.x) + boss.sway + mark.radius).toBeLessThanOrEqual(FIELD_W / 2);
        expect(boss.y + mark.y).toBeGreaterThan(mark.radius);
      }
    }
  });

  for (const stage of STAGES) {
    it(`stage ${stage.id} spends its budget and introduces at most two threats per wave`, () => {
      expect(stage.waves.length).toBe(TUNING.waves);
      const seen = new Set<string>();
      stage.waves.slice(0, -1).forEach((w, i) => {
        expect(w.boss).toBeUndefined();
        expect(!!w.elite).toBe(i === 4 || i === 9);
        const before = seen.size;
        for (const id of Object.keys(w.enemies)) seen.add(id);
        if (w.elite) seen.add(w.elite.enemy);
        expect(seen.size - before).toBeLessThanOrEqual(2);
        const spent = Object.entries(w.enemies).reduce((sum, [id, n]) => sum + points[id]! * n, 0) + (w.elite?.points ?? 0);
        expect(spent, `wave ${i + 1}`).toBe(16 + 4 * (i + 1));
      });
    });
  }
  it('has unique ids and 4 ranks a weapon, with new behaviour at ranks 2 and 4', () => {
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
    for (const w of WEAPONS) expect(w.ranks.map((r) => Boolean(r.behaviour))).toEqual([false, true, false, true]);
  });
  it('uses known stats and behaviours, and at least half the cards change behaviour', () => {
    const stats = CARDS.flatMap((c) => (c.effect.kind === 'stat' ? [c.effect.stat] : []));
    const hooks = CARDS.flatMap((c) => (c.effect.kind === 'behaviour' ? [c.effect.hook] : []));
    for (const s of stats) expect(STATS).toContain(s);
    for (const h of hooks) expect(HOOKS).toContain(h);
    expect(stats.length).toBeLessThanOrEqual(CARDS.length / 2);
  });
  it('gives each place five distinct abilities with the parameters used by combat', () => {
    expect(SLOT_DEFS.map(p => p.slot)).toEqual([...SLOTS]);
    for (const { marks } of SLOT_DEFS) {
      expect(marks.map(m => m.level)).toEqual([5, 15, 25, 40, 55]);
      for (const { effect } of marks) {
        if (effect.kind !== 'behaviour') continue;
        const card = [...CARDS.map(c => c.effect), ...FAMILIES.flatMap(f => f.steps.map(s => s.effect))].find(e => e.kind === 'behaviour' && e.hook === effect.hook);
        expect(card?.kind === 'behaviour' && Object.keys(card.params).sort()).toEqual(Object.keys(effect.params).sort());
      }
    }
    expect(SLOT_DEFS.flatMap(p => p.marks.map(({ effect: e }) => e.kind === 'behaviour' ? e.hook : e.kind === 'flat' ? e.flat : e.kind === 'stat' ? e.stat : 'both'))).toEqual([
      'execute', 'armour-break', 'tenth-shot', 'execute', 'tenth-shot', 'opening-salvo', 'reserve-rack', 'power-rush', 'opening-salvo', 'escort',
      'emergency-weld', 'repulse', 'spare-heart', 'guard', 'last-stand', 'salvage', 'pressure-valve', 'offers', 'blackout', 'start-picks',
      'power-size', 'power-echo', 'power-chain', 'power-freeze', 'power-fan', 'bomb-heal', 'rerolls', 'counterweight', 'emergency-weld', 'both',
    ]);
  });

  it('has one item for each set and place, and every tier but the first brings something new to some of them', () => {
    expect(ITEMS).toHaveLength(SETS.length * SLOTS.length);
    expect(new Set(ITEMS.map((i) => i.name)).size).toBe(ITEMS.length);
    for (const { slot, name, perks } of ITEMS) {
      const tiers = perks.map((p) => p.tier);
      expect(tiers, name).toEqual([...tiers].sort());
      expect(new Set(tiers), name).toEqual(new Set(slot === 'gun' || slot === 'pack' ? ITEM_TIERS : [3, 5, 7]));
      for (const p of perks) if (p.effect?.kind === 'behaviour') expect(HOOKS).toContain(p.effect.hook);
    }
  });

  it('gives each set four weapons and a bonus for two and for four pieces of gear, two builds, and every weapon to some set', () => {
    expect(SET_DEFS.map((s) => s.id)).toEqual([...SETS]);
    for (const s of SET_DEFS) {
      expect(new Set(s.weapons).size).toBe(4);
      expect(s.bonuses.map((b) => b.pieces)).toEqual([2, 4]);
      expect(ROBOTS.find((r) => r.id === s.id)?.skill?.upgrades.map((u) => u.tier)).toEqual([2, 3, 4]);
    }
    // One, three, six, twelve, twenty-four.
    expect(WAY_DEFS.map((w) => w.id)).toEqual([...WAYS]);
    expect(new Set(WAY_DEFS.flatMap((w) => w.sets))).toEqual(new Set(SETS));
    expect(new Set(SET_DEFS.flatMap((s) => s.builds.flatMap((b) => b.finals))).size).toBe(24);
    for (const w of WAY_DEFS) for (const set of w.sets) {
      const { weapons, builds } = SET_DEFS.find((s) => s.id === set)!;
      expect(weapons[0]).toBe(w.side.weapon);
      expect(new Set(builds.map((b) => b.shape)).size).toBe(2);
      for (const other of WAY_DEFS) if (other !== w) expect(weapons).not.toContain(other.side.weapon);
    }
    expect(FORMS.flatMap((f) => f.asks ?? [])).toEqual(['robot', 'side', 'build']);
    expect(new Set(SET_DEFS.flatMap((s) => s.weapons)).size).toBe(WEAPONS.length - 1);
  });

  it('never offers less than certainty: every table of chances adds up to 100, and later stages drop better items', () => {
    for (const c of Object.values(CRATES)) for (const odds of c.odds) expect(odds.reduce((a, b) => a + b)).toBe(100);
    const worth = STAGES.map(({ id }) => { const odds = dropOdds(id); expect(odds.reduce((a, b) => a + b)).toBe(100); return odds.reduceRight((sum, chance) => sum * MERGE + chance, 0); });
    expect(worth).toEqual([...worth].sort((a, b) => a - b));
    expect(new Set(STAGES.slice(0, SETS.length).map((s) => huntOf(s.id)))).toEqual(new Set(SETS));
  });

  it('pays enough for a first upgrade even when the very first run ends in wave 1', () => {
    expect(ECONOMY.base).toBeGreaterThanOrEqual(slotCost(2));
  });
});
