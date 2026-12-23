import { describe, expect, it } from 'vitest';
import type { GearKey } from '../../contracts';
import { CRATES, GEAR, PARTS, PATHS, PATH_AT, PATH_MAX, RUSTY_MAX, STAGES, WEAPONS } from '../../data';
import { fakeMeta, fakeSave } from './fakeMeta';
import { alike, badge, beatenBy, bestBuy, crateQueue, frontier, groupOf, landing, mergedKey, mustChoose, nextTrait, openTabs, partProgress, piecesOf, pieceView, roadLevels, robotAt, runTitle, seenId, stageBoss, stageBossTraits, stageName, stepWeapon, TABS, traitRows, unexplained, waits, whereTo } from './logic';

const chosen = { runs: 5, rusty: RUSTY_MAX, path: 'missile', paths: { missile: PATH_AT.evolve } } as const;

describe('tabs', () => {
  it('shows a new player the robot and what it can become, and grows with the save', () => {
    expect(openTabs(fakeMeta())).toEqual(['paths', 'parts', 'home']);
    expect(openTabs(fakeMeta({ runs: 1 }))).toEqual(['paths', 'parts', 'home', 'crates']);
    expect(openTabs(fakeMeta(chosen))).toEqual(['paths', 'parts', 'weapons', 'wall', 'home', 'crates', 'goals']);
  });
  it('explains a feature once', () => {
    expect(unexplained(fakeMeta(), 'crates')).toBeNull();
    expect(unexplained(fakeMeta({ runs: 1 }), 'crates')?.feature).toBe('crates');
    expect(unexplained(fakeMeta({ runs: 1, seen: [seenId('crates')] }), 'crates')).toBeNull();
  });
  it('counts only what waits now', () => {
    expect(badge(fakeMeta(), 'home', 0)).toBe(0);
    expect(badge(fakeMeta({ coins: 5000 }), 'home', 0)).toBe(0);
    expect(badge(fakeMeta({ coins: 5000 }), 'parts', 0)).toBe(PARTS.length);
    expect(badge(fakeMeta({ coins: 5000 }), 'paths', 0)).toBe(1);
    expect(badge(fakeMeta({ crates: { salvage: 2, prime: 1 } }), 'crates', 0)).toBe(0);
    expect(badge(fakeMeta({ runs: 1, crates: { salvage: 2, prime: 1 } }), 'crates', 0)).toBe(3);
    const patrol = fakeMeta({ stagesWon: [1], patrolSince: 1 });
    expect([badge(patrol, 'goals', 2), badge(patrol, 'goals', 1e9)]).toEqual([0, 1]);
  });
});

describe('the three buttons at the bottom', () => {
  const met = ['crates', 'orders', 'turrets', 'path', 'weapons'].map((f) => `feature-${f}`);
  it('hold every page once', () => {
    expect(new Set(TABS).size).toBe(TABS.length);
    expect(TABS.map(groupOf)).toEqual(['upgrades', 'upgrades', 'upgrades', 'upgrades', 'home', 'rewards', 'rewards']);
  });
  it('get a dot for news and rewards, never for coins to spend', () => {
    expect(waits(fakeMeta({ coins: 5000 }), 'upgrades', 0)).toBe(false);
    expect(waits(fakeMeta({ runs: 1 }), 'rewards', 0)).toBe(true);
    const calm = { ...chosen, coins: 5000, seen: met };
    expect([waits(fakeMeta(calm), 'upgrades', 0), waits(fakeMeta(calm), 'rewards', 0)]).toEqual([false, false]);
    expect(waits(fakeMeta({ ...calm, crates: { salvage: 1, prime: 0 } }), 'rewards', 0)).toBe(true);
  });
  it('open what is new, then what can be taken, then the page seen last', () => {
    const calm = { ...chosen, seen: met };
    expect(landing(fakeMeta({ ...calm, seen: met.filter((f) => f !== 'feature-turrets') }), 'upgrades', 'parts', 0)).toBe('wall');
    expect(landing(fakeMeta({ ...calm, crates: { salvage: 1, prime: 0 } }), 'rewards', 'goals', 0)).toBe('crates');
    expect([landing(fakeMeta(calm), 'rewards', 'goals', 0), landing(fakeMeta(calm), 'upgrades', undefined, 0)]).toEqual(['goals', 'paths']);
  });
});

describe('paths', () => {
  it('asks for a path once, when the starter is done growing', () => {
    expect([mustChoose(fakeMeta({ rusty: RUSTY_MAX - 1 })), mustChoose(fakeMeta({ rusty: RUSTY_MAX })), mustChoose(fakeMeta(chosen))]).toEqual([false, true, false]);
  });
  it('shows every purchase of a road, with one next step', () => {
    const road = roadLevels('missile', 8);
    expect(road).toHaveLength(PATH_MAX - RUSTY_MAX);
    expect(road.filter((r) => r.state === 'next').map((r) => r.level)).toEqual([9]);
    expect(road.every((r) => r.steps.length > 0)).toBe(true);
    expect(road.flatMap((r) => r.steps)).toHaveLength(PATHS[0]!.road.length);
    expect(roadLevels('missile', 0)[0]!.state).toBe('next');
  });
  it('knows which weapon each step hands out', () => {
    for (const p of PATHS) for (const branch of [0, 1] as const) {
      expect(p.road.flatMap((s) => stepWeapon(p.id, s, branch) ?? [])).toEqual([p.weapons[0], p.weapons[1], p.weapons[2][branch]]);
      expect([robotAt(p.id, PATH_AT.evolve, branch), robotAt(p.id, PATH_MAX, branch)]).toEqual([p.robots[0], p.robots[branch]]);
    }
  });
});

describe('gear', () => {
  const gear = { 'thumper:1': 2, 'long-barrel:1': 1, 'long-barrel:3': 1, 'boiler:2': 1 } as const;
  it('sorts the pieces of a slot and counts what can merge', () => {
    const save = fakeSave({ gear });
    expect(piecesOf(save, 'barrel').map((p) => p.key)).toEqual(['long-barrel:3', 'long-barrel:1', 'thumper:1']);
    expect([alike(save, 'thumper:1'), alike(save, 'boiler:2')]).toEqual([3, 1]);
    expect(mergedKey('thumper:1')).toBe('thumper:2');
  });
  it('says from which tier a perk works, and has words for every piece', () => {
    expect(pieceView('thumper:1').perk.from).toBe('Rare');
    expect(pieceView('thumper:3').perk).toEqual({ text: GEAR.find((g) => g.id === 'thumper')!.perks[0].text, from: null });
    expect(pieceView('thumper:5').perk.text).toBe(GEAR.find((g) => g.id === 'thumper')!.perks[1].text);
    for (const g of GEAR) for (const t of [1, 2, 3, 4, 5]) expect(pieceView(`${g.id}:${t}` as GearKey).stat).toBeTruthy();
  });
  it('tells where the pieces of a crate went', () => {
    const before = fakeSave().parts, after = fakeSave({ gear, parts: { ...before, barrel: { level: 1, gear: 'thumper:1' } } });
    expect(whereTo(['thumper:1', 'thumper:1', 'boiler:2'], before, after)).toEqual(['Worn now', 'Can merge', 'In the bag']);
  });
  it('opens the best crates last', () => { expect(crateQueue(fakeSave({ crates: { prime: 1, salvage: 2 } }))).toEqual(['salvage', 'salvage', Object.keys(CRATES).at(-1)]); });
});

describe('part milestones', () => {
  it.each(PARTS)('tracks progress toward each $name ability and shows completed marks', p => {
    expect(partProgress(p, 4)).toMatchObject({ progress: 0.8, ready: true, next: p.marks[0], owned: [] });
    expect(partProgress(p, 10)).toMatchObject({ progress: 0.5, ready: false, next: p.marks[1], owned: [p.marks[0]] });
    expect(partProgress(p, 24)).toMatchObject({ progress: 0.9, ready: true, next: p.marks[2] });
    expect(partProgress(p, 55)).toEqual({ progress: 1, ready: false, next: undefined, owned: p.marks });
  });

  it('suggests the ability and names it before buying', () => {
    const meta = fakeMeta({ coins: 100, parts: { ...fakeSave().parts, loader: { level: 4, gear: null } } });
    expect(bestBuy(meta)).toMatchObject({ action: { kind: 'level-part', slot: 'loader' }, gain: 'Every wave opens with 6 missiles' });
  });
});

describe('the best buy', () => {
  it('is nothing for the poor, and always something that can be paid', () => {
    expect(bestBuy(fakeMeta())).toBeNull();
    const meta = fakeMeta({ coins: 13 }), buy = bestBuy(meta)!;
    expect(buy.cost).toBeLessThanOrEqual(13);
    expect(buy.power).toBeGreaterThan(0);
    expect(meta.act(buy.action)).toBe(true);
  });
});

describe('stages', () => {
  it('points at the first stage not won', () => { expect(frontier(fakeMeta({ stagesWon: [1, 2] }))).toBe(3); });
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

describe('traits', () => {
  it('keeps every trait closed at level 1, and ends after the last one', () => {
    const save = fakeSave();
    for (const w of WEAPONS) {
      expect(traitRows(save, w.id).every((r) => !r.open && r.chosen === null), w.id).toBe(true);
      expect(nextTrait(w.id, 99)).toBeNull();
    }
  });
});

describe('what beat the player', () => {
  it('names the worst threat and what answers it, and counts every boss as one', () => {
    expect(beatenBy({ hurtBy: { hulk: 60, scout: 30, bomb: 10 } })).toEqual({ name: 'Hulks', percent: 60, helps: ['force', 'fire'] });
    expect(beatenBy({ hurtBy: { rivetmaw: 40, boss: 20, scout: 40 } })).toMatchObject({ name: 'Boss attacks', percent: 60 });
    expect([beatenBy({ hurtBy: {} }), beatenBy({})]).toEqual([null, null]);
  });
});
