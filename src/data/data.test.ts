import { describe, expect, it } from 'vitest';
import { HOOKS, STATS } from '../contracts/content';
import { CARDS, ENEMIES, STAGES, TUNING, WEAPONS } from './index';

const points = Object.fromEntries(ENEMIES.map((e) => [e.id, e.points]));

describe('content', () => {
  for (const stage of STAGES) {
    it(`stage ${stage.id} has ${TUNING.waves} waves that spend their budget exactly`, () => {
      expect(stage.waves.length).toBe(TUNING.waves);
      stage.waves.forEach((w, i) => {
        const spent = Object.entries(w.enemies).reduce((sum, [id, n]) => sum + points[id]! * n, 0) + (w.elite?.points ?? 0);
        expect(spent, `wave ${i + 1}`).toBe(10 + 4 * (i + 1));
      });
    });
  }
  it('has unique ids and 4 ranks a weapon, with new behaviour at ranks 2 and 4', () => {
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
    for (const w of WEAPONS) expect(w.ranks.map((r) => Boolean(r.behaviour))).toEqual([false, true, false, true]);
  });
  it('has a card for every stat and behaviour, and at least half the cards change behaviour', () => {
    const stats = CARDS.flatMap((c) => (c.effect.kind === 'stat' ? [c.effect.stat] : []));
    const hooks = CARDS.flatMap((c) => (c.effect.kind === 'behaviour' ? [c.effect.hook] : []));
    expect(new Set(stats)).toEqual(new Set(STATS));
    expect(new Set(hooks)).toEqual(new Set(HOOKS));
    expect(stats.length).toBeLessThanOrEqual(CARDS.length / 2);
  });
});
