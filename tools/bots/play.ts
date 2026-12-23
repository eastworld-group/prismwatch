import type { CreateSim, RunConfig, RunResult, SimEvent, SimState } from '../../src/contracts';
import { Rng } from '../../src/sim/rng';
import { aim, sensible, useSkill } from './policy';

/** `human` looks every third of a second and is up to 2 degrees off. `lazy` leaves Auto-aim on. `idle` never touches the gun. */
export type Bot = 'human' | 'lazy' | 'idle';

function checkState(s: Readonly<SimState>) {
  const { enemies: e, projectiles: p, aim: a } = s;
  let sum = s.tick + s.hp + s.maxHp + s.light + s.level + s.coins + a.x + a.y + (s.skill?.cooldown ?? 0);
  for (let i = 0; i < e.count; i++) sum += e.x[i]! + e.y[i]! + e.hp[i]! + e.vx[i]! + e.shield[i]!;
  for (let i = 0; i < p.count; i++) sum += p.x[i]! + p.y[i]! + p.vx[i]! + p.vy[i]! + p.damage[i]!;
  if (!Number.isFinite(sum)) throw Error(`non-finite state at tick ${s.tick}`);
}

export function simulate(createSim: CreateSim, bot: Bot, config: RunConfig): RunResult {
  const sim = createSim(config), rng = new Rng(~config.seed), events: SimEvent[] = [];
  const s = sim.state, limit = config.endless ? 400_000 : 60_000;
  let seq = 0;
  if (bot === 'lazy') sim.send({ tick: 0, seq: seq++, kind: 'auto-aim', enabled: true });
  for (let steps = 0; steps < limit; steps++) {
    const result = sim.result();
    if (result) return result;
    const { tick } = s;
    if (s.draft) sim.send({ tick, seq: seq++, kind: 'pick', card: sensible(s, s.draft.offers) });
    else {
      if (tick % 60 === 0) checkState(s);
      if (tick % 10 === 0 && useSkill(s)) sim.send({ tick, seq: seq++, kind: 'skill' });
      if (bot === 'human' && tick % 20 === 0) { const turn = aim(s, rng, 0.035); if (turn) sim.send({ tick, seq: seq++, ...turn }); }
    }
    sim.step();
    events.length = 0;
    sim.drainEvents(events);
  }
  throw Error(`seed ${config.seed}, stage ${config.stage}: no end after ${limit} steps`);
}
