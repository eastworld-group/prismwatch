import { expect, it } from 'vitest';
import { ENEMIES, STAGES, TUNING } from '../../data';
import { createBattle } from './battle';
import { addEnemy, arena, config, stub } from './fixtures';
import { hash } from './hash';
import { spawnDue } from './spawning';
import { step } from './step';
import { ignite } from '../combat/ground';

it('spends each wave budget, packs swarmers, and applies elite wave HP to all kinds', () => {
  const { plan } = createBattle(config, stub);
  let growth = 1;
  for (const [index, wave] of STAGES[0]!.waves.entries()) {
    const spawns = plan.filter(s => Math.floor(s.tick / TUNING.waveTicks) === index);
    for (const [kind, def] of ENEMIES.entries()) {
      expect(spawns.filter(s => s.kind === kind && !s.elite)).toHaveLength(wave.enemies[def.id] ?? 0);
    }
    expect(spawns.filter(s => s.elite).map(s => s.points)).toEqual(wave.elite ? [wave.elite.points] : []);
    for (const s of spawns) {
      expect(s.tick % TUNING.waveTicks).toBeLessThan(TUNING.spawnTicks);
      expect(s.x).toBeGreaterThanOrEqual(40);
      expect(s.x).toBeLessThanOrEqual(500);
      expect(s.hp).toBeCloseTo(s.points * TUNING.hpPerPoint * growth * (wave.elite ? TUNING.eliteWaveHp : 1));
      if (ENEMIES[s.kind]!.id === 'swarmer') expect(spawns.some(p => p !== s && p.tick === s.tick)).toBe(true);
    }
    growth *= TUNING.hpGrowthPerWave;
  }
});

it('holds spawns at the cap, including across waves, then admits the oldest first', () => {
  const run = createBattle(config, stub);
  for (let i = 0; i < TUNING.maxEnemies; i++) addEnemy(run, 200, -20);
  run.state.tick = run.state.waveTick = TUNING.waveTicks - 1;
  step(run);
  expect(run.state.wave).toBe(2);
  expect(run.cursor).toBe(0);
  run.removeEnemy(0);
  spawnDue(run);
  expect(run.cursor).toBe(1);
  expect(run.state.enemies.count).toBe(TUNING.maxEnemies);
  expect(run.state.enemies.x.at(-1)).toBe(run.plan[0]!.x);
});

it('waits for stragglers after the final wave', () => {
  const run = arena();
  run.state.wave = TUNING.waves;
  run.state.waveTick = TUNING.waveTicks - 1;
  addEnemy(run, 140, TUNING.baseLine - 1.5);
  step(run);
  expect(run.state.phase).toBe('combat');
  step(run);
  expect(run.state.phase).toBe('won');
  expect(run.state.waveTick).toBe(TUNING.waveTicks);
});

it('hashes pending commands, builds, live slots, ground, schedules and both generators, ignoring stale slots', () => {
  const run = createBattle(config, stub);
  const start = hash(run);
  run.state.enemies.hp[123] = 1;
  expect(hash(run)).toBe(start);
  const hashes = new Set([start]);
  run.commands.push({ tick: 5, seq: 1, kind: 'focus-end' });
  hashes.add(hash(run));
  run.build.stats.damage++;
  hashes.add(hash(run));
  run.combatRng.int(10);
  hashes.add(hash(run));
  run.draftRng.int(10);
  hashes.add(hash(run));
  run.plan[0]!.x++;
  hashes.add(hash(run));
  spawnDue(run);
  hashes.add(hash(run));
  run.state.enemies.hp[0]!++;
  hashes.add(hash(run));
  ignite(run, 0, 10, 20, 80, 10, 60);
  hashes.add(hash(run));
  run.draft = { ...stub, hash: (_, h) => h + 1 };
  hashes.add(hash(run));
  expect(hashes.size).toBe(10);
});
