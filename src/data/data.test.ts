import { describe, expect, it } from 'vitest';
import { HOOKS, STATS } from '../contracts/content';
import { FIELD_W, TICKS_PER_SECOND } from '../contracts';
import { ASCENSION, ascensionRules, BOSSES, CARDS, CRATES, ECONOMY, ENEMIES, GEAR, partCost, PARTS, PATHS, ROBOTS, STAGES, rustyCost, TUNING, WEAPONS } from './index';

const points = Object.fromEntries(ENEMIES.map((e) => [e.id, e.points]));

describe('content', () => {
  it('introduces six bosses and brings four back with escorts', () => {
    expect(STAGES.map(s => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const finals = STAGES.map(s => s.waves.at(-1)!);
    expect(new Set(finals.slice(0, 6).map(w => w.boss))).toEqual(new Set(BOSSES.map(b => b.id)));
    expect(BOSSES).toHaveLength(6);
    finals.forEach((wave, i) => {
      expect(BOSSES.some(b => b.id === wave.boss)).toBe(true);
      expect(!!Object.keys(wave.enemies).length).toBe(i >= 6);
      expect(wave.elite).toBeUndefined();
    });
  });

  it.each(BOSSES)('$name leaves time to aim even at maximum ascension', boss => {
    const { warningCut } = ascensionRules(ASCENSION.length);
    const reaction = 0.4 * TICKS_PER_SECOND;
    for (const attack of [...boss.attacks, ...boss.second.attacks]) {
      const warning = attack.warnTicks - warningCut;
      const aim = attack.marks.reduce((sum, mark) => sum + mark.need, 0);
      expect(warning).toBeGreaterThanOrEqual(90);
      expect(aim).toBeGreaterThan(0);
      // Even allowing another reaction interval to move between targets.
      expect(aim + attack.marks.length * reaction).toBeLessThanOrEqual(warning);
      for (const mark of attack.marks) {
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
  it('gives every path 3 weapons and 2 robots of its own, and every part 3 families of gear', () => {
    const weapons = PATHS.flatMap((p) => p.weapons), robots = PATHS.flatMap((p) => p.robots);
    expect(new Set(weapons).size).toBe(WEAPONS.length - 1);
    expect(new Set(robots).size).toBe(ROBOTS.length - 1);
    for (const p of PATHS) for (const id of p.robots) expect(ROBOTS.find((r) => r.id === id)?.path).toBe(p.id);
    for (const part of PARTS) expect(GEAR.filter((g) => g.slot === part.slot)).toHaveLength(3);
    for (const c of Object.values(CRATES)) expect(c.odds.reduce((a, b) => a + b)).toBe(100);
  });
  it('pays enough for a first upgrade even when the very first run ends in wave 1', () => {
    expect(ECONOMY.base).toBeGreaterThanOrEqual(Math.max(partCost(2), rustyCost(2)));
  });
});
