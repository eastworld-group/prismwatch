import { describe, expect, it } from 'vitest';
import type { MetaAction, RunResult, Save } from '../contracts';
import { ECONOMY, MILESTONES, PART_MAX, PARTS, PATH_MAX, TRAITS, WEAPON_MAX, robotLevelEffect, weaponLevelEffect } from '../data';
import { apply, createMeta, finishRun, runConfig } from './index';
import { infoFor } from './info';
import { clean, loadSave, newSave, pack, toText, type Box } from './save';

const options = { stage: 1, endless: false, seed: 17 };
const rich = (extra: Partial<Save> = {}): Save => ({ ...newSave(), rusty: 5, runs: 2, coins: 100000, ...extra });
function result(s: Save, wavesCleared: number, extra: Partial<RunResult> = {}): RunResult {
  return {
    config: runConfig(s, options), won: false, wavesCleared, ticks: 1, level: 1, kills: 0, hp: 0,
    fusions: [], cards: [], elites: 0, bosses: [], blocked: 0, damageByWeapon: {}, coins: 0, ...extra,
  };
}

function act(s: Save, a: MetaAction) {
  const next = apply(s, a);
  if (!next) throw new Error(`Refused ${JSON.stringify(a)}`);
  return next;
}

function level(s: Save, times: number, action: MetaAction = { kind: 'level-robot' }) {
  for (let i = 0; i < times; i++) s = act(s, action);
  return s;
}

function memory(): Box & { data: Map<string, string>; broken: boolean; full: boolean } {
  const data = new Map<string, string>();
  return {
    data, broken: false, full: false,
    getItem(k: string) { if (this.broken) throw new Error('refused'); return data.get(k) ?? null; },
    setItem(k: string, v: string) { if (this.full) throw new Error('full'); data.set(k, v); },
  };
}

describe('a career', () => {
  it('goes from a loss to an equipped robot and its first side weapon', () => {
    const box = memory(), m = createMeta(box);
    expect(m.info.power).toBe(10);
    expect(m.runConfig(options).loadout).toEqual(['popgun']);
    expect(m.info.powerAfter({ kind: 'level-robot' })).toBeNull();
    expect(m.act({ kind: 'open-path', path: 'laser' })).toBe(false);
    const loss = m.finish(result(m.save, 3));
    expect(loss.next.text).toContain('Salvage');
    expect(loss.coins).toBe(ECONOMY.base + ECONOMY.perWave * 3);
    expect(m.openCrate('salvage')).toHaveLength(2);
    expect(m.openCrate('salvage')).toBeNull();
    expect(m.info.power).toBeGreaterThan(10);
    const upgrade = { kind: 'level-part', slot: 'loader' } as const;
    const preview = m.info.powerAfter(upgrade);
    expect(m.save.parts.loader.level).toBe(1);
    expect(m.act(upgrade)).toBe(true);
    expect(m.info.power).toBe(preview);
    for (let i = 0; i < 4; i++) {
      m.finish(result(m.save, 5));
      expect(m.act({ kind: 'level-robot' })).toBe(true);
    }
    expect(m.info.orders).toHaveLength(3);
    expect(m.info.next.text).toContain('path');
    expect(m.act({ kind: 'open-path', path: 'missile' })).toBe(true);
    expect(m.act({ kind: 'open-path', path: 'laser' })).toBe(false);
    expect(m.save.robot).toBe('rook');
    expect(m.info.slots.map(w => w.opensAt)).toEqual([null, 3, 6, 5, 8]);
    expect(m.runConfig(options).effects[0]).toEqual(robotLevelEffect(ECONOMY.robot.pathStart + 1));
    for (let i = 0; i < 5; i++) m.finish(result(m.save, 15, { won: true }));
    expect(m.act({ kind: 'open-path', path: 'laser' })).toBe(true);
    expect(m.save.robot).toBe('juno');
    expect(m.act({ kind: 'pick-robot', robot: 'rook' })).toBe(true);
    for (let i = 0; i < 4; i++) expect(m.act({ kind: 'level-robot' })).toBe(true);
    expect(m.runConfig(options).loadout).toEqual(['seeker-missiles', 'siege-rocket', 'lance-laser']);
    expect(createMeta(box).save).toEqual(m.save);
    expect(m.act({ kind: 'pick-robot', robot: 'rusty' })).toBe(true);
    expect(m.runConfig(options).loadout).toEqual(['popgun']);
    expect(m.info.weaponCost('popgun')).toBeNull();
  });

  it('accounts for every coin, rotating missions and one-time crates, with separate Endless records', () => {
    const s = clean(rich())!, original = pack(s);
    const win = result(s, 15, { won: true, coins: 81, elites: 3, kills: 180, bosses: ['rivetmaw'] });
    const out = finishRun(s, win);
    expect(pack(s)).toBe(original);
    expect(out.rewards.gear).toHaveLength(Math.floor(15 / ECONOMY.wavesPerPiece) + win.elites);
    expect(out.rewards.parts.reduce((n, p) => n + p.amount, 0)).toBe(out.rewards.coins);
    expect(out.save.coins - s.coins).toBe(out.rewards.coins);
    expect(out.rewards.parts).toContainEqual({ label: 'Found in battle', amount: 81 });
    expect(out.rewards.crates.map(c => c.crate)).toEqual(MILESTONES.map(c => c.crate));
    expect(out.rewards.unlocks.map(u => u.kind)).toEqual(expect.arrayContaining(['stage', 'feature', 'achievement', 'order']));
    expect(out.save.ordersDone).toBe(2);
    expect(new Set(out.save.orders.map(o => o.id)).size).toBe(3);
    const repeat = finishRun(out.save, result(out.save, 5));
    expect(repeat.save.ordersDone).toBe(3);
    expect(repeat.rewards.crates).toEqual([{ crate: 'salvage', why: 'Missions' }]);
    const endless = finishRun(newSave(), result(s, 19, { config: { ...win.config, endless: true } }));
    expect(endless.rewards.crates).toEqual([]);
    expect(endless.save.bestEndless).toBe(20);
    expect(endless.save.bestWave).toEqual({});
    expect(endless.save.achievements).toContain('endless-20');
  });

  it('replaces just the completed mission and keeps the others in progress', () => {
    const s = clean(rich())!;
    const { save } = finishRun(s, result(s, 5, { kills: 4, elites: 3 }));
    expect(save.ordersDone).toBe(1);
    expect(save.orders).toHaveLength(3);
    expect(save.orders.map(o => o.id)).not.toContain('elites-3');
    expect(save.orders).toContainEqual({ id: 'kills-150', progress: 4 });
    expect(save.orders).toContainEqual({ id: 'waves-20', progress: 5 });
  });

  it('unlocks Ascension one level at a time and keeps it out of Endless', () => {
    expect(apply(rich(), { kind: 'ascension', level: 1 })).toBeNull();
    const s = act(rich({ stagesWon: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }), { kind: 'ascension', level: 1 });
    expect(apply(s, { kind: 'ascension', level: 2 })).toBeNull();
    const config = runConfig(s, { ...options, stage: 10 });
    expect(config.ascension).toBe(1);
    expect(runConfig(s, { ...options, endless: true }).ascension).toBe(0);
    const out = finishRun(s, result(s, 15, { config, won: true }));
    expect(out.save.achievements).toContain('ascension-1');
    expect(act(out.save, { kind: 'ascension', level: 2 }).ascension).toBe(2);
  });

  it('refunds exactly the levels bought and drops lost slots, robots and guest weapons', () => {
    let s = level(act(rich(), { kind: 'open-path', path: 'laser' }), 7);
    s = act(s, { kind: 'open-path', path: 'missile' });
    const start = s.coins;
    s = level(s, PATH_MAX - 1);
    s = act(s, { kind: 'pick-robot', robot: 'hive' });
    s = level(s, PART_MAX - 1, { kind: 'level-part', slot: 'plating' });
    const weapon = 'siege-rocket';
    s = level(s, WEAPON_MAX - 1, { kind: 'level-weapon', weapon });
    s = act(s, { kind: 'trait', weapon, index: 0, option: 1 });
    expect(runConfig(s, options).effects).toEqual(expect.arrayContaining([
      weaponLevelEffect(weapon, WEAPON_MAX), TRAITS[weapon][0]!.options[1].effect,
    ]));
    expect(apply(s, { kind: 'level-weapon', weapon })).toBeNull();
    expect(apply(s, { kind: 'sides', weapons: [weapon] })).toBeNull();
    expect(apply(s, { kind: 'sides', weapons: ['cryo-beam', 'cryo-beam'] })).toBeNull();
    s = act(s, { kind: 'sides', weapons: ['cryo-beam', 'scorch-jet'] });
    expect(runConfig(s, options).loadout.slice(-2)).toEqual(['cryo-beam', 'scorch-jet']);
    expect(s.sides.laser).toContain(weapon);
    s = act(s, { kind: 'refund', what: { path: 'missile' } });
    expect(s.robot).toBe('rook');
    expect(runConfig(s, options).loadout).toEqual(['seeker-missiles']);
    expect(s.sides.laser).toEqual(['seeker-missiles']);
    expect(s.weapons[weapon]?.level).toBe(WEAPON_MAX);
    expect(apply(s, { kind: 'pick-robot', robot: 'hive' })).toBeNull();
    s = act(s, { kind: 'refund', what: { weapon } });
    s = act(s, { kind: 'refund', what: { part: 'plating' } });
    expect(s.coins).toBe(start);
    expect(s.weapons[weapon]).toEqual({ level: 1, traits: [] });
  });

  it('raises power for every part level even on Rusty', () => {
    for (const { slot } of PARTS) {
      let s = rich({ rusty: 1 });
      for (let i = 1; i < PART_MAX; i++) {
        const info = infoFor(s), a = { kind: 'level-part', slot } as const;
        expect(info.powerAfter(a)).toBeGreaterThan(info.power);
        s = act(s, a);
      }
      expect(infoFor(s).parts[slot].cost).toBeNull();
    }
  });

  it('starts patrol on demand, caps it and restarts after a reversed clock', () => {
    const claim = (now: number) => ({ kind: 'claim-patrol', now }) as const;
    expect(apply(newSave(), claim(1000))).toBeNull();
    const won = rich({ stagesWon: [1, 2] }), hour = 3600000;
    const s = act(won, claim(hour)), { perHour, perStage, hours } = ECONOMY.patrol;
    expect(s.coins).toBe(won.coins);
    const rate = perHour + perStage * 2;
    expect(infoFor(s).patrol(hour * 100)).toEqual({ full: true, coins: rate * hours, perHour: rate });
    const earlier = act(s, claim(1000));
    expect(earlier.coins).toBe(s.coins);
    expect(act(earlier, claim(hour + 1000)).coins).toBe(s.coins + rate);
  });
});

describe('storage', () => {
  const speed = { kind: 'settings', settings: { speed: 4 } } as const;
  const asSave = (o: object) => o as Save;

  it('migrates settings once from the higher legacy revision and never touches the old copies', () => {
    const box = memory();
    const legacy = asSave({ version: 1, revision: 9, runs: 87, scrap: 80, settings: { autoFocus: true, speed: 2, shake: false } });
    const original = pack(legacy);
    box.data.set('prismwatch.save.a', original);
    box.data.set('prismwatch.save.b', pack(asSave({ ...legacy, revision: 8, settings: {} })));
    const m = createMeta(box);
    expect(m.save).toMatchObject({ robot: 'rusty', coins: 0, runs: 0, settings: { autoAim: true, speed: 2, shake: false } });
    expect(m.importText(toText(legacy))).toBe(false);
    m.act(speed);
    expect(box.data.get('prismwatch.save.a')).toBe(original);
    expect(createMeta(box).save.settings.speed).toBe(4);
  });

  it('falls back to the previous valid copy and rejects damaged, partial or foreign text', () => {
    const box = memory(), m = createMeta(box);
    m.act({ kind: 'seen', id: '⚙ é' });
    m.act(speed);
    box.data.set('prismwatch.v2.a', box.data.get('prismwatch.v2.a')!.slice(0, -2));
    expect(loadSave(box)).toMatchObject({ revision: 1, seen: ['⚙ é'] });
    const other = createMeta(memory());
    expect(other.importText(m.exportText())).toBe(true);
    expect(other.save).toEqual({ ...m.save, revision: 1 });
    const before = other.save;
    for (const text of ['', 'unknown', m.exportText().slice(3), toText(asSave({ version: 2 })),
      toText(asSave({ ...m.save, version: 3 })), toText(asSave({ ...m.save, parts: {} }))]) {
      expect(other.importText(text)).toBe(false);
      expect(other.save).toBe(before);
    }
    expect(other.importText(toText({ ...m.save, revision: Number.MAX_SAFE_INTEGER }))).toBe(true);
    expect(other.save.revision).toBe(2);
  });

  it('rebuilds unlocks, cleans gear and sides, and clamps settings and trait choices', () => {
    const s = clean({
      ...rich(), paths: { storm: 99, laser: 1, fake: 2 }, robot: 'isla', gear: { 'bank-door:1': 3, 'ghost:2': 5 },
      parts: { barrel: { level: 99, gear: 'bank-door:1' } }, weapons: { 'rail-driver': { level: 5, traits: [7, 1] } },
      sides: { storm: ['lance-laser', 'lance-laser', 'cryo-beam', 'popgun', 'arc-coil'] },
      settings: { aimSpeed: 999, effects: -1 }, stagesWon: [1, 1, 77],
    })!;
    expect(s).toMatchObject({ robot: 'juno', settings: { aimSpeed: 2, effects: 0.3 }, stagesWon: [1] });
    expect(s.parts.barrel).toEqual({ level: PART_MAX, gear: null });
    expect(s.gear).toEqual({ 'bank-door:1': 3 });
    expect(s.weapons['rail-driver']?.traits).toEqual([0]);
    expect(s.weapons['shield-pylon']?.level).toBe(1);
    expect(s.sides.storm).toEqual(['lance-laser']);
    expect(clean(s)).toEqual(s);
  });

  it('replays unsaved edits over a newer tab, even after a failed read', () => {
    const box = memory(), stuck = createMeta(box), other = createMeta(box);
    box.full = true;
    stuck.act(speed);
    expect(stuck.saved).toBe(false);
    box.full = false;
    const rewards = other.finish(result(other.save, 7));
    box.broken = true;
    stuck.act({ kind: 'settings', settings: { shake: false } });
    expect(stuck.saved).toBe(false);
    box.broken = false;
    expect(stuck.openCrate('salvage')).toHaveLength(2);
    expect(stuck.saved).toBe(true);
    expect(loadSave(box)).toMatchObject({
      runs: 1, opened: 1, crates: { salvage: 1 }, settings: { speed: 4, shake: false },
      coins: rewards.coins, revision: 2,
    });
  });
});

describe('fair to the player', () => {
  it('never gives a mission about fusions before a path can make one', () => {
    for (let done = 0; done < 30; done++) {
      const s = act({ ...newSave(), runs: 5, rusty: 5, ordersDone: done }, { kind: 'seen', id: 'x' });
      expect(s.orders).toHaveLength(3);
      expect(s.orders.some(o => o.id.startsWith('fusion'))).toBe(false);
    }
    const missile = rich({ paths: { missile: 3 }, robot: 'rook', ordersDone: 4 });
    expect(act(missile, { kind: 'seen', id: 'x' }).orders.some(o => o.id.startsWith('fusion'))).toBe(true);
  });
  it('keeps a save from before a field existed', () => {
    const { seen, ordersDone, ...older } = rich({ coins: 321 });
    expect([seen, ordersDone]).toEqual([[], 0]);
    expect(clean(older)).toMatchObject({ coins: 321, seen: [], ordersDone: 0 });
  });
});
