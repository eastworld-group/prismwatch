import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, SAVE_VERSION, type FormInfo, type ItemKey, type MetaInfo, type Save } from '../../contracts';
import { ITEMS, itemKey, STAGES, TIER_NAMES } from '../../data';
import { bagGains, bagRows, betterFind, formProgress, formView, huntStage, levelView, mergeView, newParts, pieceView, setBonuses, suggestion } from './inventory';
import { beatenBy, crateQueue, frontier, itemSeen, landing, openTabs, runTitle, seenId, stageBoss, stageBossTraits, stageName, waits, type Known } from './logic';

const levels = { gun: 1, pack: 1, armour: 1, core: 1, helmet: 1, glove: 1 };
const empty = { gun: null, pack: null, armour: null, core: null, helmet: null, glove: null };
const save: Save = {
  version: SAVE_VERSION, revision: 0, coins: 50, runs: 0, stagesWon: [], bestWave: {}, losses: {}, bestEndless: 0, stars: {}, turrets: {}, pads: [],
  levels, worn: empty, bag: {}, form: 1, armed: false, heroes: {}, partner: null, goal: 'rook', crates: { salvage: 0, prime: 0 }, opened: 0,
  sinceEpic: 0, milestones: [], patrolSince: 0, orders: [], ordersDone: 0, achievements: [], counts: {}, colour: null,
  ascension: 0, ascensionBest: 0, seen: [], settings: DEFAULT_SETTINGS,
};
const features = { crates: false, gun: false, orders: false, heroes: false, turrets: false, patrol: false, endless: false, colour: false, ascension: false };
const max = { level: 60, max: 60, cost: null, now: '+59', after: '+59', top: '+59', item: null, better: null };
const slots = { gun: max, pack: max, armour: max, core: max, helmet: max, glove: max };
const stages = (open: number) => STAGES.map(({ id }) => ({ id, open: id <= open, won: id < open, best: 0, stars: [] }));

function known(overrides: Partial<MetaInfo> = {}, progress: Partial<Save> = {}): Known {
  return { save: { ...save, ...progress }, info: {
    features, slots, power: 100, powerAfter: () => null, stages: stages(1), sets: [], bag: [], heroes: [], heroBonus: '+0%',
    form: { form: 1, needs: 2, met: { gun: false, pack: false, armour: false, core: false, helmet: false, glove: false }, done: 0, ready: false },
    outfit: { form: 1, items: empty, weapons: [], partner: null }, loadout: [], turrets: [], pads: [], merges: 0,
    crateCost: { salvage: 0, prime: 0 }, pity: 1, patrol: () => ({ coins: 0, full: false, perHour: 0 }), milestones: () => [],
    orders: [], achievements: [], affordable: { slots: [], turrets: [] }, next: { text: 'Win stage 1', have: 0, need: 1 },
    ...overrides,
  } };
}
const entry = (item: ItemKey, count = 1, worn = false, merges = false) => ({ item, count, worn, spare: count - Number(worn), merges });

describe('pages', () => {
  it('opens features independently', () => {
    expect(openTabs(known())).toEqual(['items', 'home']);
    expect(openTabs(known({ features: { ...features, heroes: true } }))).toEqual(['items', 'robots', 'home']);
    expect(openTabs(known({ features: { ...features, turrets: true, crates: true, orders: true } }))).toEqual(['items', 'wall', 'home', 'crates', 'goals']);
  });
  it('marks new items until inspected without marking things that only cost coins', () => {
    const bag = [entry('rook-gun:1')];
    expect(waits(known({ bag }), 'rusty', 0)).toBe(true);
    expect(waits(known({ bag, affordable: { slots: ['gun'], turrets: [] } }, { seen: [itemSeen('rook-gun:1')] }), 'rusty', 0)).toBe(false);
  });
  it('opens a waiting chest first, and saves the best for last', () => {
    const state = known({ features: { ...features, crates: true, orders: true } }, {
      seen: [seenId('crates'), seenId('orders')], crates: { prime: 1, salvage: 2 },
    });
    expect(landing(state, 'rewards', 'goals', 0)).toBe('crates');
    expect(crateQueue(state.save)).toEqual(['salvage', 'salvage', 'prime']);
  });
});

describe('Rusty evolves', () => {
  const met = { gun: true, pack: true, armour: true, core: true, helmet: true, glove: false };
  const five: FormInfo = { form: 2, needs: 3, done: 5, met, ready: false };
  const ready: FormInfo = { ...five, done: 6, met: { ...met, glove: true }, ready: true };
  const final: FormInfo = { ...ready, form: 7, needs: null, ready: false };

  it('names the next tier from zero through five, the action at six, and the last form', () => {
    expect(formView(known().info.form).bar).toBe('Tin Rusty: 0 of 6 items at tier C');
    expect(formView(five).bar).toBe('Iron Rusty: 5 of 6 items at tier B');
    expect(formView(ready).bar).toBe('Evolve into Iron Rusty');
    expect(formView(final).bar).toBe('Prism Rusty · Final form');
    expect(formView(final).next).toBeUndefined();
  });
  it('puts evolution ahead of every other action and calls the player back to Items', () => {
    const state = known({ form: ready, merges: 3, features: { ...features, gun: true } });
    expect(suggestion(state)).toEqual({ kind: 'evolve', title: 'Evolve into Iron Rusty' });
    expect(landing(known({ form: ready, features: { ...features, heroes: true } }), 'rusty', 'robots', 0)).toBe('items');
    expect(suggestion(known({ form: five, merges: 3 })).kind).toBe('merge-all');
    expect(suggestion(known({ form: final, merges: 3 })).kind).toBe('merge-all');
  });
  it('counts a find once and tells a possible gain from one already worn', () => {
    const before: Save['worn'] = { ...empty, gun: 'rook-gun:3', glove: 'nix-glove:2' };
    expect(formProgress(five, ['rook-gun:4', 'nix-glove:2'], before)).toBeNull();
    expect(formProgress(five, ['rook-glove:3', 'nix-glove:4'], before)).toBe('6 of 6 for Iron Rusty if worn');
    expect(formProgress(ready, ['nix-glove:4'], before)).toBe('6 of 6 for Iron Rusty');
    expect(formProgress(final, ['nix-glove:7'], before)).toBeNull();
  });
  it('snaps new tiers from B up, including several at once, without replaying swaps', () => {
    const before: Save['worn'] = { ...empty, gun: 'juno-gun:2', pack: 'nix-pack:1', glove: 'rook-glove:3', helmet: 'hive-helmet:3' };
    const after: Save = { ...save, worn: { ...before, gun: 'rook-gun:3', pack: 'nix-pack:2', glove: 'bram-glove:3', helmet: 'hive-helmet:4', core: 'isla-core:3' } };
    const parts = newParts(before, after);
    expect(parts.map(p => p.slot)).toEqual(['gun', 'helmet']);
    expect(newParts(before, { ...after, seen: parts.map(p => p.id) })).toEqual([]);
    expect(newParts(after.worn, { ...save, worn: before })).toEqual([]);
  });
});

describe('one next step', () => {
  const better: MetaInfo['slots'] = { ...slots, gun: { ...max, better: 'juno-gun:1' }, armour: { ...max, better: 'nix-armour:2' } };
  const prices: MetaInfo['slots'] = { ...slots, gun: { ...max, level: 4, cost: 20 }, pack: { ...max, level: 1, cost: 10 },
    armour: { ...max, level: 5, cost: 32, now: '+40', after: '+48' } };
  const powerAfter: MetaInfo['powerAfter'] = a => a.kind !== 'level-slot' || a.slot === 'pack' ? null : a.slot === 'gun' ? 104 : 108;

  it('offers the free weapon before merging, then wearing', () => {
    const info = { features: { ...features, gun: true }, slots: better, merges: 4 };
    expect(suggestion(known(info)).kind).toBe('choose');
    expect(suggestion(known(info, { armed: true })).title).toBe('Merge 4');
    expect(suggestion(known({ slots: better })).title).toBe('Wear 2 better items');
  });
  it('compares power gained per coin and skips refused actions', () => {
    expect(suggestion(known({ slots: prices, powerAfter }))).toMatchObject({
      kind: 'level-slot', slot: 'armour', title: 'Armour to level 6', cost: 32, gain: 'City health +40 to +48',
    });
    expect(suggestion(known({ slots: prices, powerAfter }, { coins: 20 }))).toMatchObject({ slot: 'gun' });
  });
  it('gives a shortfall or the next goal at the cap', () => {
    expect(suggestion(known({ slots: prices }, { coins: 8 }))).toMatchObject({ kind: 'wait', text: '2 more coins' });
    expect(suggestion(known())).toMatchObject({ kind: 'wait', title: 'Win stage 1' });
  });
  it('shows every unlocked set bonus', () => {
    expect(setBonuses(known({ sets: [{ set: 'rook', pieces: 3 }, { set: 'juno', pieces: 3 }] }).info)).toHaveLength(2);
    expect(setBonuses(known({ sets: [{ set: 'rook', pieces: 6 }] }).info)[0]).toMatch(/blast.*boss/);
  });
});

describe('bag and sheet', () => {
  it('sorts spare copies by tier then place without changing info', () => {
    const bag = [entry('rook-glove:2'), entry('nix-core:7', 1, true), entry('juno-pack:2', 3, true), entry('rook-armour:5')];
    const rows = bagRows(known({ bag }).info);
    expect(rows.map(b => [b.item, b.spare])).toEqual([['rook-armour:5', 1], ['juno-pack:2', 2], ['rook-glove:2', 1]]);
    expect(bag[0]!.item).toBe('rook-glove:2');
  });
  it('keeps all perk lines including multiple unlocks at one tier', () => {
    for (const item of ITEMS) {
      const v = pieceView(itemKey(item.set, item.slot, 3));
      expect(v.perks).toEqual(item.perks.map(p => ({ letter: TIER_NAMES[p.tier - 1], open: p.tier <= 3, text: p.text })));
    }
    expect(pieceView('rook-armour:3')).toMatchObject({ name: 'Castle Plate', bonus: '+45 city health' });
    expect(levelView(known({ slots: { ...slots, armour: { ...max, level: 5 } } }).info, 'armour').next?.level).toBe(15);
  });
  it('previews only matching spares, and changes the set of the result', () => {
    const bag = [entry('nix-gun:1', 1, true), entry('rook-gun:1', 2, false, true), entry('juno-gun:1', 1, false, true), entry('rook-pack:1'), entry('rook-gun:2')];
    const { info } = known({ bag });
    expect(mergeView(info, 'juno-gun:1')).toMatchObject({
      inputs: ['rook-gun:1', 'rook-gun:1', 'juno-gun:1'], choices: ['rook-gun:1', 'juno-gun:1'], output: 'juno-gun:2',
    });
    expect(mergeView(info, 'rook-gun:1')?.output).toBe('rook-gun:2');
    expect(mergeView(info, 'rook-gun:7')).toBeNull();
  });
  it('counts a worn copy only if spares run out', () => {
    const worn = entry('nix-gun:1', 1, true, true);
    const preview = (n: number) => mergeView(known({ bag: [worn, entry('rook-gun:1', n, false, true)] }).info, worn.item);
    expect(preview(2)?.inputs).toContain(worn.item);
    expect(preview(3)?.inputs).not.toContain(worn.item);
    expect(preview(3)?.output).toBe('nix-gun:2');
  });
  it('counts only net additions to the bag, best last', () => {
    expect(bagGains([entry('rook-gun:3'), entry('juno-core:1', 3)], [entry('rook-gun:3', 3), entry('juno-core:2')]))
      .toEqual([{ item: 'juno-core:2', count: 1 }, { item: 'rook-gun:3', count: 2 }]);
  });
  it('offers to wear a better find only while it is still in the bag', () => {
    const state = known({ bag: [entry('rook-gun:3'), entry('juno-core:2', 1, true)] }, { armed: true });
    expect(betterFind({ ...state, save }, ['rook-gun:3'])).toBeUndefined();
    expect(betterFind(state, ['juno-core:2'])).toBeUndefined();
    expect(betterFind(state, ['rook-gun:3', 'juno-core:2'])).toBe('rook-gun:3');
  });
  it('finds the latest open hunt, or none', () => {
    const { info } = known({ stages: stages(7) });
    expect(huntStage(info, 'rook')).toBe(7);
    expect(huntStage(info, 'juno')).toBe(2);
    expect(huntStage(known().info, 'bram')).toBe(0);
  });
});

describe('stages', () => {
  it('points at the first stage not won', () => { expect(frontier(known({ stages: stages(3) }))).toBe(3); });
  it('has a name for any stage, and a boss only where there is one', () => {
    expect(stageName(1)).toBe(STAGES[0]!.name);
    expect(stageName(99)).toBe('Stage 99');
    expect(stageBoss(99)).toBeNull();
    expect(stageBossTraits(1)).toEqual([]);
    expect(stageBossTraits(11)).toEqual([{ name: 'Orbit', text: 'Never stands still' }]);
    expect(stageBossTraits(30).map((t) => t.name)).toEqual(['Learning', 'Countdown']);
  });
  it('titles a loss by the wave it reached', () => {
    expect(runTitle({ won: false, wavesCleared: 4, config: { endless: false } })).toBe('Wave 5');
    expect(runTitle({ won: true, wavesCleared: 15, config: { endless: false } })).toBe('City saved');
  });
});

describe('what beat the player', () => {
  it('names the worst threat and what answers it, and counts every boss as one', () => {
    expect(beatenBy({ hurtBy: { hulk: 60, scout: 30, bomb: 10 } })).toEqual({ name: 'Hulks', percent: 60, helps: ['force', 'fire'] });
    expect(beatenBy({ hurtBy: { rivetmaw: 40, boss: 20, scout: 40 } })).toMatchObject({ name: 'Boss attacks', percent: 60 });
    expect([beatenBy({ hurtBy: {} }), beatenBy({})]).toEqual([null, null]);
  });
});
