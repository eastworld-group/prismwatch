import { describe, expect, it } from 'vitest';
import { HOOKS, STATS, TWIST_IDS } from '../contracts/content';
import { FIELD_W, TICKS_PER_SECOND } from '../contracts';
import { ASCENSION, ascensionRules, BOSSES, CARDS, CHAPTERS, CRATES, ECONOMY, ENEMIES, FAMILIES, GEAR, levelCost, partCost, PARTS, PATHS, ROBOTS, STAGES, stageRules, STARTERS, TUNING, TWISTS, WEAPONS } from './index';

const points = Object.fromEntries(ENEMIES.map((e) => [e.id, e.points]));

describe('content', () => {
  it('gives every stage its own boss and brings an earlier boss back on wave eight', () => {
    expect(STAGES.map(s => s.id)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    const finals = STAGES.slice(0, 10).map(s => s.waves.at(-1)!);
    expect(finals.map(w => w.boss)).toEqual(BOSSES.map(b => b.id));
    expect(new Set(finals.map(w => w.boss)).size).toBe(10);
    finals.forEach((wave, i) => {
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
        expect(spent, `wave ${i + 1}`).toBe(10 + 4 * (i + 1));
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
  it('gives each part five distinct abilities with the parameters used by combat', () => {
    expect(PARTS.map(p => p.name)).toEqual(['Firepower', 'Trigger', 'City wall', 'Energy core', 'Power Shot', 'Repair crew']);
    for (const { marks } of PARTS) {
      expect(marks.map(m => m.level)).toEqual([5, 15, 25, 40, 55]);
      for (const { effect } of marks) {
        if (effect.kind !== 'behaviour') continue;
        const card = [...CARDS.map(c => c.effect), ...FAMILIES.flatMap(f => f.steps.map(s => s.effect))].find(e => e.kind === 'behaviour' && e.hook === effect.hook);
        expect(card?.kind === 'behaviour' && Object.keys(card.params).sort()).toEqual(Object.keys(effect.params).sort());
      }
    }
    expect(PARTS.flatMap(p => p.marks.map(({ effect: e }) => e.kind === 'behaviour' ? e.hook : e.kind === 'flat' ? e.flat : e.kind === 'stat' ? e.stat : 'both'))).toEqual([
      'execute', 'armour-break', 'tenth-shot', 'execute', 'tenth-shot', 'opening-salvo', 'reserve-rack', 'power-rush', 'opening-salvo', 'escort',
      'emergency-weld', 'repulse', 'spare-heart', 'guard', 'last-stand', 'salvage', 'pressure-valve', 'offers', 'blackout', 'start-energy',
      'power-size', 'power-echo', 'power-chain', 'power-freeze', 'power-fan', 'bomb-heal', 'rerolls', 'counterweight', 'emergency-weld', 'both',
    ]);
  });

  it('boosts Power Shot damage from both levels and gear', () => {
    const optics = PARTS.find(p => p.slot === 'optics')!;
    expect([optics.perLevel, ...optics.perTier]).toEqual([8, 8, 18, 35, 60, 100].map(n => ({ kind: 'stat', stat: 'power-damage', amount: n / 100 })));
  });

  it('covers every weapon across the forks and gives each path two robots, and every part 3 families of gear', () => {
    const weapons = PATHS.flatMap((p) => p.weapons.flat()), robots = PATHS.flatMap((p) => p.robots);
    expect(new Set(weapons).size).toBe(WEAPONS.length - 1);
    expect(new Set(robots).size).toBe(ROBOTS.length - 1);
    for (const p of PATHS) {
      expect(p.forks.map(f => f.level)).toEqual([11, 16, 18]);
      expect(new Set(p.weapons.flat()).size).toBe(4);
      for (const id of p.robots) expect(ROBOTS.find(r => r.id === id)?.path).toBe(p.id);
    }
    for (const part of PARTS) expect(GEAR.filter((g) => g.slot === part.slot)).toHaveLength(3);
    for (const c of Object.values(CRATES)) expect(c.odds.reduce((a, b) => a + b)).toBe(100);
  });
  it('pays enough for a first upgrade even when the very first run ends in wave 1', () => {
    expect(ECONOMY.base).toBeGreaterThanOrEqual(Math.max(partCost(2), levelCost(2)));
  });
});
