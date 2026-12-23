import { expect, it } from 'vitest';
import { CARDS, TUNING } from '../../data';
import { createBattle } from '../core/battle';
import { config } from '../core/fixtures';
import { hash } from '../core/hash';
import { send, step } from '../core/step';
import { draft } from './index';

function rusty(endless = false) {
  const run = createBattle({ ...config, robot: 'rusty', loadout: ['popgun'], endless }, draft);
  run.empty = true;
  return run;
}

function finish(run: ReturnType<typeof rusty>, wave: number) {
  run.state.wave = wave;
  run.state.waveTick = TUNING.waveTicks - 1;
  step(run);
}

it('offers the mechanic before normal picks and keeps rerolls, bans and cores intact', () => {
  const run = rusty(), s = run.state;
  s.picksOwed = s.cores = 1;
  finish(run, 5);
  const offers = ['patch-up', 'open-hood', 'good-parts'];
  expect(s.draft).toMatchObject({ visitor: 'mechanic', offers });
  expect(run.events.at(-1)).toMatchObject({ kind: 'draft-open', visitor: 'mechanic' });
  const frozen = hash(run);
  send(run, { tick: s.tick, seq: 0, kind: 'ban', card: offers[0]! });
  send(run, { tick: s.tick, seq: 1, kind: 'reroll' });
  step(run);
  expect(hash(run)).toBe(frozen);
  send(run, { tick: s.tick, seq: 2, kind: 'pick', card: 'open-hood' });
  step(run);
  expect(s.picksOwed).toBe(3);
  expect(s.cores).toBe(0);
  expect(s.draft).toMatchObject({ visitor: null, worth: 2 });
  expect(s.draft?.offers).toContain('rank-popgun');
  send(run, { tick: s.tick, seq: 3, kind: 'skip' });
  step(run);
  // What the battle had earned waits for the next wave.
  expect(s).toMatchObject({ wave: 6, phase: 'combat', picksOwed: 1 });
});

it('applies the dealer cost without killing the city and one rare choice that counts twice', () => {
  const run = rusty(), s = run.state;
  s.hp = 2;
  finish(run, 10);
  expect(s.draft).toMatchObject({ visitor: 'dealer', offers: ['shady-core', 'loose-change', 'hot-goods'] });
  draft.command(run, { kind: 'pick', card: 'shady-core' });
  expect(s).toMatchObject({ hp: 1, maxHp: TUNING.baseHp * 0.8, picksOwed: 2, cores: 0, draft: { visitor: null, worth: 2 } });
  for (const id of s.draft!.offers) expect(CARDS.find(c => c.id === id)!.rarity).toBe('rare');
  draft.command(run, { kind: 'skip' });
  expect(s).toMatchObject({ hp: 1 + 2 * TUNING.skipRepair, phase: 'combat' });
});

it('repeats both visits in Endless without owed picks and replays their hashes', () => {
  function play() {
    const run = rusty(true), s = run.state;
    const hashes = [];
    s.hp = 1;
    for (const wave of [5, 10, 20, 25, 35]) {
      finish(run, wave);
      hashes.push(hash(run));
      const card = s.draft!.visitor === 'mechanic' ? 'patch-up' : 'loose-change';
      const command = wave === 35 ? { kind: 'skip' } as const : { kind: 'pick', card } as const;
      send(run, { ...command, tick: s.tick, seq: wave });
      step(run);
      expect(s.wave).toBe(wave + 1);
      hashes.push(hash(run));
    }
    expect(s.coins).toBe(120);
    expect(s.hp).toBe(1 + 2 * Math.round(TUNING.baseHp * 0.4) + TUNING.skipRepair);
    return hashes;
  }
  expect(play()).toEqual(play());
});

it('keeps Rusty choices useful after the last rank and through bans and rerolls', () => {
  const run = rusty(), s = run.state;
  s.weapons[0]!.rank = 4;
  s.level = s.picksOwed = 20;
  draft.open(run);
  for (let n = 0; n < 20; n++) {
    const offers = s.draft!.offers;
    expect(offers.some(id => CARDS.find(c => c.id === id)!.needs?.weapons?.includes('popgun'))).toBe(true);
    for (const id of offers) {
      const c = CARDS.find(card => card.id === id)!;
      expect(['common', 'rare']).toContain(c.rarity);
      expect(c.visitor).toBeUndefined();
      expect(c.id).not.toBe('quick-charge');
    }
    if (!n) draft.command(run, { kind: 'ban', card: offers[0]! });
    else draft.command(run, n === 1 ? { kind: 'reroll' } : { kind: 'skip' });
    if (!s.draft) { s.picksOwed = 1; draft.open(run); }
  }
});
