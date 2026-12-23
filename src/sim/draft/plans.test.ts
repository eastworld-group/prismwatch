import { expect, it } from 'vitest';
import type { CardId, RunConfig } from '../../contracts';
import { CARDS, PLAN_FAMILY, PLANS, TUNING } from '../../data';
import { createBattle, type Battle } from '../core/battle';
import { createSim } from '../index';
import { draft } from './index';

const base: RunConfig = { seed: 5, stage: 4, endless: false, robot: 'juno', gunTier: 2, loadout: ['lance-laser', 'scorch-jet', 'cryo-beam'], ready: [{ weapon: 'scorch-jet', rank: 1 }], effects: [], turrets: [], ascension: 0, plans: true };
const start = (config: Partial<RunConfig> = {}) => createBattle({ ...base, ...config }, draft);
const pick = (run: Battle, card: CardId) => draft.command(run, { kind: 'pick', card });
const family = (id: CardId) => CARDS.find(c => c.id === id)!.family;
const seeds = Array.from({ length: 200 }, (_, i) => i);

it('sends other guests at other waves, the same ones for the same seed, and never where a short cut leads past', () => {
  const seen = new Set<string>(), guests = new Set<string>();
  for (const seed of seeds) {
    const { stops } = start({ seed }).state;
    expect(stops).toEqual(start({ seed }).state.stops);
    expect(stops).toMatchObject({ 1: 'planner', 3: 'crossroads', 7: 'crossroads', 11: 'crossroads' });
    const mine = Object.entries(stops).filter(([, v]) => (TUNING.guests.pool as readonly string[]).includes(v!));
    expect(mine).toHaveLength(2);
    expect(new Set(mine.map(([, v]) => v)).size).toBe(2);
    for (const [w, v] of mine) { expect([4, 5, 8, 10]).toContain(Number(w)); guests.add(v!); }
    seen.add(JSON.stringify(stops));
  }
  expect(guests.size).toBe(TUNING.guests.pool.length);
  expect(seen.size).toBeGreaterThan(40);
  expect(start({ plans: false }).state.stops).toEqual(TUNING.visitors);
});

it('offers two families and a trade, the first one a family of a weapon in hand', () => {
  for (const seed of seeds) {
    const run = start({ seed });
    draft.open(run, 'planner');
    const plans = run.state.draft!.offers.map(id => PLANS.find(p => `plan-${p.id}` === id)!);
    expect(['fire']).toContain(plans[0]!.family);
    expect(plans[1]!.family && plans[1]!.family !== plans[0]!.family).toBe(true);
    expect(plans[2]!.family).toBeNull();
  }
});

it('brings the family of the plan into every choice and pays for each card of it', () => {
  let own = 0;
  for (const seed of seeds.slice(0, 40)) {
    const run = start({ seed });
    pickPlan(run, 'fire');
    const before = run.build.stats.damage;
    run.state.picksOwed = 1;
    draft.open(run);
    const fire = run.state.draft!.offers.filter(id => family(id) === 'fire');
    expect(fire.length).toBeGreaterThan(0);
    own += fire.length;
    pick(run, fire[0]!);
    expect(run.build.stats.damage).toBeCloseTo(before + PLAN_FAMILY.damage * run.build.base!.damage);
  }
  expect(own).toBeGreaterThan(45);
});
function pickPlan(run: Battle, id: string) {
  draft.open(run, 'planner');
  run.state.draft = { ...run.state.draft!, offers: [`plan-${id}`] };
  pick(run, `plan-${id}`);
  expect(run.state).toMatchObject({ plan: id, draft: null, phase: 'combat' });
}

it('takes both sides of a trade', () => {
  const run = start(), { maxHp } = run.state;
  pickPlan(run, 'glass');
  expect(run.state.maxHp).toBe(maxHp + Math.round(maxHp * -0.5));
  expect(run.state.hp).toBe(run.state.maxHp);
  expect(run.build.stats.damage).toBeCloseTo(1.8 * run.build.base!.damage);
  const other = start();
  pickPlan(other, 'collector');
  expect(other.state.rerollsLeft).toBe(TUNING.rerolls + 3);
});

it('copies a card twice, whatever its limit, and never one that gains nothing', () => {
  const run = start();
  run.state.cards.push('power', 'power-fan', 'flare-tip', 'spare-fire', 'giant-hunter');
  draft.open(run, 'copier');
  expect([...run.state.draft!.offers].sort()).toEqual(['giant-hunter']);
  expect(run.state.draft!.worth).toBe(2);
  pick(run, 'giant-hunter');
  expect(run.state.cards.filter(c => c === 'giant-hunter')).toHaveLength(3);
});

it('keeps bans at the copier and the smith, and never copies what would multiply or go below zero', () => {
  const run = start();
  run.state.cards.push('furnace-rain', 'power', 'giant-hunter');
  run.state.picksOwed = 1;
  draft.open(run);
  run.state.draft!.offers = ['giant-hunter', 'rank-lance-laser'];
  draft.command(run, { kind: 'ban', card: 'giant-hunter' });
  draft.open(run, 'copier');
  expect(run.state.draft!.visitor).toBe('mechanic');
  run.state.bansLeft = 1;
  run.state.draft = { level: 1, offers: ['rank-lance-laser', 'power'], visitor: null, worth: 1 };
  draft.command(run, { kind: 'ban', card: 'rank-lance-laser' });
  draft.open(run, 'smith');
  expect(run.state.draft!.offers).toEqual(['rank-scorch-jet']);
});

it('sends the mechanic when there is nothing to copy or to forge', () => {
  const run = start();
  draft.open(run, 'copier');
  expect(run.state.draft!.visitor).toBe('mechanic');
  const done = start();
  for (const w of done.state.weapons) w.rank = 4;
  draft.open(done, 'smith');
  expect(done.state.draft!.visitor).toBe('mechanic');
});

it('raises a weapon two ranks at the smith', () => {
  const run = start();
  draft.open(run, 'smith');
  expect(run.state.draft!.offers).toEqual(['rank-lance-laser', 'rank-scorch-jet']);
  pick(run, 'rank-lance-laser');
  expect(run.state.weapons[0]!.rank).toBe(3);
});

it('wins and loses at the wreck, and never kills the city', () => {
  const results = new Set<boolean>();
  for (const seed of seeds.slice(0, 30)) {
    const run = start({ seed });
    run.state.hp = 2;
    draft.open(run, 'wreck');
    pick(run, 'wreck-button');
    const event = run.events.find(e => e.kind === 'gamble');
    if (event?.kind !== 'gamble') throw Error('No gamble');
    results.add(event.won);
    // A win deals three rare cards at once.
    if (event.won) expect(run.state.draft).toMatchObject({ visitor: null, worth: 3 }); else expect(run.state.draft).toBeNull();
    expect(run.state.hp).toBeGreaterThan(0);
  }
  expect(results.size).toBe(2);
});

it('starts the boss with the scars of earlier tries, and says what is left', () => {
  const play = (bossScar: number) => {
    const sim = createSim({ ...base, stage: 1, bossScar, effects: [{ kind: 'flat', flat: 'base-hp', amount: 1e7 }] });
    let seq = 0;
    sim.send({ tick: 0, seq: seq++, kind: 'auto-aim', enabled: true });
    while (!sim.state.boss || sim.state.wave < 15) {
      if (sim.state.draft) sim.send({ tick: sim.state.tick, seq: seq++, kind: 'skip' });
      sim.step();
    }
    const { enemies: e, boss } = sim.state, i = e.id.indexOf(boss!.id);
    return e.hp[i]! / e.maxHp[i]!;
  };
  expect(play(0)).toBeGreaterThan(0.95);
  expect(play(0.4)).toBeLessThanOrEqual(0.6);
  expect(play(0.4)).toBeGreaterThan(0.55);
});
