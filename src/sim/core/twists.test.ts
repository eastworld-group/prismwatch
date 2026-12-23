import { expect, it } from 'vitest';
import { STAGES, STARTERS, TUNING, WAVE } from '../../data';
import { createSim } from '../index';
import { config } from './fixtures';
import { createBattle } from './battle';
import { draft } from '../draft';

const battle = (stage: number) => createBattle({ ...config, stage }, draft);
const wave = (stage: number, index: number) => battle(stage).plan.filter(s => Math.floor(s.tick / TUNING.waveTicks) === index);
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

it('starts a run with the cards of the chosen colour, and stays the same run twice', () => {
  for (const start of Object.values(STARTERS)) {
    const make = () => createSim({ ...config, stage: 12, start }), a = make(), b = make();
    expect(a.state.cards).toEqual(start);
    for (let i = 0; i < 400; i++) { a.step(); b.step(); }
    expect(a.hash()).toBe(b.hash());
  }
});
