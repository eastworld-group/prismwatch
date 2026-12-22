import { describe, expect, it } from 'vitest';
import type { WeaponId } from '../../contracts';
import { CARDS, WEAPONS } from '../../data';
import { cardIcon, effectIcon, weaponIcon } from './icons';
import { PressGuard, barSteps, baseIsLow, cardView, damageRows, fusionProgress, lockMode, resultText, shortNumber, shownHp, skillView, takenCards, tipFor, tipLearned } from './logic';

const ALL: WeaponId[] = ['seeker-missiles', 'lance-laser', 'siege-rocket', 'cryo-beam'];
const build = (ranks: Partial<Record<WeaponId, number>>, more: { cards?: string[]; fusions?: ('yellow' | 'cyan' | 'magenta')[]; loadout?: WeaponId[] } = {}) => ({
  weapons: (Object.entries(ranks) as [WeaponId, number][]).map(([weapon, rank]) => ({ weapon, rank, cooldown: 0, targets: [], ramp: 0 })),
  cards: more.cards ?? [], fusions: more.fusions ?? [], config: { loadout: more.loadout ?? ALL },
});

describe('press guard for panels', () => {
  const opened = () => { const g = new PressGuard<string>({ delay: 400, alone: true }); g.open(1000); return g; };

  it('ignores a press that starts in the first 400 ms, even if it ends later', () => {
    const g = opened();
    expect(g.down(1, 'a', 1399, true)).toBe(false);
    expect(g.up(1, 'a')).toBeNull();
    expect(g.down(1, 'a', 1400, true)).toBe(true);
    expect(g.up(1, 'a')).toBe('a');
  });
  it('needs the press to end on the card it started on', () => {
    const g = opened();
    g.down(1, 'a', 2000, true);
    expect(g.up(1, 'b')).toBeNull();
    g.down(1, 'a', 2100, true);
    expect(g.up(1, null)).toBeNull();
    g.down(1, null, 2200, true);
    expect(g.up(1, 'a')).toBeNull();
  });
  it('never counts a finger that was down when the cards appeared', () => {
    const g = new PressGuard<string>({ delay: 400, alone: true });
    g.down(1, null, 500, true);
    g.open(1000);
    expect(g.anyHeld).toBe(true);
    // A second finger does not count until the first is gone.
    g.down(2, 'a', 2000, false);
    expect(g.up(2, 'a')).toBeNull();
    expect(g.up(1, 'a')).toBeNull();
    g.down(3, 'a', 2100, true);
    expect(g.up(3, 'a')).toBe('a');
  });
  it('drops a press when another finger lands, or the browser cancels it', () => {
    const g = opened();
    g.down(1, 'a', 2000, true);
    g.down(2, 'b', 2010, false);
    expect(g.up(1, 'a')).toBeNull();
    expect(g.up(2, 'b')).toBeNull();
    g.down(3, 'a', 2100, true);
    g.cancel(3);
    expect(g.up(3, 'a')).toBeNull();
  });
  it('starts again when new cards appear in the middle of a press', () => {
    const g = opened();
    g.down(1, 'a', 2000, true);
    g.open(2050);
    expect(g.up(1, 'a')).toBeNull();
  });
  it('recovers when a lift was never reported', () => {
    const g = opened();
    g.down(1, null, 2000, true);
    g.down(9, 'a', 3000, true);
    expect(g.up(9, 'a')).toBe('a');
  });
  it('lets battle buttons work at once while a thumb is aiming', () => {
    const g = new PressGuard<string>({ delay: 0, alone: false });
    g.down(1, null, 0, true);
    g.down(2, 'speed', 5, false);
    expect(g.up(2, 'speed')).toBe('speed');
  });
});

describe('card text', () => {
  it('shows the weapon, both ranks and the text of the rank it reaches', () => {
    expect(cardView('rank-seeker-missiles', build({ 'seeker-missiles': 2 }))).toMatchObject({ name: 'Seeker Missiles', note: 'Rank 2 to 3', text: 'Missiles hit harder', colours: ['green'] });
    expect(cardView('build-cryo-beam', build({}))).toMatchObject({ name: 'Cryo Beam', note: 'New weapon', colours: ['blue'] });
  });
  it('counts copies and gives cards the colour they help', () => {
    expect(cardView('power', build({}, { cards: ['power', 'repair', 'power'] })).note).toBe('Have 2 of 4');
    expect(cardView('power', build({})).note).toBe('');
    expect(cardView('red-core', build({})).colours).toEqual(['red']);
    expect(cardView('shatter', build({})).colours).toEqual(['blue']);
    expect(cardView('fusion-cyan', build({}))).toMatchObject({ note: 'Green + blue', colours: ['green', 'blue'] });
  });
  it('survives a card it does not know', () => {
    expect(cardView('strange-new-card', build({}))).toMatchObject({ name: 'Strange new card', def: null });
  });
  it('has a name, words and a real icon for every card', () => {
    const unknown = effectIcon(null);
    for (const c of CARDS) {
      const view = cardView(c.id, build({ 'seeker-missiles': 1, 'lance-laser': 1, 'siege-rocket': 1, 'cryo-beam': 1 }));
      expect(view.name && view.text, c.id).toBeTruthy();
      expect(cardIcon(c), `${c.id} has no icon`).not.toBe(unknown);
    }
    expect(WEAPONS.every((w) => weaponIcon(w.id) !== unknown)).toBe(true);
  });
});

describe('fusion hint', () => {
  const hint = (id: string, b: ReturnType<typeof build>) => cardView(id, b).hint;

  it('names the partner that is nearest', () => {
    expect(hint('build-seeker-missiles', build({ 'cryo-beam': 2, 'lance-laser': 1 }))).toMatchObject({ text: 'Green rank 2 + blue rank 2 = Cyan', completes: false });
    expect(hint('build-seeker-missiles', build({ 'cryo-beam': 1, 'lance-laser': 2 }))?.recipe.colour).toBe('yellow');
  });
  it('says so when the card is the last step', () => {
    expect(hint('rank-seeker-missiles', build({ 'seeker-missiles': 1, 'cryo-beam': 2 }))).toMatchObject({ text: 'Unlocks Cyan (green + blue)', completes: true });
  });
  it('stays quiet when the card brings no fusion closer', () => {
    expect(hint('rank-seeker-missiles', build({ 'seeker-missiles': 3 }))).toBeNull();
    // Another red weapon is already further along.
    expect(hint('build-siege-rocket', build({ 'lance-laser': 2 }))).toBeNull();
    expect(hint('power', build({}))).toBeNull();
    expect(hint('rank-lance-laser', build({ 'lance-laser': 1 }, { loadout: ['lance-laser', 'siege-rocket'] }))).toBeNull();
    expect(hint('rank-lance-laser', build({ 'lance-laser': 1 }, { fusions: ['yellow', 'magenta'] }))).toBeNull();
  });
  it('lists only fusions the loadout can reach', () => {
    expect(fusionProgress(build({ 'seeker-missiles': 4, 'lance-laser': 1 }, { loadout: ['seeker-missiles', 'lance-laser'] })).map((f) => [f.recipe.colour, f.done, f.ranks])).toEqual([['yellow', false, [1, 2]]]);
  });
});

describe('readouts', () => {
  it('raises the alarm below 30% and never shows 0 while the base stands', () => {
    expect([baseIsLow(30, 100), baseIsLow(29.9, 100), baseIsLow(0, 0)]).toEqual([false, true, true]);
    expect([shownHp(0.2), shownHp(0), shownHp(-3)]).toEqual([1, 0, 0]);
  });
  it('keeps bars between empty and full', () => {
    expect([barSteps(5, 0), barSteps(-1, 10), barSteps(30, 10), barSteps(5, 10)]).toEqual([0, 0, 1, 0.5]);
  });
  it('names the lock state', () => {
    const f = { active: false, byAuto: false, light: 240, capacity: 240 };
    expect([lockMode(f), lockMode({ ...f, light: 59 }), lockMode({ ...f, active: true, light: 10 }), lockMode({ ...f, active: true, byAuto: true })]).toEqual(['ready', 'charging', 'on', 'auto']);
  });
  it('shortens numbers without rounding up to the next unit', () => {
    expect([0.4, 999, 999.6, 1250, 9990, 34567, 999999, 1200000].map(shortNumber)).toEqual(['0', '999', '1k', '1.2k', '9.9k', '34k', '999k', '1.2m']);
  });
  it('sorts damage and survives a run without any', () => {
    expect(damageRows({})).toEqual([]);
    expect(damageRows({ 'cryo-beam': 25, 'lance-laser': 75, 'siege-rocket': 0 }).map((r) => [r.weapon, r.percent, r.bar])).toEqual([['lance-laser', 75, 1], ['cryo-beam', 25, 1 / 3]]);
  });
  it('says plainly how the run ended', () => {
    const run = { ticks: 1, level: 1, kills: 1, damageByWeapon: {}, hp: 1, fusions: [], cards: [], elites: 0, bosses: [], blocked: 0, config: { seed: 1, stage: 1, endless: false, robot: 'rook', robotLevel: 1, loadout: ALL, effects: [], ascension: 0 } } as const;
    expect(resultText({ ...run, won: true, wavesCleared: 15 })).toMatchObject({ title: 'Won', wave: 15 });
    expect(resultText({ ...run, won: false, wavesCleared: 6 })).toMatchObject({ title: 'Lost', wave: 7 });
    expect(resultText({ ...run, won: false, wavesCleared: 15 }).wave).toBe(15);
    expect(resultText({ ...run, won: false, wavesCleared: 31, config: { ...run.config, endless: true } })).toMatchObject({ wave: 32 });
  });
  it('counts taken cards and leaves weapons and fusions to their own lists', () => {
    expect(takenCards(['power', 'build-cryo-beam', 'power', 'fusion-cyan', 'repair']).map((c) => [c.name, c.count])).toEqual([['Reactor boost', 2], ['Repair crew', 1]]);
  });
});

describe('tips', () => {
  type Playing = Parameters<typeof tipFor>[0];
  const focus = { active: false, byAuto: false, x: 0, y: 0, light: 240, capacity: 240 };
  const playing = (more: object = {}) => ({ phase: 'combat', boss: null, focus, cards: [], ...more }) as unknown as Playing;
  const boss = (lit: number, stunned = 0) => ({ stunned, attack: { marks: [{ lit, need: 60 }] } });
  const never = () => false, always = () => true;

  it('teaches one thing at a time, and nothing twice', () => {
    expect([tipFor(playing(), never), tipFor(playing({ phase: 'draft' }), never), tipFor(playing({ boss: boss(0) }), never)]).toEqual(['tip-aim', 'tip-pick', 'tip-ring']);
    expect(tipFor(playing({ boss: { stunned: 0, attack: null } }), never)).toBeNull();
    expect([playing(), playing({ phase: 'draft' }), playing({ boss: boss(0) })].map((s) => tipFor(s, always))).toEqual([null, null, null]);
  });
  it('is learned by doing it, not by Auto-Lock doing it', () => {
    expect([focus, { ...focus, active: true, byAuto: true }, { ...focus, active: true }].map((f) => tipLearned(playing({ focus: f }), 'tip-aim'))).toEqual([false, false, true]);
    expect([playing(), playing({ cards: ['power'] })].map((s) => tipLearned(s, 'tip-pick'))).toEqual([false, true]);
    expect([boss(59), boss(60), boss(0, 30)].map((b) => tipLearned(playing({ boss: b }), 'tip-ring'))).toEqual([false, true, true]);
  });
});

describe('robot skill', () => {
  it('fills the ring while it charges and counts whole seconds', () => {
    const skill = { active: 0, cooldown: 0, cooldownMax: 1200 } as Parameters<typeof skillView>[0];
    expect(skillView(skill)).toEqual({ mode: 'ready', share: 1, seconds: 0 });
    expect(skillView({ ...skill, cooldown: 1200 })).toMatchObject({ mode: 'charging', share: 0 });
    expect(skillView({ ...skill, cooldown: 1 })).toMatchObject({ mode: 'charging', seconds: 1 });
    expect(skillView({ ...skill, cooldown: 900, active: 60 }).mode).toBe('active');
  });
});
