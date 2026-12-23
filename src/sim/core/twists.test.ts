import { expect, it } from 'vitest';
import { STAGES, STARTERS, TUNING, WAVE } from '../../data';
import { createSim } from '../index';
import { config } from './fixtures';
import { createBattle } from './battle';
import { draft } from '../draft';
import { applyEffect, createBuild } from '../build';
import { mend } from '../combat/skills';
import { step } from './step';
import { kinds, scheduleWave, spawnEnemy } from './spawning';
import { moveFoes } from '../foes/enemies';

const battle = (stage: number) => createBattle({ ...config, stage }, draft);
const wave = (stage: number, index: number) => { const run = battle(stage); run.state.wave = index + 1; scheduleWave(run); return run.plan; };
const listed = (stage: number, index: number) => Object.values(STAGES[stage - 1]!.waves[index]!.enemies).reduce((sum, n) => sum + n, 0);
const place = (twist: string) => STAGES.find(s => s.twists.length === 1 && s.twists[0] === twist)!.id;

it('sends more machines in a horde, and an elite with every wave where elites lead', () => {
  const horde = place('horde'), led = place('elites');
  expect(wave(horde, 0).length).toBeGreaterThanOrEqual(listed(horde, 0) * 1.5);
  for (let i = 0; i < TUNING.waves - 1; i++) expect(wave(led, i).filter(s => s.elite).map(s => s.points)).toEqual([WAVE.elitePoints]);
});

it('gives every machine a shield, makes them faster, and throws more bombs', () => {
  const run = (stage: number) => { const b = battle(stage); return b.rules; };
  expect(run(place('plated')).shield).toBeGreaterThan(0);
  expect(run(place('rush')).speed).toBeGreaterThan(1);
  expect(run(place('bombs')).bombs).toBeGreaterThan(1);
  expect(run(1)).toMatchObject({ shield: 0, speed: 1, bombs: 1, horde: 1, elites: false });
});

it('keeps an untouched machine as tough as it came, and leaves bosses without the extra shield', () => {
  const b = battle(place('plated')), i = spawnEnemy(b, kinds.get('warden')!, 100, 200, 1), plain = spawnEnemy(b, kinds.get('scout')!, 100, 200, 0);
  const before = b.state.enemies.shield[i]!;
  expect(b.state.enemies.shield[plain]).toBeCloseTo(35);
  for (let n = 0; n < 400; n++) moveFoes(b);
  expect(b.state.enemies.shield[i]).toBe(before);
  const boss = spawnEnemy(b, kinds.get(STAGES[0]!.waves.at(-1)!.boss!)!, 100, 200, 0);
  expect(b.state.enemies.shield[boss]).toBe(0);
});

it('cuts every repair where repairs are cut, not only the one after a wave', () => {
  const hurt = (stage: number) => { const b = battle(stage); b.state.hp = 10; mend(b, 20); return b.state.hp; };
  expect([hurt(1), hurt(place('dry'))]).toEqual([30, 14]);
});

it('gives a card after every wave, and always one choice, which takes up to three', () => {
  const b = battle(1), end = () => { b.state.waveTick = TUNING.waveTicks - 1; step(b); };
  end();
  expect(b.state).toMatchObject({ phase: 'draft', picksOwed: 1 });
  const take = () => { const worth = b.state.draft!.worth; draft.command(b, { kind: 'skip' }); expect(b.state.phase).toBe('combat'); return [worth, b.state.picksOwed]; };
  expect(take()).toEqual([1, 0]);
  b.state.wave = 2; b.state.picksOwed = 5;
  end();
  expect(take()).toEqual([3, 2]);
  b.state.wave = 6;
  end();
  expect(take()).toEqual([2, 0]);
});

it('adds a card on top of everything bought, so +25% is a quarter more', () => {
  const build = createBuild({ ...config, effects: [{ kind: 'stat', stat: 'damage', amount: 3 }] }), before = build.stats.damage;
  applyEffect(build, { kind: 'stat', stat: 'damage', amount: 0.25 });
  expect(build.stats.damage / before).toBeCloseTo(1.25);
});

it('starts a run with the cards of the chosen colour, and stays the same run twice', () => {
  for (const start of Object.values(STARTERS)) {
    const make = () => createSim({ ...config, stage: 12, start }), a = make(), b = make();
    expect(a.state.cards).toEqual(start);
    for (let i = 0; i < 400; i++) { a.step(); b.step(); }
    expect(a.hash()).toBe(b.hash());
  }
});
