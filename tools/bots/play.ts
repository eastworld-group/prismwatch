import type { CommandBody, CreateSim, RunConfig, RunResult, SimEvent, SimState, Speed } from '../../src/contracts';
import { POWER } from '../../src/data';
import { Rng } from '../../src/sim/rng';
import { aim, dropAt, pointTo, powerTarget, sensible, useSkill } from './policy';

/** `human` decides twice a second and is up to 3 degrees off. It holds its Power Shots for the gold and lets go up to 9 ticks early or late. `aimer` turns the gun but never fires one. `lazy` leaves Auto-aim on. `idle` never touches the gun. */
export type Bot = 'human' | 'aimer' | 'lazy' | 'idle';

function checkState(s: Readonly<SimState>) {
  const { enemies: e, projectiles: p, aim: a } = s;
  let sum = s.tick + s.hp + s.maxHp + s.light + s.level + s.coins + a.x + a.y + (s.skill?.cooldown ?? 0);
  for (let i = 0; i < e.count; i++) sum += e.x[i]! + e.y[i]! + e.hp[i]! + e.vx[i]! + e.shield[i]!;
  for (let i = 0; i < p.count; i++) sum += p.x[i]! + p.y[i]! + p.vx[i]! + p.vy[i]! + p.damage[i]!;
  if (!Number.isFinite(sum)) throw Error(`non-finite state at tick ${s.tick}`);
}

export function simulate(createSim: CreateSim, bot: Bot, config: RunConfig, speed: Speed = 1): RunResult {
  const sim = createSim(config), rng = new Rng(~config.seed), events: SimEvent[] = [];
  const s = sim.state, limit = config.endless ? 400_000 : 60_000;
  // In quarters of a real 60 Hz frame, so a boss warning can slow to x1 mid-reaction.
  let seq = 0, elapsed = 0, nextLook = 0;
  let letGo = 0;
  let pending: { at: number; turn?: CommandBody; skill: boolean } | undefined;
  sim.send({ tick: 0, seq: seq++, kind: 'speed', speed });
  if (bot === 'lazy') sim.send({ tick: 0, seq: seq++, kind: 'auto-aim', enabled: true });
  for (let steps = 0; steps < limit; steps++) {
    const result = sim.result();
    if (result) return result;
    const { tick } = s;
    if (s.draft) {
      if (process.env.FOCUS && s.focus === null) sim.send({ tick, seq: seq++, kind: 'focus', weapon: s.config.loadout[0]! });
      sim.send({ tick, seq: seq++, kind: 'pick', card: sensible(s, s.draft.offers) });
    }
    else {
      if (tick % 60 === 0) checkState(s);
      if (bot === 'human' || bot === 'aimer') {
        if (elapsed >= nextLook) {
          const shot = bot === 'human' && s.power.charge > 0.9 ? powerTarget(s) : null;
          pending = { at: elapsed + 12 * 4, turn: shot ? pointTo(shot.x, shot.y, rng, 0.055) : aim(s, rng, 0.055), skill: useSkill(s) };
          if (shot && !s.power.drawing) {
            sim.send({ tick, seq: seq++, kind: 'draw' });
            letGo = POWER.beat - POWER.gold / 2 + Math.round((rng.float() * 2 - 1) * 9);
          }
          nextLook += 30 * 4;
        }
        if (pending && elapsed >= pending.at) {
          if (pending.skill) sim.send({ tick, seq: seq++, kind: 'skill', ...dropAt(s) });
          if (pending.turn) sim.send({ tick, seq: seq++, ...pending.turn });
          pending = undefined;
        }
        if (s.power.held >= letGo && s.power.drawing) sim.send({ tick, seq: seq++, kind: 'fire' });
        elapsed += s.boss?.attack || s.power.held ? 4 : 4 / speed;
      } else if (tick % 10 === 0 && useSkill(s)) sim.send({ tick, seq: seq++, kind: 'skill' });
    }
    sim.step();
    events.length = 0;
    sim.drainEvents(events);
  }
  throw Error(`seed ${config.seed}, stage ${config.stage}: no end after ${limit} steps`);
}
