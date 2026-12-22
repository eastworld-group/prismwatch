import { expect, it, vi } from 'vitest';
import type { RunConfig, SimEvent, SimState, WeaponId } from '../../contracts';
import { CARDS, TUNING, WEAPONS } from '../../data';
import { Rng } from '../rng';
import type { Run } from '../run';
import { draft } from './index';

// No Phase 2 card has a card prerequisite yet.
vi.mock('../../data', async original => {
  const data = await original<typeof import('../../data')>();
  const gated = { ...data.CARDS.find(c => c.id === 'power')!, id: 'after-repair', needs: { cards: ['repair'] } };
  return { ...data, CARDS: [...data.CARDS, gated] };
});

const loadout = WEAPONS.map(w => w.id);
function weapon(weapon: WeaponId, rank = 1) {
  return { weapon, rank, cooldown: 0, targets: [], ramp: 0 };
}

function makeRun(seed = 1, weapons = loadout, level = 2, picksOwed = 1) {
  const config: RunConfig = { seed, loadout: weapons, robot: 'rook', stage: 1, ascension: 0, effects: [], endless: false, robotLevel: 1 };
  const events: SimEvent[] = [];
  const state: SimState = {
    config, tick: 1200, wave: 1, waveTick: 1200, kills: 0, phase: 'combat', hp: 50, maxHp: 100,
    light: 0, lightNeeded: TUNING.energyFirstLevel + level * TUNING.energyPerLevel, level, picksOwed, cards: [], fusions: [],
    weapons: [weapon(weapons[0]!)], draft: null, rerollsLeft: TUNING.rerolls, bansLeft: TUNING.bans,
    focus: { active: false, auto: false, byAuto: false, x: 0, y: 0, light: 10, capacity: 288 },
    enemies: {} as SimState['enemies'], projectiles: {} as SimState['projectiles'], ground: {} as SimState['ground'],
    skill: { id: 'barrage', cooldown: 0, cooldownMax: 1, active: 0 }, barrier: null, boss: null, cores: 0,
  };
  const run: Run = {
    state, build: draft.createBuild(config), draftRng: new Rng(seed), combatRng: new Rng(seed),
    emit: event => events.push(event),
  };
  return { ...run, events };
}

const offers = (run: Run) => run.state.draft!.offers;
const builds = (run: Run) => offers(run).filter(id => id.startsWith('build-'));
function exhaust(run: Run, ...except: string[]) {
  for (const c of CARDS) {
    if (!except.includes(c.id)) run.state.cards.push(...Array<string>(c.maxCopies).fill(c.id));
  }
}

it('applies passive and permanent stats additively and pays several levels without opening', () => {
  const run = makeRun(1, loadout, 1, 0);
  const build = draft.createBuild({ ...run.state.config, effects: [{ kind: 'stat', stat: 'energy', amount: 0.5 }, { kind: 'stat', stat: 'focus-capacity', amount: 0.1 }] });
  expect(build.stats['focus-capacity']).toBeCloseTo(1.3);
  expect(build.stats.damage).toBe(1);
  draft.gainEnergy({ ...run, build }, 23);
  expect(run.state).toMatchObject({ light: 1.5, lightNeeded: 17, level: 4, picksOwed: 3, phase: 'combat', draft: null });
  draft.open(run);
  draft.command(run, { kind: 'pick', card: builds(run)[0]! });
  expect(run.state.draft?.level).toBe(3);
  expect(run.state.weapons[1]).toEqual(weapon(run.state.cards[0]!.slice(6) as WeaponId));
  draft.command(run, { kind: 'skip' });
  draft.command(run, { kind: 'skip' });
  expect(run.state).toMatchObject({ hp: 50 + 2 * TUNING.skipRepair, picksOwed: 0, draft: null, phase: 'combat' });
  expect(run.events.map(e => e.kind === 'draft-open' ? e.level : e.kind)).toEqual([2, 3, 4, 'draft-close']);
});

it('offers distinct live cards, repeats deterministically and reserves builds across seeds', () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 200; seed++) {
    const run = makeRun(seed, ['lance-laser', 'cryo-beam', 'siege-rocket'], 4, 3);
    const twin = makeRun(seed, [...run.state.config.loadout], 4, 3);
    twin.combatRng.float();
    for (const r of [run, twin]) {
      r.state.cards.push('power', 'power', 'power', 'power');
      draft.open(r);
      expect(builds(r)).toHaveLength(2);
    }
    for (let i = 0; i < 3; i++) {
      expect(offers(run)).toEqual(offers(twin));
      expect(new Set(offers(run)).size).toBe(TUNING.offers);
      expect(builds(run).length).toBeGreaterThanOrEqual(1);
      for (const c of offers(run)) seen.add(c);
      for (const r of [run, twin]) draft.command(r, { kind: 'skip' });
    }
  }
  expect([...seen].sort()).toEqual([
    'build-cryo-beam', 'build-siege-rocket', 'rank-lance-laser', 'red-core', 'big-battery', 'sharp-lock',
    'scavenger', 'laser-split', 'lock-blast', 'armour-break', 'execute', 'repulse', 'repair',
  ].sort());
});

it('draws in proportion to weight, checks minLevel and stops at the last rank', () => {
  let common = 0;
  for (let seed = 0; seed < 1000; seed++) {
    const r = makeRun(seed, ['seeker-missiles'], 6);
    exhaust(r, 'rank-seeker-missiles', 'free-missile', 'power', 'repair', 'execute');
    r.state.weapons[0]!.rank = 4;
    draft.open(r);
    if (offers(r)[0] === 'power') common++;
    expect(offers(r)).not.toContain('rank-seeker-missiles');
  }
  // Power's weight is 8 of 21. A uniform draw would give about 250.
  expect(common).toBeGreaterThan(330);
  expect(common).toBeLessThan(430);
  const r = makeRun(1, ['seeker-missiles'], 5);
  exhaust(r, 'free-missile', 'last-stand');
  draft.open(r);
  expect(offers(r)).toEqual(['last-stand']);
});

it('unlocks a dependent card only after its prerequisite is picked', () => {
  const r = makeRun(1, loadout, 3, 2);
  exhaust(r, 'repair', 'after-repair');
  draft.open(r);
  expect(offers(r)).toEqual(['repair']);
  draft.command(r, { kind: 'pick', card: 'repair' });
  expect(offers(r)).toContain('after-repair');
});

it('guarantees fusions immediately at the fusion rank and until chosen or banned', () => {
  for (let seed = 0; seed < 100; seed++) {
    const r = makeRun(seed, loadout, 9, 5);
    r.state.weapons = [weapon('seeker-missiles', TUNING.fusion.rank), weapon('lance-laser', TUNING.fusion.rank - 1), weapon('siege-rocket')];
    exhaust(r, 'rank-lance-laser', 'build-cryo-beam', 'fusion-yellow', 'repair');
    draft.open(r);
    expect(offers(r)).not.toContain('fusion-yellow');
    draft.command(r, { kind: 'pick', card: 'rank-lance-laser' });
    expect(r.state.weapons[1]!.rank).toBe(TUNING.fusion.rank);
    expect(offers(r)).toContain('fusion-yellow');
    draft.command(r, { kind: 'skip' });
    draft.command(r, { kind: 'reroll' });
    expect(offers(r)).toEqual(expect.arrayContaining(['fusion-yellow', 'build-cryo-beam']));
    const kind = seed % 2 ? 'ban' : 'pick';
    draft.command(r, { kind, card: 'fusion-yellow' });
    expect(offers(r)).not.toContain('fusion-yellow');
    expect(r.state.fusions).toEqual(kind === 'pick' ? ['yellow'] : []);
    expect(r.events.filter(e => e.kind === 'fusion')).toEqual(
      kind === 'pick' ? [{ kind: 'fusion', tick: 1200, colour: 'yellow' }] : []);
  }
  const r = makeRun(42, loadout, 10);
  r.state.weapons = loadout.map(id => weapon(id, 3));
  draft.open(r);
  expect(offers(r)).toEqual(['fusion-yellow', 'fusion-cyan', 'fusion-magenta']);
});

it('rerolls without repeats, bans in place for the run and ignores invalid or spent commands', () => {
  for (let seed = 0; seed < 100; seed++) {
    const r = makeRun(seed, loadout, 5, 3);
    draft.open(r);
    draft.command(r, { kind: 'skip' });
    const first = offers(r);
    draft.command(r, { kind: 'pick', card: 'bogus' });
    draft.command(r, { kind: 'ban', card: 'bogus' });
    draft.command(r, { kind: 'skill' });
    expect(offers(r)).toEqual(first);
    draft.command(r, { kind: 'reroll' });
    const second = offers(r);
    const repeats = second.filter(id => first.includes(id));
    // Nine weapons leave enough other choices that a reroll never repeats one.
    expect(repeats).toEqual([]);
    const card = second[0]!;
    const hash = draft.hash(r, 123);
    draft.command(r, { kind: 'ban', card });
    expect(draft.hash(r, 123)).not.toBe(hash);
    const third = offers(r);
    expect(third.slice(1)).toEqual(second.slice(1));
    expect(new Set(third).size).toBe(3);
    expect(builds(r).length).toBeGreaterThan(0);
    draft.command(r, { kind: 'ban', card: third[1]! });
    draft.command(r, { kind: 'reroll' });
    expect(offers(r)).toEqual(third);
    expect(third).not.toContain(card);
    draft.command(r, { kind: 'skip' });
    expect(offers(r)).not.toContain(card);
  }
});

it('offers a short pool, repeats only as needed and skips empty drafts including after ban', () => {
  const r = makeRun(1, loadout, 4, 3);
  exhaust(r, 'repair', 'execute');
  draft.open(r);
  draft.command(r, { kind: 'reroll' });
  expect([...offers(r)].sort()).toEqual(['execute', 'repair']);
  draft.command(r, { kind: 'pick', card: 'execute' });
  expect(offers(r)).toEqual(['repair']);
  r.state.hp = 99;
  draft.command(r, { kind: 'ban', card: 'repair' });
  expect(r.state).toMatchObject({ picksOwed: 0, hp: 100, phase: 'combat', draft: null });
});

it('uses every fresh option before repeating a card in a small pool', () => {
  for (let seed = 0; seed < 50; seed++) {
    const r = makeRun(seed);
    exhaust(r, 'repair', 'execute', 'power', 'sharp-lock');
    draft.open(r);
    const first = offers(r);
    draft.command(r, { kind: 'reroll' });
    expect(new Set([...first, ...offers(r)]).size).toBe(4);
    expect(new Set(offers(r)).size).toBe(3);
  }
});

it('stacks hooks and adds the new health and charge immediately', () => {
  const r = makeRun(1, loadout, 4, 4);
  exhaust(r, 'repair', 'big-battery');
  draft.open(r);
  for (const card of ['repair', 'big-battery', 'repair', 'big-battery']) draft.command(r, { kind: 'pick', card });
  expect(r.build.hooks.get('repair')).toEqual({ copies: 2, params: { max: 20, perWave: 4 } });
  expect(r.state).toMatchObject({ hp: 90, maxHp: 140, focus: { light: 178, capacity: 456 } });
  expect(r.build.stats['focus-capacity']).toBeCloseTo(1.9);
});
