import { expect, it } from 'vitest';
import { ASCENSION, BOSS, BOSSES, CARDS, ECONOMY, restingTrait, STAGES, TUNING } from '../../data';
import { damage } from '../combat/damage';
import { createBattle } from '../core/battle';
import { config, stub } from '../core/fixtures';
import { step } from '../core/step';

function waveEight(stage: number) {
  const run = createBattle({ ...config, stage, ascension: ASCENSION.length, loadout: ['popgun'] }, stub);
  const s = run.state;
  s.wave = 8;
  s.tick = (s.wave - 1) * TUNING.waveTicks;
  run.cursor = run.plan.findIndex(entry => entry.tick >= s.tick);
  s.weapons[0]!.cooldown = 1e6;
  s.hp = s.maxHp = 10000;
  s.aim.auto = true;
  return run;
}

it.each(STAGES)('stage $id keeps spawning and advancing waves until the mini leaves without a reward', stage => {
  const run = waveEight(stage.id);
  const s = run.state, e = s.enemies;
  const def = BOSSES.find(b => b.id === stage.waves[7]!.mini)!;
  step(run);
  expect(s.boss).toMatchObject({ boss: def.id, mini: true });
  const id = s.boss!.id, i = e.id.indexOf(id);
  expect(e.count).toBeGreaterThan(1);
  expect(e.maxHp[i]).toBeCloseTo(def.hp * run.rules.hp * TUNING.bossHp[stage.id - 1]! * TUNING.stageHp[stage.id - 1]! * BOSS.miniHp, -1);
  e.hp[i]! *= 0.25;
  for (let n = 1; n < BOSS.arrival; n++) step(run);
  const mark = s.boss!.attack!.marks[0]!, first = def.attacks[0]!;
  expect(mark.radius).toBe(first.marks[0]!.radius / 2);
  expect(mark.x - e.x[i]!).toBeCloseTo(first.marks[0]!.x / 2);
  for (let n = BOSS.arrival; n < TUNING.waveTicks; n++) step(run);
  expect(s).toMatchObject({ wave: 9, waveTick: 0, phase: 'combat' });
  for (let n = TUNING.waveTicks; n < BOSS.miniTicks - 1; n++) step(run);
  expect(s.boss).toMatchObject({ id, second: false, trait: restingTrait() });
  expect(run.events.some(ev => ev.kind === 'boss-trait')).toBe(false);
  expect(run.events.some(ev => ev.kind === 'spawn' && ev.tick > 8 * TUNING.waveTicks)).toBe(true);
  const warnings = run.events.filter(ev => ev.kind === 'boss-warning');
  expect(warnings.length).toBeGreaterThan(1);
  expect(warnings.every(ev => ev.attack === first.id)).toBe(true);
  step(run);
  expect(s).toMatchObject({ wave: 10, boss: null, phase: 'combat', cores: 0, kills: 0 });
  expect(e.id.subarray(0, e.count)).not.toContain(id);
  expect(run.elites).toBe(0);
  expect(run.bosses).toEqual([]);
  expect(run.events.some(ev => ev.kind === 'boss-second' || ev.kind === 'boss-death' || ev.kind === 'core')).toBe(false);
});

it('pays one elite core, offers rare or better, and keeps the wave running on a mini kill', () => {
  const run = waveEight(1);
  const s = run.state, e = s.enemies;
  for (let n = 0; n < BOSS.arrival; n++) step(run);
  const id = s.boss!.id;
  const other = e.id[1]!, y = e.y[1]!;
  damage(run, 0, e.id.indexOf(id), 1e9, false);
  step(run);
  expect(e.y[e.id.indexOf(other)]).toBeGreaterThan(y);
  expect(s).toMatchObject({ boss: null, kills: 1, wave: 8, phase: 'combat', picksOwed: 1, cores: 1, coins: ECONOMY.perElite });
  expect(run.elites).toBe(1);
  expect(run.bosses).toEqual([]);
  expect(run.events.filter(ev => ev.kind === 'core')).toHaveLength(1);
  expect(run.events.filter(ev => ev.kind === 'death')).toMatchObject([{ id, elite: true }]);
  expect(run.events.some(ev => ev.kind === 'boss-death' || ev.kind === 'run-end')).toBe(false);
  for (let n = s.waveTick; n < TUNING.waveTicks; n++) step(run);
  expect(s.phase).toBe('draft');
  expect(s.draft!.offers).toHaveLength(TUNING.offers);
  for (const card of s.draft!.offers) {
    expect(['rare', 'epic', 'legendary']).toContain(CARDS.find(c => c.id === card)!.rarity);
  }
});

it('rotates through all Endless bosses before repeating and advances after each kill', () => {
  const run = createBattle({ ...config, endless: true }, stub);
  const s = run.state;
  for (let n = 1; n <= BOSSES.length + 1; n++) {
    s.wave = n * TUNING.waves;
    step(run);
    expect(s.boss).toMatchObject({ boss: BOSSES[(n - 1) % BOSSES.length]!.id, mini: false });
    damage(run, 0, 0, s.enemies.maxHp[0]! * 2, false);
    step(run);
    expect(s).toMatchObject({ boss: null, phase: 'combat', wave: n * TUNING.waves + 1, waveTick: 0 });
  }
});
