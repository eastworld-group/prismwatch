import { expect, it } from 'vitest';
import type { BossId, StageId } from '../../contracts';
import { BOSS, STAGES, TUNING } from '../../data';
import { createSim } from '..';

const stages = STAGES.filter((s, i) => STAGES.findIndex((o) => o.waves.at(-1)!.boss === s.waves.at(-1)!.boss) === i);

it.each(stages.map((s) => [s.waves.at(-1)!.boss as BossId, s.id as StageId]))('%s cannot stall a run, even when it cannot be beaten', (boss, stage) => {
  const sim = createSim({ seed: 4, stage, ascension: 0, endless: false, robot: 'rook', robotLevel: 1, loadout: ['cryo-beam'], effects: [] });
  const state = sim.state as { -readonly [K in keyof typeof sim.state]: (typeof sim.state)[K] };
  state.wave = TUNING.waves - 1; state.waveTick = TUNING.waveTicks - 1;
  let seen = false;
  for (let i = 0; i < BOSS.overtime + BOSS.rage + 40 * BOSS.escortInterval && !sim.result(); i++) {
    if (state.phase === 'draft') sim.send({ tick: state.tick, seq: i, kind: 'skip' });
    const e = state.enemies;
    if (state.boss) { seen ||= state.boss.boss === boss; const at = e.id.indexOf(state.boss.id); if (at >= 0) e.hp[at] = e.maxHp[at]!; }
    sim.step();
  }
  expect(seen).toBe(true);
  expect(sim.result()?.won).toBe(false);
});
