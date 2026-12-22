import type { BossId, CardId, CreateSim, RunConfig, RunResult, SimEvent, SimState } from '../../src/contracts';
import { Rng } from '../../src/sim/rng';
import { botConfig, type Options } from './config';
import { aim, sensible, useSkill } from './policy';

export const bots = ['random', 'sensible', 'sensible-auto', 'focus'] as const;
type Bot = typeof bots[number];
interface Outcome {
  result: RunResult;
  encounters: BossId[];
  blocks: Partial<Record<BossId, number>>;
  won: boolean;
  wave: number;
  hp: number;
  offered: CardId[];
  picks: CardId[];
  fusionWave?: number;
  damage: RunResult['damageByWeapon'];
}
export type Trial = { seed: number; bot: Bot; stage: number } & (Outcome | { error: string });

function checkNumbers<T extends object>(object: T) {
  for (const key in object) {
    const value = object[key];
    if (typeof value === 'number' && !Number.isFinite(value)) throw Error('non-finite value');
  }
}

// Check live slots only. Avoid walking allocated pool capacity on every tick.
function checkState(s: Readonly<SimState>) {
  const { enemies: e, projectiles: p, focus: f, ground: g } = s;
  if (!Number.isFinite(s.tick + s.wave + s.waveTick + s.hp + s.maxHp + s.light + s.lightNeeded +
    s.level + s.picksOwed + s.rerollsLeft + s.bansLeft + s.kills + (s.draft?.level ?? 0) +
    f.x + f.y + f.light + f.capacity + e.count + p.count + e.capacity + p.capacity + s.cores + s.skill.active +
    s.skill.cooldown + s.skill.cooldownMax + g.count + g.capacity)) throw Error('non-finite state');
  if (s.barrier) checkNumbers(s.barrier);
  if (s.boss) {
    checkNumbers(s.boss);
    if (s.boss.attack) {
      checkNumbers(s.boss.attack);
      for (const mark of s.boss.attack.marks) checkNumbers(mark);
    }
  }
  for (let i = 0; i < g.count; i++) {
    if (!Number.isFinite(g.x[i]! + g.y[i]! + g.radius[i]! + g.remaining[i]!)) throw Error('non-finite ground');
  }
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
  return simulate(createSim, bot, botConfig(seed, stage));
}

export function simulate(createSim: CreateSim, bot: Bot, config: RunConfig): Trial {
  const { seed, stage, endless } = config;
  let tick = 0;
  try {
    checkNumbers(config);
    const sim = createSim(config);
    const encounters: BossId[] = [];
    const blocks: Partial<Record<BossId, number>> = {};
    // Avoid correlating the random player's choices with the draft's own draws.
    const rng = new Rng(~seed);
    const events: SimEvent[] = [];
    const offered: CardId[] = [];
    let seq = 0, steps = 0, holding = false, fusionWave: number | undefined;
    while (true) {
      const s = sim.state;
      tick = s.tick;
      checkState(s);
      if (!endless && tick > 60000) throw Error('passed 60,000 ticks');
      if (s.phase === 'won' || s.phase === 'lost') {
        const result = sim.result();
        if (!result) throw Error('missing result');
        checkNumbers(result);
        checkNumbers(result.damageByWeapon);
        if (!endless && result.ticks > 60000) throw Error('passed 60,000 ticks');
        return { seed, bot, stage, result, encounters, blocks, won: result.won, wave: s.wave, hp: s.hp, offered,
          picks: [...s.cards], fusionWave, damage: { ...result.damageByWeapon } };
      }
      if (++steps > (endless ? 600000 : 61000) || steps - tick > 1000) throw Error('stalled simulation');
      const wave = s.wave;
      if (s.draft) {
        holding = false;
        const { offers } = s.draft;
        offered.push(...offers);
        const card = bot === 'random' ? offers[rng.int(offers.length)]! : sensible(s, offers);
        sim.send({ tick, seq: seq++, kind: 'pick', card });
      } else if (bot !== 'random') {
        if (useSkill(s)) sim.send({ tick, seq: seq++, kind: 'skill' });
        if (bot === 'sensible-auto' && tick === 0) sim.send({ tick, seq: seq++, kind: 'auto-focus', enabled: true });
        if ((bot === 'focus' || (bot === 'sensible' && s.boss)) && tick % 15 === 0) {
          const command = aim(s);
          if (command?.kind === 'focus-end') {
            if (holding) sim.send({ tick, seq: seq++, ...command });
            holding = false;
          } else if (command?.kind === 'focus-start' || command?.kind === 'focus-aim') {
            sim.send({ tick, seq: seq++, ...command, kind: holding && s.focus.active ? 'focus-aim' : 'focus-start' });
            holding = true;
          }
        }
      }
      sim.step();
      events.length = 0;
      sim.drainEvents(events);
      for (const event of events) {
        checkNumbers(event);
        if (event.kind === 'arc') {
          checkNumbers(event.from);
          checkNumbers(event.to);
        }
        if (event.kind === 'boss-start') encounters.push(event.boss);
        if (event.kind === 'boss-attack' && event.stopped) {
          const boss = encounters.at(-1)!;
          blocks[boss] = (blocks[boss] ?? 0) + 1;
        }
        if (event.kind === 'fusion') fusionWave ??= wave;
      }
    }
  } catch (error) {
    return { seed, bot, stage, error: `tick ${tick}: ${String(error)}` };
  }
}

export interface Batch extends Options { first: number; last: number; stage: number }

export function playBatch(createSim: CreateSim, { first, last, stage, ...options }: Batch): Trial[] {
  const trials: Trial[] = [];
  for (let seed = first; seed <= last; seed++) {
    const config = botConfig(seed, stage, options);
    for (const bot of bots) trials.push(simulate(createSim, bot, config));
  }
  return trials;
}
