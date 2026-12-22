import type { CardId, CreateSim, RunResult, SimEvent, SimState } from '../../src/contracts';
import { WEAPONS } from '../../src/data';
import { Rng } from '../../src/sim/rng';
import { aim, sensible } from './policy';

export const bots = ['random', 'sensible', 'sensible-auto', 'focus'] as const;
type Bot = typeof bots[number];
interface Outcome {
  won: boolean;
  wave: number;
  hp: number;
  offered: CardId[];
  picks: CardId[];
  fusionWave?: number;
  damage: RunResult['damageByWeapon'];
}
export type Trial = { seed: number; bot: Bot } & (Outcome | { error: string });

function checkNumbers(object: object) {
  for (const value of Object.values(object)) {
    if (typeof value === 'number' && !Number.isFinite(value)) throw Error('non-finite value');
  }
}

// Check live slots only. Avoid walking allocated pool capacity on every tick.
function checkState(s: Readonly<SimState>) {
  const { enemies: e, projectiles: p, focus: f } = s;
  if (!Number.isFinite(s.tick + s.wave + s.waveTick + s.hp + s.maxHp + s.light + s.lightNeeded +
    s.level + s.picksOwed + s.rerollsLeft + s.bansLeft + s.kills + (s.draft?.level ?? 0) +
    f.x + f.y + f.light + f.capacity + e.count + p.count + e.capacity + p.capacity)) throw Error('non-finite state');
  for (const w of s.weapons) {
    if (!Number.isFinite(w.rank + w.ramp + w.cooldown) || !w.targets.every(Number.isFinite)) throw Error('non-finite weapon');
  }
  for (let i = 0; i < e.count; i++) {
    if (!Number.isFinite(e.x[i]! + e.y[i]! + e.prevX[i]! + e.prevY[i]! +
      e.hp[i]! + e.maxHp[i]! + e.shield[i]! + e.slow[i]!)) throw Error('non-finite enemy');
  }
  for (let i = 0; i < p.count; i++) {
    if (!Number.isFinite(p.x[i]! + p.y[i]! + p.prevX[i]! + p.prevY[i]! +
      p.vx[i]! + p.vy[i]! + p.damage[i]!)) throw Error('non-finite projectile');
  }
}

export function play(createSim: CreateSim, bot: Bot, seed: number, stage: number): Trial {
  let tick = 0;
  try {
    const sim = createSim({
      seed, stage, robot: 'rook', loadout: WEAPONS.map(w => w.id), effects: [], endless: false, robotLevel: 1, ascension: 0,
    });
    // Avoid correlating the random player's choices with the draft's own draws.
    const rng = new Rng(~seed);
    const events: SimEvent[] = [];
    const offered: CardId[] = [];
    let seq = 0, steps = 0, fusionWave: number | undefined;
    while (true) {
      const s = sim.state;
      tick = s.tick;
      checkState(s);
      if (tick > 60000) throw Error('passed 60,000 ticks');
      if (s.phase === 'won' || s.phase === 'lost') {
        const result = sim.result();
        if (!result) throw Error('missing result');
        checkNumbers(result);
        checkNumbers(result.damageByWeapon);
        if (result.ticks > 60000) throw Error('passed 60,000 ticks');
        return { seed, bot, won: result.won, wave: s.wave, hp: s.hp, offered,
          picks: [...s.cards], fusionWave, damage: { ...result.damageByWeapon } };
      }
      if (++steps > 61000) throw Error('stalled simulation');
      const wave = s.wave;
      if (s.draft) {
        const { offers } = s.draft;
        offered.push(...offers);
        const card = bot === 'random' ? offers[rng.int(offers.length)]! : sensible(s, offers);
        sim.send({ tick, seq: seq++, kind: 'pick', card });
      } else if (bot === 'sensible-auto' && tick === 0) {
        sim.send({ tick, seq: seq++, kind: 'auto-focus', enabled: true });
      } else if (bot === 'focus' && tick % 15 === 0) {
        const command = aim(s);
        if (command) sim.send({ tick, seq: seq++, ...command });
      }
      sim.step();
      events.length = 0;
      sim.drainEvents(events);
      for (const event of events) {
        checkNumbers(event);
        if (event.kind === 'fusion') fusionWave ??= wave;
      }
    }
  } catch (error) {
    return { seed, bot, error: `tick ${tick}: ${String(error)}` };
  }
}

export interface Batch { first: number; last: number; stage: number }

export function playBatch(createSim: CreateSim, { first, last, stage }: Batch): Trial[] {
  const trials: Trial[] = [];
  for (let seed = first; seed <= last; seed++) {
    for (const bot of bots) trials.push(play(createSim, bot, seed, stage));
  }
  return trials;
}
