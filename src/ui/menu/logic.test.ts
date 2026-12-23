import { describe, expect, it } from 'vitest';
import type { GearKey } from '../../contracts';
import { CRATES, GEAR, PARTS, PATHS, PATH_MAX, RUSTY_MAX, STAGES, WEAPONS } from '../../data';
import { fakeMeta, fakeSave } from './fakeMeta';
import { alike, badge, bestBuy, crateQueue, frontier, mergedKey, mustChoose, nextTrait, openTabs, piecesOf, pieceView, roadLevels, runTitle, seenId, stageBoss, stageName, stepWeapon, traitRows, unexplained, whereTo } from './logic';

const chosen = { runs: 5, rusty: RUSTY_MAX, robot: 'rook', paths: { missile: 1 } } as const;

describe('tabs', () => {
  it('shows a new player only the robot, and grows with the save', () => {
    expect(openTabs(fakeMeta())).toEqual(['home']);
    expect(openTabs(fakeMeta({ runs: 1 }))).toEqual(['home', 'crates']);
    expect(openTabs(fakeMeta(chosen))).toEqual(['paths', 'weapons', 'home', 'crates', 'goals']);
  });
  it('explains a feature once', () => {
    expect(unexplained(fakeMeta(), 'crates')).toBeNull();
    expect(unexplained(fakeMeta({ runs: 1 }), 'crates')?.feature).toBe('crates');
    expect(unexplained(fakeMeta({ runs: 1, seen: [seenId('crates')] }), 'crates')).toBeNull();
  });
  it('counts only what waits now', () => {
    expect(badge(fakeMeta(), 'home', 0)).toBe(0);
    expect(badge(fakeMeta({ coins: 5000 }), 'home', 0)).toBe(PARTS.length + 1);
    expect(badge(fakeMeta({ crates: { salvage: 2, prime: 1 } }), 'crates', 0)).toBe(0);
    expect(badge(fakeMeta({ runs: 1, crates: { salvage: 2, prime: 1 } }), 'crates', 0)).toBe(3);
    const patrol = fakeMeta({ stagesWon: [1], patrolSince: 1 });
    expect([badge(patrol, 'goals', 2), badge(patrol, 'goals', 1e9)]).toEqual([0, 1]);
  });
});

describe('paths', () => {
  it('asks for a path once, when the starter is done growing', () => {
    expect([mustChoose(fakeMeta({ rusty: RUSTY_MAX - 1 })), mustChoose(fakeMeta({ rusty: RUSTY_MAX })), mustChoose(fakeMeta(chosen))]).toEqual([false, true, false]);
  });
  it('shows every level of a road, with one next step', () => {
    const road = roadLevels('missile', 3);
    expect(road).toHaveLength(PATH_MAX);
    expect(road.filter((r) => r.state === 'next').map((r) => r.level)).toEqual([4]);
    expect(road.flatMap((r) => r.steps)).toHaveLength(PATHS[0]!.road.length);
    expect(roadLevels('missile', 0)[0]!.state).toBe('next');
  });
  it('knows which weapon each step hands out', () => {
    for (const p of PATHS) expect(p.road.flatMap((s) => stepWeapon(p.id, s) ?? [])).toEqual(p.weapons);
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
