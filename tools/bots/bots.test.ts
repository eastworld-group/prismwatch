import { expect, it } from 'vitest';
import type { Command, CreateSim, SimEvent, SimState } from '../../src/contracts';
import { newSave } from '../../src/meta/save';
import { loadoutProblem, runConfig } from '../../src/meta';
import { botConfig } from './config';
import { career, careerReport } from './career';
import { TUNING } from '../../src/data';
import { bots, play, playBatch } from './play';
import { report } from './report';

function fake(commands: Command[] = []): CreateSim {
  return config => {
    const x = Float64Array.of(90, TUNING.gun.x - 71, TUNING.gun.x - 1, TUNING.gun.x + 76);
    const y = new Float64Array(4).fill(150);
    const hp = Float64Array.of(30, 15, 16, 17);
    const state: SimState = {
      config, tick: 0, phase: 'combat', wave: 1, waveTick: 0, kills: 0, hp: 80, maxHp: 100,
      level: 0, light: 0, lightNeeded: 5, picksOwed: 0, rerollsLeft: 1, bansLeft: 1,
      focus: { x: 0, y: 0, active: false, auto: false, byAuto: false, light: 200, capacity: 240 },
      weapons: [{ weapon: 'seeker-missiles', rank: 2, targets: [], cooldown: 0, ramp: 0 }],
      draft: null, cards: [], fusions: [],
      enemies: {
        count: 4, capacity: 4, x, y, hp, maxHp: hp, prevX: x, prevY: y, elite: Uint8Array.of(1, 0, 0, 0),
        id: new Uint32Array(4), kind: new Uint16Array(4), lit: new Uint8Array(4),
        shield: new Float64Array(4), slow: new Float64Array(4),
      },
      projectiles: { count: 0, capacity: 0 } as SimState['projectiles'], ground: { count: 0, capacity: 0 } as SimState['ground'],
      skill: { id: 'barrage', cooldown: 1, cooldownMax: 1, active: 0 }, barrier: null, boss: null, cores: 0,
    };
    const drafts = [
      ['power', 'rank-seeker-missiles', 'build-lance-laser'],
      ['repair', 'rank-seeker-missiles'],
      ['fusion-yellow', 'power'],
      ['sharp-lock', 'laser-split'],
    ];
    const events: SimEvent[] = [];
    let pending: Command | undefined;
    return {
      state,
      send(c) {
        commands.push(c);
        pending = c;
      },
      step() {
        if (pending?.kind === 'focus-start') state.focus.active = true;
        if (pending?.kind === 'pick') {
          state.cards.push(pending.card);
          if (pending.card === 'fusion-yellow') events.push({ kind: 'fusion', tick: state.tick, colour: 'yellow' });
        }
        pending = undefined;
        if (!state.draft) state.tick++;
        if (state.tick === 15) state.enemies.count = 1;
        if (state.tick === 30) state.enemies.elite[0] = 0;
        if (state.tick < 31) return;
        const offers = drafts.shift();
        state.draft = offers ? { level: ++state.level, offers } : null;
        state.phase = offers ? 'draft' : config.seed % 2 ? 'won' : 'lost';
      },
      drainEvents(into) { into.push(...events.splice(0)); },
      hash: () => 0,
      result: () => ({ won: state.phase === 'won', level: state.level, wavesCleared: 1, ticks: state.tick, kills: 4,
        hp: 80, config, fusions: [], cards: [], elites: 0, bosses: [], blocked: 0, damageByWeapon: { 'seeker-missiles': 30, 'lance-laser': 10 } }),
    };
  };
}

it('uses common card priorities and spends manual charge only on crowds or elites', () => {
  for (const bot of bots) {
    const commands: Command[] = [];
    const trial = play(fake(commands), bot, 1, 1);
    expect(trial).toMatchObject({ won: true, seed: 1, bot });
    if (bot !== 'random') expect(trial).toMatchObject({
      picks: ['build-lance-laser', 'rank-seeker-missiles', 'fusion-yellow', 'laser-split'], fusionWave: 1,
    });
    const locks = commands.filter(c => c.kind !== 'pick');
    if (bot === 'focus') {
      expect(locks).toMatchObject([
        { kind: 'focus-start', tick: 0 }, { kind: 'focus-aim', tick: 15 }, { kind: 'focus-end', tick: 30 },
      ]);
      const [crowd, elite] = locks;
      if (crowd?.kind !== 'focus-start' || elite?.kind !== 'focus-aim') throw Error('missing aim');
      expect(Math.abs(crowd.x - TUNING.gun.x)).toBeLessThan(10);
      expect(elite.x).toBeLessThan(100);
      expect(Number.isInteger(crowd.x) && Number.isInteger(crowd.y)).toBe(true);
    } else if (bot === 'sensible-auto') {
      expect(locks).toMatchObject([{ kind: 'auto-focus', enabled: true, tick: 0 }]);
    } else expect(locks).toEqual([]);
  }
});

it('replays identical seeds across batch sizes and reports win intervals and damage', () => {
  const batch = (first: number, last: number) => playBatch(fake(), { first, last, stage: 1 });
  const all = batch(1, 10);
  expect(all).toHaveLength(40);
  expect([...batch(1, 4), ...batch(5, 10)]).toEqual(all);
  const output = report(all, 10, 1);
  expect(output).toContain('| sensible | 10 | 50.0% | 23.7%–76.3% | 1.00 | 80.00 | 4.00 | 1.00 | 100.0% |');
  expect(output).toContain('| random | 75.0% | 25.0% | 0.0% | 0.0% |');
  expect(output).toContain('| Reactor boost | 20 |');
  expect(output).toContain('Failed runs (0)');
});

it('isolates thrown, overlong and non-finite runs and reports their seeds', () => {
  const broken: CreateSim = config => {
    if (config.seed === 1) throw Error('boom');
    const sim = fake()(config);
    if (config.seed === 2) return { ...sim, state: { ...sim.state, tick: 60001 } };
    if (config.seed === 3) sim.state.enemies.hp[0] = NaN;
    if (config.seed === 4) sim.drainEvents = into => into.push({ kind: 'base-hit', x: 0, amount: Infinity, tick: 0, hp: 0 });
    return sim;
  };
  const output = report(playBatch(broken, { first: 1, last: 5, stage: 1 }), 5, 1);
  expect(output).toContain('Failed runs (16)');
  expect(output).toContain('random seed 1, tick 0: Error: boom');
  expect(output).toContain('focus seed 2, tick 60001: Error: passed 60,000 ticks');
  expect(output).toContain('sensible-auto seed 3, tick 0: Error: non-finite enemy');
  expect(output).toContain('sensible seed 4, tick 0: Error: non-finite value');
  expect(output).toContain('| random | 1 | 100.0%');
});

it('counts repeat picks separately but counts each run only once for card win rates', () => {
  const result = fake()(botConfig(1, 1)).result()!;
  const common = { result, stage: 1, encounters: [], blocks: {}, bot: 'random' as const, wave: 3, damage: {}, offered: ['power', 'power'] };
  const output = report([
    { ...common, seed: 1, won: true, hp: 20, picks: ['power', 'power'] },
    { ...common, seed: 2, won: false, hp: 0, picks: ['power'] },
  ], 2, 1);
  expect(output).toContain('| Reactor boost | 4 | 3 | 75.0% | 2 | 50.0% |');
  expect(output).not.toMatch(/NaN|Infinity/);
});

it('uses the real starting kit and keeps synthetic loadouts reproducible across bots', () => {
  const fresh = newSave();
  expect(botConfig(8, 1)).toEqual(runConfig(fresh, { seed: 8, stage: 1, endless: false }));
  const max = botConfig(9, 3, { save: 'max', endless: true });
  const mid = botConfig(9, 3, { save: 'mid' });
  expect(max.robotLevel).toBeGreaterThan(mid.robotLevel);
  expect(max.effects.length).toBeGreaterThan(mid.effects.length);
  expect(max.endless).toBe(true);
  const trials = playBatch(fake(), { first: 9, last: 9, stage: 3, loadout: 'random' });
  const expected = botConfig(9, 3, { loadout: 'random' }).loadout;
  expect(new Set(expected).size).toBe(5);
  for (const t of trials) {
    if ('error' in t) throw Error(t.error);
    expect(t.result.config.loadout).toEqual(expected);
  }
});

it('aims at the first unfinished mark, fires on a boss or eight close enemies, and leaves random alone', () => {
  for (const bot of ['random', 'sensible'] as const) for (const n of [7, 8, 0]) {
    const commands: Command[] = [];
    const create: CreateSim = config => {
      const sim = fake(commands)(config);
      const s = sim.state as SimState;
      s.skill.cooldown = 0;
      if (!n) s.boss = {
        boss: 'rivetmaw', id: 1, second: false, stunned: 0,
        attack: { id: 'warn', tick: 0, warnTicks: 120, marks: [
          { x: 120, y: 90, radius: 10, need: 30, lit: 30 },
          { x: 304, y: 101, radius: 10, need: 30, lit: 4 },
        ] },
      };
      if (n) {
        const e = s.enemies;
        const xy = new Float64Array(n).fill(500);
        Object.assign(e, { count: n, capacity: n, x: xy, y: xy, prevX: xy, prevY: xy, hp: xy, maxHp: xy, shield: xy, slow: xy });
      }
      return sim;
    };
    expect(play(create, bot, 1, 1)).toMatchObject({ won: true });
    const first = commands.filter(c => c.tick === 0);
    expect(first.some(c => c.kind === 'skill')).toBe(bot === 'sensible' && n !== 7);
    if (bot === 'sensible' && !n) expect(first).toContainEqual(expect.objectContaining({ kind: 'focus-start', x: 304, y: 101 }));
    if (bot === 'random') expect(first).toEqual([]);
  }
});

it('runs 60 consecutive meta payouts and spends on the active loadout', () => {
  const configs: SimState['config'][] = [];
  const c = career(config => {
    configs.push(config);
    return fake()(config);
  }, 1);
  expect(c.error).toBeUndefined();
  expect(c.runs).toHaveLength(60);
  expect(configs[0]!.loadout).toEqual(newSave().loadout);
  expect(loadoutProblem(newSave(), configs[0]!.loadout)).toBeNull();
  expect(configs[1]!.stage).toBe(2);
  expect(configs[1]!.loadout).toContain('rail-driver');
  expect(configs[1]!.effects.length).toBeGreaterThan(configs[0]!.effects.length);
  expect(c.longest).toBe(1);
  expect(c.cleared).toBe(19);
  expect(c.runs.reduce((a, r) => a + r.earned - r.spent, 0)).toBe(c.runs.at(-1)!.bank);
  expect(careerReport([c])).toContain('Weapon · Rail Driver | 1 | 1 / 1 / 1');
});
