import { describe, expect, it } from 'vitest';
import type { CardEffect, CardId, MetaAction, RunResult, Save } from '../contracts';
import { LESSON, lessonOf, ECONOMY, levelCost, partCost, STAGES, starPay, STAR_FAMILY, STAR_GOALS, MILESTONES, PART_MAX, PARTS, PATH_AT, PATH_MAX, PATHS, turretCost, TURRET_MAX, TURRETS, TRAITS, WEAPON_MAX, robotLevelEffect, weaponLevelEffect } from '../data';
import { apply, createMeta, finishRun, runConfig } from './index';
import { infoFor } from './info';
import { clean, loadSave, newSave, pack, toText, type Box } from './save';

const options = { stage: 1, endless: false, seed: 17 };
const rich = (extra: Partial<Save> = {}): Save => ({ ...newSave(), rusty: 5, runs: 2, coins: 100000, ...extra });
function result(s: Save, wavesCleared: number, extra: Partial<RunResult> = {}): RunResult {
  return {
    config: runConfig(s, options), won: false, wavesCleared, ticks: 1, level: 1, kills: 0, hp: 0,
    fusions: [], cards: [], elites: 0, bosses: [], blocked: 0, maxHp: 85, bombs: { popped: 0, landed: 0 }, perfects: 0, powerDamage: 0, damageByWeapon: {}, damageByTurret: {}, coins: 0, ...extra,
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

describe('stage stars', () => {
  const plan = Array<CardId>(STAR_FAMILY).fill('burn-rounds');
  const starCoins = (out: ReturnType<typeof finishRun>) => {
    const { parts, coins } = out.rewards;
    expect(parts.reduce((total, p) => total + p.amount, 0)).toBe(coins);
    return parts.find(p => p.label.includes('star'))?.amount ?? 0;
  };

  it('keeps different goals across wins and pays for the last missing goal only once', () => {
    const start = newSave();
    const first = finishRun(start, result(start, 15, { won: true, hp: 100, maxHp: 100 }));
    expect(first.save.stars).toEqual({ 1: [0, 2] });
    expect(first.rewards.stars.map(s => s.text)).toEqual(['Win', 'Win with 8 cards of one colour', 'Win with the city at full health']);
    expect(first.rewards.stars.map(s => s.fresh)).toEqual([true, false, true]);
    expect(starCoins(first)).toBe(2 * ECONOMY.star);
    expect(first.save.crates.prime).toBe(1); // Wave 15 alone.
    expect(infoFor(first.save).stages[0]!.stars).toEqual([true, false, true]);
    expect(infoFor(first.save).stages[1]!.stars).toEqual([false, false, false]);

    const loss = finishRun(first.save, result(first.save, 4, { hp: 85 }));
    expect(loss.rewards.stars.map(s => s.have)).toEqual([true, false, true]);
    expect(starCoins(loss)).toBe(0);
    const last = finishRun(loss.save, result(loss.save, 15, { won: true, cards: plan, hp: 42 }));
    expect(last.rewards.stars.map(s => s.fresh)).toEqual([false, true, false]);
    expect(last.save.stars).toEqual({ 1: [0, 1, 2] });
    expect(starCoins(last)).toBe(ECONOMY.star);
    expect(last.rewards.crates).toContainEqual({ crate: 'prime', why: 'All stars on stage 1' });
    expect(last.save.crates.prime).toBe(2);
    const repeat = finishRun(last.save, result(last.save, 15, { won: true, hp: 85 }));
    expect(repeat.rewards.stars.every(s => s.have && !s.fresh)).toBe(true);
    expect(starCoins(repeat)).toBe(0);
    expect(repeat.save.crates.prime).toBe(2);
  });

  it('can earn all three together, pays more on later stages and skips Endless', () => {
    const s = clean({ ...newSave(), stagesWon: [1] })!;
    const win = result(s, 15, { config: runConfig(s, { ...options, stage: 2 }), won: true, cards: plan, hp: 85 });
    const out = finishRun(s, win);
    expect(out.save.stars).toEqual({ 1: [0], 2: [0, 1, 2] });
    expect(starCoins(out)).toBe(STAR_GOALS.length * starPay(2));
    expect(starPay(2)).toBeGreaterThan(starPay(1));
    expect(out.rewards.coins).toBe(out.save.coins - s.coins);
    expect(out.save.crates.prime).toBe(2);
    const endless = finishRun(s, { ...win, config: { ...win.config, endless: true } });
    expect(endless.rewards.stars).toEqual([]);
    expect(endless.save.stars).toEqual(s.stars);
    expect(starCoins(endless)).toBe(0);
    expect(endless.save.crates.prime).toBe(0);
  });

  it('restores wins from an older save without paying them and repairs invalid goals', () => {
    const old = { ...newSave(), stagesWon: [1, 2], stars: undefined };
    const s = clean(JSON.parse(JSON.stringify(old)))!;
    expect(s.stars).toEqual({ 1: [0], 2: [0] });
    const replay = finishRun(s, result(s, 15, { won: true, hp: 42 }));
    expect(starCoins(replay)).toBe(0);
    expect(replay.rewards.stars[0]).toMatchObject({ have: true, fresh: false });
    expect(clean({ ...old, stars: { 1: [2, -1, 3, '1', 1.5, 2], 2: null, 3: [1], 999: [0] } })!.stars)
      .toEqual({ 1: [0, 2], 2: [0] });
    expect(clean({ ...old, stars: false })!.stars).toEqual(s.stars);
  });
});

describe('part abilities', () => {
  it.each(PARTS)('charges the shown price and equips each $name ability at its level', ({ slot, marks }) => {
    let s = rich(), spent = 0, lastGain = 0;
    const action = { kind: 'level-part', slot } as const;
    for (let to = 2; to <= PART_MAX; to++) {
      const before = infoFor(s);
      expect(before.parts[slot].cost).toBe(partCost(to));
      spent += partCost(to);
      s = act(s, action);
      const after = infoFor(s);
      expect(after.power).toBe(before.powerAfter(action));
      const gain = after.power - before.power;
      if (marks.some(m => m.level === to)) expect(gain).toBeGreaterThan(lastGain);
      lastGain = gain;
      expect(runConfig(s, options).effects.slice(2)).toEqual(marks.filter(m => m.level <= to).map(m => m.effect));
    }
    expect(s.coins).toBe(rich().coins - spent);
    expect(infoFor(s).parts[slot].cost).toBeNull();
    const reset = act(s, { kind: 'refund', what: { part: slot } });
    expect(reset.coins).toBe(rich().coins);
    expect(runConfig(reset, options).effects).toEqual(runConfig(rich(), options).effects);
  });
});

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
    expect(m.info.next.text).toContain('Choose');
    expect(m.act({ kind: 'open-path', path: 'missile' })).toBe(true);
    expect(m.act({ kind: 'open-path', path: 'laser' })).toBe(false);
    expect(m.info.robot.id).toBe('rook');
    expect(m.info.slots.map(w => w.opensAt)).toEqual([null, 8, 12, 10, 13]);
    expect(m.runConfig(options).effects[0]).toEqual(robotLevelEffect(PATH_AT.evolve));
    for (let i = 0; i < 5; i++) m.finish(result(m.save, 15, { won: true }));
    expect(m.act({ kind: 'open-path', path: 'laser' })).toBe(true);
    expect(m.info.robot.id).toBe('juno');
    expect(m.act({ kind: 'pick-path', path: 'missile' })).toBe(true);
    for (let i = 0; i < 4; i++) expect(m.act({ kind: 'level-robot' })).toBe(true);
    expect(m.runConfig(options).loadout).toEqual(['seeker-missiles', 'siege-rocket', 'lance-laser']);
    expect(createMeta(box).save).toEqual(m.save);
    expect(m.act({ kind: 'pick-path', path: 'blade' })).toBe(false);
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
    const ten = STAGES.slice(0, 10).map(d => d.id), all = STAGES.map(d => d.id);
    expect(apply(rich({ stagesWon: ten }), { kind: 'ascension', level: 1 })).toBeNull();
    // Cleared while the campaign still had ten stages.
    expect(infoFor(clean({ ...newSave(), stagesWon: ten, ascensionBest: 2, ascension: 3 })!).features.ascension).toBe(true);
    const s = act(rich({ stagesWon: all }), { kind: 'ascension', level: 1 });
    expect(apply(s, { kind: 'ascension', level: 2 })).toBeNull();
    const config = runConfig(s, { ...options, stage: 30 });
    expect(config.ascension).toBe(1);
    expect(runConfig(s, { ...options, endless: true }).ascension).toBe(0);
    const out = finishRun(s, result(s, 15, { config, won: true }));
    expect(out.save.achievements).toContain('ascension-1');
    expect(act(out.save, { kind: 'ascension', level: 2 }).ascension).toBe(2);
  });

  it('learns from every lost try on a stage, and forgets it with the win', () => {
    const share = (e: CardEffect): number => e.kind === 'all' ? e.effects.reduce((sum, x) => sum + share(x), 0) : e.kind === 'stat' && e.stat === 'damage' ? e.amount : 0;
    const damage = (s: Save, stage = 2) => runConfig(s, { ...options, stage }).effects.reduce((sum, e) => sum + share(e), 1);
    const start = rich({ stagesWon: [1] }), lose = (s: Save, waves = 6) => finishRun(s, { ...result(s, waves, { won: false }), config: runConfig(s, { ...options, stage: 2 }) }).save;
    expect(lose(start, LESSON.fromWave - 1).losses).toEqual({});
    const twice = lose(lose(start));
    expect(twice.losses).toEqual({ 2: 2 });
    expect(damage(twice) / damage(start)).toBeCloseTo(1 + lessonOf(2));
    // Each try helps more than the one before.
    for (let n = 1; n < LESSON.most; n++) expect(lessonOf(n + 1) - lessonOf(n)).toBeGreaterThan(lessonOf(n) - lessonOf(n - 1));
    expect(damage(twice, 1)).toBeCloseTo(damage(start, 1));
    expect(damage({ ...start, losses: { 2: 500 } }) / damage(start)).toBeCloseTo(1 + lessonOf(LESSON.most));
    expect(clean(JSON.parse(JSON.stringify(twice)))!.losses).toEqual({ 2: 2 });
    expect(finishRun(twice, { ...result(twice, 15, { won: true }), config: runConfig(twice, { ...options, stage: 2 }) }).save.losses).toEqual({});
  });
  it('pays a trophy with a first win, and starts runs in the chosen colour after a chapter', () => {
    const start = newSave(), first = finishRun(start, result(start, 15, { won: true }));
    expect(first.rewards.unlocks).toContainEqual({ kind: 'trophy', id: '1', title: 'Boss trophy', text: `${STAGES[0]!.trophy.text}, for good` });
    expect(runConfig(first.save, options).effects).toContainEqual(STAGES[0]!.trophy.effect);
    expect(runConfig(start, options).effects).not.toContainEqual(STAGES[0]!.trophy.effect);
    expect(apply(first.save, { kind: 'colour', family: 'ice' })).toBeNull();
    const ten = act(rich({ stagesWon: STAGES.slice(0, 10).map(d => d.id) }), { kind: 'colour', family: 'ice' });
    expect(runConfig(ten, options).start).toEqual(['ice-rounds']);
    expect(runConfig({ ...ten, stagesWon: STAGES.slice(0, 20).map(d => d.id) }, options).start).toEqual(['ice-rounds', 'power-freeze']);
    expect(clean(JSON.parse(JSON.stringify(ten)))!.colour).toBe('ice');
    expect(clean({ ...ten, colour: 'pink' })!.colour).toBeNull();
    expect(clean({ ...ten, stagesWon: [1] })!.colour).toBeNull();
  });

  it('refunds part and weapon levels without changing the road or equipped sides', () => {
    let s = level(act(rich(), { kind: 'open-path', path: 'laser' }), 7);
    s = act(s, { kind: 'open-path', path: 'missile' });
    s = level(s, PATH_MAX - PATH_AT.evolve);
    s = act(s, { kind: 'fork', path: 'missile', index: 0, option: 1 });
    const start = s.coins;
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
    expect(s.weapons[weapon]?.level).toBe(WEAPON_MAX);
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
    expect(m.save).toMatchObject({ path: null, coins: 0, runs: 0, settings: { speed: 2, shake: false } });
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
      toText(asSave({ ...m.save, version: 4 })), toText(asSave({ ...m.save, parts: {} }))]) {
      expect(other.importText(text)).toBe(false);
      expect(other.save).toBe(before);
    }
    expect(other.importText(toText({ ...m.save, revision: Number.MAX_SAFE_INTEGER }))).toBe(true);
    expect(other.save.revision).toBe(2);
  });

  it('rebuilds unlocks, cleans gear and sides, and clamps settings and trait choices', () => {
    const s = clean({
      ...rich(), paths: { blade: 99, laser: 6, missile: -9, fake: 2 }, path: 'laser', gear: { 'bank-door:1': 3, 'ghost:2': 5 },
      parts: { barrel: { level: 99, gear: 'bank-door:1' } }, weapons: { 'rail-driver': { level: 5, traits: [7, 1] } },
      sides: { blade: ['lance-laser', 'lance-laser', 'cryo-beam', 'popgun', 'arc-coil'] },
      settings: { sound: 999, effects: -1 }, stagesWon: [1, 1, 77],
    })!;
    expect(s).toMatchObject({ path: 'laser', settings: { sound: 1, effects: 0.3 }, stagesWon: [1] });
    expect(s.parts.barrel).toEqual({ level: PART_MAX, gear: null });
    expect(s.gear).toEqual({ 'bank-door:1': 3 });
    expect(s.weapons['rail-driver']?.traits).toEqual([0]);
    expect(s.weapons['shield-pylon']?.level).toBe(1);
    expect(s.sides.blade).toEqual(['lance-laser']);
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
    const missile = rich({ paths: { missile: 8 }, path: 'missile', ordersDone: 4 });
    expect(act(missile, { kind: 'seen', id: 'x' }).orders.some(o => o.id.startsWith('fusion'))).toBe(true);
  });
  it('keeps a save from before a field existed', () => {
    const { seen, ordersDone, ...older } = rich({ coins: 321 });
    expect([seen, ordersDone]).toEqual([[], 0]);
    expect(clean(older)).toMatchObject({ coins: 321, seen: [], ordersDone: 0 });
  });
});

describe('the three roads', () => {
  it.each(PATHS)('buys $name, chooses each fork, and switches robots without losing progress', path => {
    const open = { kind: 'open-path', path: path.id } as const;
    expect(apply(rich({ coins: ECONOMY.firstPath - 1 }), open)).toBeNull();
    let s = act(rich(), open);
    expect(s.coins).toBe(rich().coins - ECONOMY.firstPath);
    expect(infoFor(s).robot).toMatchObject({ level: 6, id: path.robots[0] });
    for (const index of [0, 1, 2] as const) {
      const fork = path.forks[index];
      const change = { kind: 'fork', path: path.id, index, option: 1 } as const;
      s = level(s, fork.level - infoFor(s).robot.level - 1);
      expect(apply(s, change)).toBeNull();
      s = level(s, 1);
      expect(runConfig(s, options).effects).toContainEqual(fork.options[0].effect);
      const before = s.coins;
      s = act(s, change);
      expect(s.coins).toBe(before);
      expect(runConfig(s, options).effects).toContainEqual(fork.options[1].effect);
      expect(clean(s)).toEqual(s);
    }
    const [main, second, last] = path.weapons;
    expect(runConfig(s, options)).toMatchObject({ robot: path.robots[1], loadout: [main, second, last[1]] });
    s = level(s, 4, { kind: 'level-weapon', weapon: last[1] });
    s = act(s, { kind: 'fork', index: 0, option: 0, path: path.id });
    expect(runConfig(s, options)).toMatchObject({ robot: path.robots[0], loadout: [main, second, last[0]] });
    expect(s.weapons[last[1]]!.level).toBe(5);
    expect(s.forks[path.id]).toEqual([0, 1, 1]);
  });

  it('discounts only purchases up to the highest other road', () => {
    let s = level(act(rich(), { kind: 'open-path', path: 'blade' }), 4);
    const before = s.coins;
    s = act(s, { kind: 'open-path', path: 'laser' });
    expect(before - s.coins).toBe(ECONOMY.openPath);
    for (let to = 7; to <= 11; to++) {
      const cost = Math.round(levelCost(to) * (to <= 10 ? ECONOMY.catchUp : 1));
      expect(infoFor(s).robot.cost).toBe(cost);
      const next = level(s, 1);
      expect(s.coins - next.coins).toBe(cost);
      s = next;
    }
    s = act(s, { kind: 'pick-path', path: 'blade' });
    expect(infoFor(s).robot.cost).toBe(Math.round(levelCost(11) * ECONOMY.catchUp));
  });

  it('never equips the same weapon twice when a robot takes over a side weapon', () => {
    let s = level(act(rich(), { kind: 'open-path', path: 'blade' }), 2);
    s = level(act(s, { kind: 'open-path', path: 'missile' }), 6);
    s = act(s, { kind: 'sides', weapons: ['arc-coil'] });
    s = act(s, { kind: 'fork', path: 'missile', index: 0, option: 1 });
    expect(runConfig(s, options).loadout).toEqual(['seeker-missiles', 'siege-rocket', 'arc-coil', 'buzz-blade']);
    expect(clean(s)).toEqual(s);
  });

  it('raises Power with each purchase including weaker paths, stored weapons and spare guns', () => {
    let s = rich({ rusty: 1, runs: 3, coins: 1000000 });
    function buy(action: MetaAction) {
      const info = infoFor(s), preview = info.powerAfter(action);
      expect(preview, JSON.stringify(action)).toBeGreaterThan(info.power);
      s = act(s, action);
      expect(infoFor(s).power).toBe(preview);
    }
    for (let i = 1; i < 5; i++) buy({ kind: 'level-robot' });
    for (const path of PATHS) {
      buy({ kind: 'open-path', path: path.id });
      for (let i = PATH_AT.evolve; i < PATH_MAX; i++) buy({ kind: 'level-robot' });
      for (const weapon of path.weapons.flat()) {
        while (s.weapons[weapon]!.level < WEAPON_MAX) buy({ kind: 'level-weapon', weapon });
      }
    }
    for (const { id: turret } of TURRETS) {
      buy({ kind: 'buy-turret', turret });
      for (let i = 1; i < TURRET_MAX; i++) buy({ kind: 'level-turret', turret });
    }
    buy({ kind: 'buy-crate', crate: 'prime' });
  });
});

describe('the wall', () => {
  it('buys on the first open pad, moves, swaps, stores and refunds only the levels', () => {
    const a = 'missile-rack', b = 'chatter-gun', c = 'cold-lamp';
    const buy = { kind: 'buy-turret', turret: a } as const;
    expect(apply(rich(), buy)).toBeNull();
    expect(apply(rich({ runs: 3, coins: 59 }), buy)).toBeNull();
    let s = act(rich({ runs: 3 }), buy);
    expect(s.pads).toEqual([a, null, null, null]);
    expect(apply(s, buy)).toBeNull();
    expect(apply(s, { kind: 'place', pad: 0, turret: b })).toBeNull();
    expect(apply(s, { kind: 'place', pad: 1, turret: a })).toBeNull();
    s = act(s, { kind: 'buy-turret', turret: b });
    expect(s.pads).toEqual([a, null, null, null]);
    s = act({ ...s, stagesWon: [1] }, { kind: 'buy-turret', turret: c });
    expect(s.pads).toEqual([a, c, null, null]);
    s = act(s, { kind: 'place', pad: 0, turret: c });
    expect(s.pads).toEqual([c, a, null, null]);
    s = act(s, { kind: 'place', pad: 0, turret: null });
    s = act(s, { kind: 'place', pad: 0, turret: b });
    const coins = s.coins;
    s = level(s, 2, { kind: 'level-turret', turret: a });
    expect(s.coins).toBe(coins - turretCost(2) - turretCost(3));
    expect(runConfig(s, options).turrets).toEqual([{ turret: b, level: 1, pad: 0 }, { turret: a, level: 3, pad: 1 }]);
    const closed = clean({ ...s, stagesWon: [] })!;
    expect(infoFor(closed).pads[1]).toEqual({ turret: a, opensAt: 1 });
    expect(runConfig(closed, options).turrets).toEqual([{ turret: b, level: 1, pad: 0 }]);
    s = act(s, { kind: 'refund', what: { turret: a } });
    expect(s.coins).toBe(coins);
    expect(s.turrets[a]).toBe(1);
    expect(apply(s, { kind: 'refund', what: { turret: a } })).toBeNull();
  });

  it('repairs duplicate pads, bad levels, closed choices and unknown paths', () => {
    const s = clean({ ...rich({ runs: 3 }), path: 'bad', paths: { missile: {}, laser: 12, blade: -3 },
      forks: { laser: [1, 1, 9] }, turrets: { 'cold-lamp': 100, 'chatter-gun': -3, ghost: 5 },
      pads: ['cold-lamp', 'ghost', 'cold-lamp', 'chatter-gun', 'extra'] })!;
    expect(s.paths).toEqual({ laser: 12 });
    expect(s.forks.laser).toEqual([1, 0, 0]);
    expect(s.turrets).toEqual({ 'cold-lamp': TURRET_MAX });
    expect(s.pads).toEqual(['cold-lamp', null, null, null]);
    expect(runConfig(s, options).robot).toBe('isla');
    expect(clean(s)).toEqual(s);
  });
});

describe('version 2 saves', () => {
  const oldPaths = [
    ['missile', 'missile', 'rook', 'hive', 'seeker-missiles', 'siege-rocket', 'gravity-charge'],
    ['laser', 'laser', 'juno', 'isla', 'lance-laser', 'cryo-beam', 'scorch-jet'],
    ['storm', 'blade', 'bram', 'nix', 'rail-driver', 'arc-coil', 'shield-pylon'],
  ] as const;

  it('keeps Rusty at each starting level', () => {
    for (let rusty = 1; rusty <= 5; rusty++) {
      const s = clean({ ...newSave(), version: 2, robot: 'rusty', rusty })!;
      expect(infoFor(s).robot).toMatchObject({ id: 'rusty', level: rusty });
      expect(s.paths).toEqual({});
    }
  });

  for (const [old, path, first, second, main, other, third] of oldPaths) {
    it(`keeps both ${old} robots, all ten levels and every weapon investment`, () => {
      for (let n = 1; n <= 10; n++) {
        const owned = [main, ...(n >= 3 ? [other] : []), ...(n >= 6 ? [third] : [])];
        const weapons = Object.fromEntries(owned.map(id => [id, { level: 16, traits: [1, 0, 1] }]));
        for (const robot of n >= 6 ? [first, second] : [first]) {
          const box = memory();
          const previous = { ...rich(), version: 2, robot, paths: { [old]: n }, weapons, gear: { 'bank-door:1': 2 } };
          box.data.set('prismwatch.v2.a', pack(previous as unknown as Save));
          const m = createMeta(box);
          expect(m.save).toMatchObject({ version: 3, coins: previous.coins, path, weapons, gear: previous.gear });
          expect(m.info.robot).toMatchObject({ id: robot, level: Math.max(n + 5, n >= 6 || old === 'storm' ? 12 : 6) });
          for (const id of owned) expect(m.info.weaponCost(id)).not.toBeNull();
          expect(clean(m.save)).toEqual(m.save);
        }
      }
    });
  }

  it('keeps side weapons in order across all roads, including shared weapons and the renamed path', () => {
    const s = clean({ ...rich(), version: 2, robot: 'nix', paths: { storm: 8, missile: 9, laser: 10 },
      sides: { storm: ['lance-laser', 'seeker-missiles'], missile: ['arc-coil', 'rail-driver'], laser: ['gravity-charge', 'shield-pylon'] },
      weapons: { 'rail-driver': { level: 20, traits: [0, 1, 1, 1] } } })!;
    expect(s.paths).toEqual({ blade: 13, missile: 14, laser: 15 });
    expect(s.sides).toEqual({ blade: ['lance-laser', 'seeker-missiles'], missile: ['arc-coil', 'rail-driver'], laser: ['gravity-charge', 'shield-pylon'] });
    expect(runConfig(s, options).loadout).toEqual(['buzz-blade', 'arc-coil', 'rail-driver', 'lance-laser', 'seeker-missiles']);
    expect(clean(s)).toEqual(s);
  });
});

it('offers the blade mission only after unlock and pays it from credited damage across runs', () => {
  const order = { id: 'blade-damage', progress: 0 };
  const before = rich({ orders: [order] });
  expect(clean(before)!.orders).not.toContainEqual(order);
  const start = act(before, { kind: 'open-path', path: 'blade' });
  expect(start.orders).toContainEqual(order);
  const run = result(start, 3, { damageByWeapon: { 'buzz-blade': 3000 } });
  const halfway = finishRun(start, run).save;
  expect(halfway.orders).toContainEqual({ ...order, progress: 3000 });
  const done = finishRun(halfway, run);
  expect(done.rewards.unlocks).toContainEqual(expect.objectContaining({ kind: 'order', id: order.id }));
  expect(done.save.counts['damage:blue']).toBe(6000);
});

it('lets a side slot carry a weapon until the path brings its own', () => {
  const s = clean({ ...rich(), paths: { missile: 10, blade: 8 }, path: 'missile', sides: { missile: ['arc-coil'] } })!;
  const at11 = act(act(s, { kind: 'level-robot' }), { kind: 'fork', path: 'missile', index: 0, option: 1 });
  const third = PATHS.find(p => p.id === 'missile')!.weapons[2][1];
  if (third === 'arc-coil') expect(at11.sides.missile).toContain('arc-coil');
  expect(infoFor(at11).power).toBeGreaterThan(infoFor(s).power);
  const at12 = act(at11, { kind: 'level-robot' }), { loadout } = runConfig(at12, options);
  expect(new Set(loadout).size).toBe(loadout.length);
});

it('says when all progress was replaced, and only then', () => {
  const m = createMeta(memory());
  let replaced = 0;
  m.onReplaced = () => { replaced++; };
  m.act({ kind: 'seen', id: 'x' });
  expect(m.importText('nonsense')).toBe(false);
  expect(replaced).toBe(0);
  expect(m.importText(m.exportText())).toBe(true);
  m.act({ kind: 'reset' });
  expect(replaced).toBe(2);
});

it('does not pay the path rewards of version 2 again', () => {
  const s = clean({ ...newSave(), version: 2, rusty: 5, coins: 100, paths: { missile: 7 }, robot: 'rook', achievements: ['pathMax-4', 'pathMax-7'] })!;
  expect(s.achievements).toEqual(expect.arrayContaining(['pathMax-9', 'pathMax-12']));
});

it('makes the final machine 25% stronger than the step before, whatever else was bought', () => {
  for (const barrel of [1, 30]) {
    const base = rich(), at = (n: number) => clean({ ...base, paths: { missile: n }, path: 'missile', parts: { ...base.parts, barrel: { ...base.parts.barrel, level: barrel } } })!;
    const damage = (n: number) => { let sum = 1; const add = (e: CardEffect) => { if (e.kind === 'all') e.effects.forEach(add); else if (e.kind === 'stat' && e.stat === 'damage') sum += e.amount; }; runConfig(at(n), options).effects.forEach(add); return sum; };
    expect(damage(20) / (damage(19) + ECONOMY.robot.damage)).toBeCloseTo(1.25);
  }
});
