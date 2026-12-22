import { describe, expect, it } from 'vitest';
import type { MetaAction, RunResult, Save, StageId } from '../contracts';
import { ACHIEVEMENTS, MODULES, ORDERS, STAGES, TREE, WEAPONS, weaponCost } from '../data';
import { createBuild, weaponStats } from '../sim/build';
import { apply, createMeta, finishRun, runConfig } from './index';
import { clean, loadSave, newSave, pack, unpack, type Box } from './save';

const box = (): Box & { data: Map<string, string> } => { const data = new Map<string, string>(); return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); } }; };
function result(save: Save, stage: StageId, won: boolean, waves = won ? 15 : 9, more: Partial<RunResult> = {}): RunResult {
  return {
    won, wavesCleared: waves, ticks: 1, level: 10, kills: waves * 12, hp: won ? 60 : 0, fusions: ['yellow'], cards: Array<string>(waves).fill('power'), elites: Math.floor(waves / 5), bosses: won ? ['rivetmaw'] : [], blocked: won ? 3 : 0,
    damageByWeapon: { 'seeker-missiles': waves * 300, 'lance-laser': waves * 200 }, config: runConfig(save, { stage, endless: false, seed: 1 }), ...more,
  };
}
const act = (s: Save, a: MetaAction) => { const next = apply(s, a); if (!next) throw new Error(`refused ${JSON.stringify(a)}`); return next; };
const rich = (more: Partial<Save> = {}): Save => ({ ...newSave(), scrap: 100000, runs: 50, stagesWon: STAGES.map((s) => s.id), ...more });

describe('paying out a run', () => {
  it('pays a loss well: at least 40% of a win', () => {
    const s = { ...newSave(), stagesWon: [1] }, win = finishRun(s, result(s, 1, true)).rewards.parts.filter((p) => /Run|wave|Victory/.test(p.label));
    const loss = finishRun(s, result(s, 1, false, 8)).rewards.parts.filter((p) => /Run|wave/.test(p.label));
    const sum = (p: { amount: number }[]) => p.reduce((n, x) => n + x.amount, 0);
    expect(sum(loss)).toBeGreaterThan(sum(win) * 0.4);
  });

  it('adds up, unlocks by stage, and leaves the old save alone', () => {
    const s = newSave(), frozen = JSON.stringify(s), { save, rewards } = finishRun(s, result(s, 1, true));
    expect(JSON.stringify(s)).toBe(frozen);
    expect(rewards.parts.reduce((n, p) => n + p.amount, 0)).toBe(rewards.scrap);
    expect(save.scrap).toBe(rewards.scrap);
    expect(save.weapons['rail-driver']?.level).toBe(1);
    expect(save.loadout).toContain('rail-driver');
    expect(rewards.unlocks.map((u) => u.kind)).toEqual(expect.arrayContaining(['stage', 'weapon', 'feature', 'achievement']));
    expect(finishRun(save, result(save, 1, true)).rewards.unlocks.some((u) => u.kind === 'weapon')).toBe(false);
  });

  it('gives something new or affordable after each of the first 20 runs, even with 2 losses for every win', () => {
    let s = newSave();
    for (let run = 1; run <= 20; run++) {
      const stage = Math.min(10, s.stagesWon.length + 1), out = finishRun(s, result(s, stage, run % 3 === 0, run % 3 === 0 ? 15 : 7 + (run % 4)));
      s = out.save;
      let bought = 0;
      for (;;) {
        const next = [{ kind: 'level-robot', robot: s.robot } as const, ...s.loadout.map((weapon) => ({ kind: 'level-weapon', weapon }) as const), ...TREE.map((n) => ({ kind: 'buy-node', node: n.id }) as const)]
          .map((a) => apply(s, a)).filter((x) => x !== null).sort((a, b) => b.scrap - a.scrap)[0];
        if (!next) break;
        s = next; bought++;
      }
      expect(bought + out.rewards.unlocks.length, `run ${run}`).toBeGreaterThan(0);
    }
  });

  it('helps after losses on the newest stage, and stops once it is won', () => {
    let s = newSave();
    for (let i = 0; i < 3; i++) s = finishRun(s, result(s, 1, false)).save;
    expect(createBuild(runConfig(s, { stage: 1, endless: false, seed: 1 })).stats.damage).toBeCloseTo(1.3);
    s = finishRun(s, result(s, 1, true)).save;
    expect(createBuild(runConfig(s, { stage: 1, endless: false, seed: 1 })).stats.damage).toBe(1);
  });

  it('finishes orders, replaces them, and offers three different modules', () => {
    let s: Save = { ...newSave(), runs: 4, stagesWon: [1, 2] };
    const out = finishRun(s, result(s, 1, true, 15, { kills: 10000, elites: 100, blocked: 100 }));
    s = out.save;
    expect(s.orders).toHaveLength(3);
    expect(new Set(s.moduleOffer).size).toBe(3);
    s = act(s, { kind: 'take-module', module: s.moduleOffer![0]! });
    expect(s).toMatchObject({ moduleOffer: null, equipped: s.modules });
    expect(finishRun(s, result(s, 1, true, 15, { kills: 10000 })).rewards.unlocks.some((u) => u.kind === 'order')).toBe(true);
  });
});

describe('spending', () => {
  it('levels a weapon, opens a trait every 5 levels, and gives everything back on a refund', () => {
    let s = rich();
    for (let i = 1; i < 20; i++) s = act(s, { kind: 'level-weapon', weapon: 'lance-laser' });
    expect(apply(s, { kind: 'level-weapon', weapon: 'lance-laser' })).toBeNull();
    expect(s.weapons['lance-laser']?.traits).toEqual([0, 0, 0, 0]);
    s = act(s, { kind: 'trait', weapon: 'lance-laser', index: 3, option: 1 });
    expect(weaponStats(createBuild(runConfig(s, { stage: 1, endless: false, seed: 1 })), 'seeker-missiles', 1)['power']).toBe(1);
    expect(s.scrap).toBe(100000 - Array.from({ length: 19 }, (_, i) => weaponCost(i + 2)).reduce((a, b) => a + b));
    expect(act(s, { kind: 'refund', what: { weapon: 'lance-laser' } }).scrap).toBe(100000);
  });
  it('buys the whole base in order, refuses to skip, and refunds it', () => {
    let s = rich();
    expect(apply(s, { kind: 'buy-node', node: 'armour-2' })).toBeNull();
    for (const n of TREE) s = act(s, { kind: 'buy-node', node: n.id });
    expect(createBuild(runConfig(s, { stage: 1, endless: false, seed: 1 })).flats).toMatchObject({ 'base-hp': 90, offers: 1, rerolls: 3 });
    expect(act(s, { kind: 'refund', what: 'tree' })).toMatchObject({ scrap: 100000, tree: [] });
  });
  it('refuses what is locked, unowned or too expensive', () => {
    const s = newSave();
    expect(apply({ ...s, scrap: 999 }, { kind: 'level-robot', robot: 'rook' })).toBeNull();
    expect(apply({ ...s, runs: 3 }, { kind: 'level-robot', robot: 'rook' })).toBeNull();
    expect(apply(s, { kind: 'pick-robot', robot: 'nix' })).toBeNull();
    expect(apply(s, { kind: 'loadout', loadout: ['seeker-missiles', 'rail-driver'] })).toBeNull();
    expect(apply(rich({ modules: ['boiler', 'recycler'] }), { kind: 'equip', modules: ['boiler', 'recycler'] })).toBeNull();
  });
});

describe('saves', () => {
  it('survives a damaged newest copy by using the one before', () => {
    const b = box(), meta = createMeta(b);
    meta.act({ kind: 'settings', settings: { speed: 2 } });
    meta.act({ kind: 'settings', settings: { speed: 4 } });
    const newest = [...b.data].find(([, v]) => unpack(v)!.revision === 2)![0];
    b.data.set(newest, b.data.get(newest)!.slice(0, -4));
    expect(loadSave(b).settings.speed).toBe(2);
    b.data.clear();
    expect(loadSave(b)).toEqual(newSave());
  });
  it('moves to another device as text, and refuses nonsense', () => {
    const a = createMeta(box()), b = createMeta(box());
    a.finish(result(a.save, 1, true));
    expect(b.importText(a.exportText())).toBe(true);
    expect({ ...b.save, revision: 0 }).toEqual({ ...a.save, revision: 0 });
    for (const bad of ['', 'hello', btoa('{}'), a.exportText().slice(3)]) expect(b.importText(bad)).toBe(false);
  });
  it('repairs impossible values and drops unknown ids', () => {
    const s = clean({ ...newSave(), scrap: -5, robot: 'ghost', robots: { rook: 99, ghost: 3 }, loadout: ['ghost', 'lance-laser'], tree: ['armour-1', 'armour-3', 'x'], modules: ['boiler', 'boiler'], equipped: ['crowbar'], stagesWon: [1, 1, 77], ascension: 9 })!;
    expect(s).toMatchObject({ scrap: 0, robot: 'rook', robots: { rook: 10 }, loadout: ['lance-laser', 'seeker-missiles', 'siege-rocket', 'cryo-beam', 'rail-driver'], tree: ['armour-1'], modules: ['boiler'], equipped: [], stagesWon: [1], ascension: 1 });
    expect(clean({ version: 99 })).toBeNull();
    expect(unpack(pack(s))).toEqual(s);
  });
});

it('has the promised content with unique ids', () => {
  expect([TREE.length, MODULES.length]).toEqual([40, 24]);
  for (const list of [TREE, MODULES, ORDERS, ACHIEVEMENTS]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
  expect(ORDERS.every((o) => !o.weapon || WEAPONS.some((w) => w.id === o.weapon) || ['rail-driver', 'arc-coil', 'gravity-charge', 'scorch-jet', 'shield-pylon'].includes(o.weapon))).toBe(true);
});

describe('never losing progress', () => {
  const box = () => {
    const data = new Map<string, string>();
    return { data, broken: false, full: false,
      getItem(k: string) { if (this.broken) throw new Error('refused'); return data.get(k) ?? null; },
      setItem(k: string, v: string) { if (this.broken || this.full) throw new Error('full'); data.set(k, v); } };
  };
  const text = (value: object) => { const s = { ...newSave(), ...value }; return btoa(pack(s as Save)); };
  const speed = { kind: 'settings', settings: { speed: 4 } } as const;

  it('keeps a finished run when an older tab changes something', () => {
    const b = box(), old = createMeta(b), now = createMeta(b);
    now.finish(result(now.save, 1, true));
    const scrap = now.save.scrap;
    old.act(speed);
    expect(loadSave(b)).toMatchObject({ runs: 1, scrap, settings: { speed: 4 } });
  });
  it('says when it cannot save, and catches up later', () => {
    const b = box(), m = createMeta(b);
    b.full = true;
    m.finish(result(m.save, 1, true));
    expect(m.saved).toBe(false);
    b.full = false;
    m.act(speed);
    expect(m.saved).toBe(true);
    expect(loadSave(b).runs).toBe(1);
  });
  it('never writes over a save it could not read', () => {
    const b = box();
    const real = createMeta(b); real.finish(result(real.save, 1, true));
    b.broken = true;
    const m = createMeta(b);
    m.act(speed); m.act(speed); m.act(speed);
    b.broken = false;
    m.act(speed);
    expect(loadSave(b)).toMatchObject({ runs: 1, settings: { speed: 4 } });
  });
  it('refuses text that is not a full save, and mends one that lost its unlocks', () => {
    const b = box(), m = createMeta(b);
    m.finish(result(m.save, 1, true));
    expect(m.importText('MW0yNXlxMy57InZlcnNpb24iOjEsInJldmlzaW9uIjowfQ==')).toBe(false);
    expect(m.save.runs).toBe(1);
    expect(m.importText(text({ stagesWon: [1, 2] }))).toBe(true);
    expect(m.save.robots.juno).toBe(1);
    expect(m.save.weapons['rail-driver']?.level).toBe(1);
  });
  it('gives an import the next number here, whatever it had before', () => {
    const b = box(), m = createMeta(b);
    m.act(speed);
    m.importText(text({ revision: Number.MAX_SAFE_INTEGER, scrap: 7 }));
    expect(m.save).toMatchObject({ revision: 2, scrap: 7 });
    m.act({ kind: 'settings', settings: { speed: 2 } });
    expect(loadSave(b)).toMatchObject({ revision: 3, settings: { speed: 2 } });
  });
  it('copies any text out and back', () => {
    const m = createMeta(box());
    m.act({ kind: 'seen', id: '⚙ é' });
    const other = createMeta(box());
    expect(other.importText(m.exportText())).toBe(true);
    expect(other.save.seen).toEqual(['⚙ é']);
  });
  it('does its own unsaved changes again on top of what another tab stored', () => {
    const b = box(), stuck = createMeta(b), other = createMeta(b);
    b.full = true;
    stuck.act(speed); stuck.act({ kind: 'settings', settings: { shake: false } });
    b.full = false;
    other.finish(result(other.save, 1, true));
    stuck.act({ kind: 'settings', settings: { flashes: false } });
    expect(loadSave(b)).toMatchObject({ runs: 1, stagesWon: [1], settings: { speed: 4, shake: false, flashes: false } });
  });
  it('fills an imported loadout that is too small or has one colour', () => {
    const m = createMeta(box());
    expect(m.importText(text({ stagesWon: [1], loadout: ['lance-laser'] }))).toBe(true);
    expect(m.save.loadout).toHaveLength(5);
    expect(m.info.loadoutProblem(m.save.loadout)).toBeNull();
  });
});

describe('Endless pay', () => {
  const endless = (save: Save, stage: StageId) => finishRun(save, result(save, stage, false, 19, { config: runConfig(save, { stage, endless: true, seed: 1 }) }));
  it('does not depend on where it is played', () => {
    expect(endless(rich(), 1).rewards.parts[1]).toEqual(endless(rich(), 10).rewards.parts[1]);
  });
  it('counts the wave the player fell in as reached', () => {
    const { save } = endless(rich(), 3);
    expect(save.bestEndless).toBe(20);
    expect(save.achievements).toContain('endless-20');
  });
});
