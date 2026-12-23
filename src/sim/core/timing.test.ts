import { expect, it } from 'vitest';
import { TUNING } from '../../data';
import { launchFromRack } from '../combat/launch';
import { addEnemy, arena } from './fixtures';
import { step } from './step';

// eslint-disable-next-line no-restricted-globals -- Only the benchmark reads the clock.
const now = () => performance.now();

it('averages less than 0.5 ms a step with 400 enemies and 600 projectiles', () => {
  const run = arena('seeker-missiles', 4);
  const { enemies, projectiles, weapons, aim, fusions } = run.state;
  weapons.push(
    { weapon: 'siege-rocket', rank: 4, cooldown: 0, targets: [], ramp: 0, end: null },
    { weapon: 'lance-laser', rank: 4, cooldown: 0, targets: [], ramp: 0, end: null },
    { weapon: 'cryo-beam', rank: 4, cooldown: 0, targets: [], ramp: 0, end: null },
  );
  aim.auto = true;
  fusions.push('yellow', 'cyan', 'magenta');
  for (let i = 0; i < 400; i++) addEnemy(run, 40 + (i % 20) * 24, Math.floor(i / 20) * 38, 1e8);

  let launched = 0;
  const warmup = 500, samples = 2000;
  let elapsed = 0;
  for (let n = 0; n < warmup + samples; n++) {
    // Recycle the crowd and replenish actual homing shots outside the measured interval.
    for (let i = 0; i < enemies.count; i++) if (enemies.y[i]! >= TUNING.baseLine - 2) enemies.y[i] = 0;
    while (projectiles.count > 600) run.removeShot(projectiles.count - 1);
    while (projectiles.count < 600) {
      launchFromRack(run, 0, launched % 400, 7.5, launched);
      launched++;
    }
    run.events.length = 0;
    const start = now();
    step(run);
    if (n >= warmup) elapsed += now() - start;
  }
  expect(run.state.tick).toBe(warmup + samples);
  expect(enemies.count).toBe(400);
  expect(launched).toBeGreaterThan(600);
  const average = elapsed / samples;
  console.log(`400 enemies, 600 projectiles, ${samples} steps after ${warmup} warm-up steps, ${average.toFixed(4)} ms/step`);
  expect(average).toBeLessThan(0.5);
});
