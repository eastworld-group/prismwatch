import { expect, it } from 'vitest';
import { createSim } from '../../src/sim';
import { career, type Sample } from './career';
import { cardStats, insightReport } from './report';

const base: Sample = { stage: 1, wave: 15, won: true, seconds: 100, earned: 30, spent: 25, bought: 1, evolutions: 0,
  main: 'popgun', build: 'rusty / base', damageByWeapon: { popgun: 80 }, damageByTurret: {}, powerDamage: 20,
  held: ['power'], offered: ['power', 'repair', 'power'], taken: ['power', 'power'] };

it('weights by holding runs at each stage, with one win per run and a minimum for every flag', () => {
  const loss = { ...base, won: false, held: [], taken: [], offered: [] };
  const samples = [...Array<Sample>(30).fill(base), ...Array<Sample>(30).fill(loss),
    { ...base, stage: 2, won: false }, ...Array<Sample>(100).fill({ ...loss, stage: 2 })];
  const stats = cardStats(samples);
  expect(stats.some(c => c.id === 'spare-shock')).toBe(false);
  const card = stats.find(c => c.id === 'power')!;
  expect(card).toMatchObject({ held: 31, wins: 30, offered: 62, taken: 62, flag: 'Strong' });
  expect(card.baseline).toBeCloseTo(15 / 31);
  expect(stats.find(c => c.id === 'repair')!.flag).toBe('Never taken');
  expect(cardStats(samples.slice(0, 14)).every(c => !c.flag)).toBe(true);
  expect(cardStats(samples.map(r => ({ ...r, won: !r.won }))).find(c => c.id === 'power')!.flag).toBe('Weak');
});

it('reports closed evolution intervals within careers, pooled damage and boss losses among losses', () => {
  const evolved = { ...base, evolutions: 1 }, lost = { ...base, won: false, bought: 0, wave: 3 };
  const text = insightReport([[{ ...evolved, won: false, bossLeft: 0.2 }, lost, evolved], [base], [lost]], 'lazy', 2, 1);
  expect(text).toContain('| 1 | 5 | 2 | 2 / 3 | 3×2, 15×3 | — | 1/3 (33.3%) |');
  expect(text).toContain('popgun 80.0%, power 20.0%');
  expect(text).toContain('30.0 | 25.0 | 2 |');
  expect(text).toContain('2 runs across 1 completed');
});

it('measures only the requested runs after warming up and keeps draft decisions separate from holdings', () => {
  const c = career(createSim, 1, 2, 'random', 2, undefined, 2);
  expect(c.error).toBeUndefined();
  expect(c.samples).toHaveLength(2);
  expect(c.samples[0]!.stage).toBe(2);
  expect(c.runs.length).toBeGreaterThan(2);
  for (const r of c.samples) {
    expect(new Set(r.held).size).toBe(r.held.length);
    expect(r.taken.every(id => r.held.includes(id) && r.offered.includes(id))).toBe(true);
  }
});
