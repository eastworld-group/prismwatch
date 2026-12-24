import type { CardId, CreateSim, GunId, Meta, RunConfig, RunResult, Save, StageId } from '../../src/contracts';
import { CARDS, familyCounts, STAGES, TUNING } from '../../src/data';
import { createMeta } from '../../src/meta';
import { buildDef, heldGun } from '../../src/meta/guns';
import { planOf, spend } from './career';
import { simulate, type Bot } from './play';

/** Tries a simulated player should need on a stage. The first stage is won in run 2 or 3. */
export const wished = (stage: StageId): readonly [low: number, high: number] => stage === 1 ? [2, 3] : stage <= 10 ? [2, 4] : stage <= 30 ? [3, 5] : [3, 4];
const middle = (stage: StageId) => { const [low, high] = wished(stage); return (low + high) / 2; };
/** Nobody should need more than this many, and the whole campaign should take so many runs. */
export const WALL = 12, CAMPAIGN = [180, 230] as const;

export interface Attempt { readonly stage: StageId; readonly won: boolean; readonly wave: number; readonly gun: GunId | null; readonly boss: boolean }
export interface Part {
  readonly player: number; readonly attempts: Attempt[];
  /** Runs before the first stage of this part, made up so that he has the gear of a typical player. */
  readonly before: number;
  /** Stages he never won and was let past, so that the later ones could be measured. */
  readonly stuck: StageId[];
}
export interface Measure { readonly players: number; readonly from: StageId; readonly to: StageId; readonly bot: Bot; readonly most: number; readonly seed: number; readonly health: readonly number[] }

/** Cards of one colour, as somebody with a plan picks them. */
const colour = CARDS.filter(c => c.family === 'blast' && familyCounts([c.id]).blast).map(c => c.id);
const cardsOf = (count: number): CardId[] => Array.from({ length: count }, (_, i) => colour[i % colour.length]!);

/**
 * What a hands-free run brings home, without playing it. The numbers are means over 600 simulated runs on stages 1 to 30.
 * Only the pay, the pieces and the missions read them.
 */
export function madeUp(config: RunConfig, won: boolean, wavesCleared: number): RunResult {
  const { stage } = config, share = wavesCleared / TUNING.waves, maxHp = 100;
  return {
    config, won, wavesCleared, ticks: wavesCleared * TUNING.waveTicks, level: Math.round(25 * share), kills: Math.round(22 * wavesCleared * Math.min(1, 0.5 + share / 2)),
    fusions: won && stage > 5 ? ['yellow'] : [], cards: cardsOf(2 * wavesCleared), elites: won ? 5 : Math.round(3.5 * share),
    bosses: won ? [STAGES[stage - 1]!.waves.at(-1)!.boss!] : [], bossLeft: won ? 0 : null,
    coins: Math.round((85 + 4.5 * stage) * share * (won ? 1 : 0.8)), blocked: stage === 1 ? 2 : Math.round(30 * share), perfects: Math.round(25 * share),
    hp: !won ? 0 : stage <= 5 ? maxHp : maxHp / 2, maxHp, bombs: { popped: 0, landed: 0 }, powerDamage: 0,
    damageByWeapon: Object.fromEntries(config.loadout.map(id => [id, 1e6 * share])), damageByTurret: {},
  };
}

/** Plays up to a stage at the wished pace, but with made up runs. The shop, the chests and the merging are the real ones, so it follows every change of the items. Returns the number of runs. */
export function warmUp(meta: Meta, player: number, until: StageId, watch?: (save: Save, stage: StageId, seed: number) => void): number {
  const plan = planOf(player), losses = [7, 11, 14, 12];
  let runs = 0;
  for (let stage = 1; stage < until; stage++) {
    // A wish of two and a half tries is two for one player and three for the next.
    const tries = Math.floor(middle(stage) + (player % 2 ? 0.5 : 0));
    for (let n = 1; n <= tries; n++) {
      const won = n === tries, config = meta.runConfig({ seed: player * 1000 + ++runs, stage, endless: false });
      watch?.(meta.save, stage, config.seed);
      meta.finish(madeUp(config, won, won ? TUNING.waves : Math.min(stage === 1 ? 5 : 14, losses[n - 1]!)));
      spend(meta, plan);
    }
  }
  return runs;
}

/** One career from the first to the last stage of a part. Every run in it is played. */
export function playPart(createSim: CreateSim, player: number, { from, to, bot, most, seed }: Omit<Measure, 'players' | 'health'>): Part {
  const box = new Map<string, string>(), meta = createMeta({ getItem: k => box.get(k) ?? null, setItem: (k, v) => { box.set(k, v); } });
  const plan = planOf(player), before = warmUp(meta, player, from), attempts: Attempt[] = [], stuck: StageId[] = [];
  for (let stage = from; stage <= to; stage++) {
    for (let n = 1; ; n++) {
      const config = meta.runConfig({ seed: seed + player * 100_000 + stage * 100 + n, stage, endless: false }), gun = heldGun(meta.save);
      const past = n > most, result = past ? madeUp(config, true, TUNING.waves) : simulate(createSim, bot, config);
      meta.finish(result);
      spend(meta, plan);
      if (past) { stuck.push(stage); break; }
      attempts.push({ stage, won: result.won, wave: result.wavesCleared + Number(!result.won), gun, boss: result.bossLeft != null });
      if (result.won) break;
    }
  }
  return { player, attempts, before, stuck };
}

const mean = (list: readonly number[]) => list.reduce((sum, n) => sum + n, 0) / list.length;
const mid = (list: readonly number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!;

export function triesOn(parts: readonly Part[], stage: StageId): number[] {
  return parts.map(p => p.attempts.filter(a => a.stage === stage).length).filter(n => n > 0);
}

/** Two digits are enough, and easy to read in the table. */
const round = (n: number) => Number(n.toPrecision(2));
/**
 * New health for the machines of the measured stages. A small step for each try too many or too few, never more than a quarter at once:
 * whoever needs more tries on one stage is stronger on all that follow, so a full correction would swing to the other side.
 */
export function propose(health: readonly number[], parts: readonly Part[], damp = 0.1): number[] {
  return health.map((old, i) => {
    const stage = i + 1, tries = triesOn(parts, stage);
    if (!tries.length) return old;
    const [low, high] = wished(stage), many = mean(tries), wall = Math.max(...tries) > WALL || parts.some(p => p.stuck.includes(stage));
    // Within the wish nothing moves, unless one player stands before a wall. Who never won did not need few tries, however early he had to stop.
    const off = many > high || wall ? Math.max(many - middle(stage), wall ? 1.5 : 0) : many < low ? many - middle(stage) : 0;
    return off ? round(old * Math.max(0.75, Math.min(1.25, 1 - damp * off))) : old;
  });
}

export function balanceReport(parts: readonly Part[], { from, to, health }: Measure, next: readonly number[]): string {
  const lines = ['| Stage | Name | Tries: lowest / middle / highest | Mean | Wish | Lost runs that saw the last boss | Middle wave of a lost run | Health now | Proposed |', '|---:|---|---|---:|---|---:|---:|---:|---:|'];
  for (let stage = from; stage <= to; stage++) {
    const tries = triesOn(parts, stage).sort((a, b) => a - b), lost = parts.flatMap(p => p.attempts.filter(a => a.stage === stage && !a.won));
    if (!tries.length) continue;
    const now = health[stage - 1]!, then = next[stage - 1]!, blocked = parts.filter(p => p.stuck.includes(stage)).length;
    lines.push(`| ${stage} | ${STAGES[stage - 1]!.name} | ${tries[0]} / ${mid(tries)} / ${tries.at(-1)}${tries.at(-1)! > WALL ? ' WALL' : ''}${blocked ? `, ${blocked} never won` : ''} | ${mean(tries).toFixed(1)} | ${wished(stage).join(' to ')} | ${lost.length ? `${lost.filter(a => a.boss).length} of ${lost.length}` : '-'} | ${lost.length ? mid(lost.map(a => a.wave)) : '-'} | ${now} | ${then === now ? 'keep' : `${then} (${then > now ? '+' : ''}${Math.round(100 * (then / now - 1))}%)`} |`);
  }
  const runs = parts.map(p => p.attempts.length).sort((a, b) => a - b);
  lines.push('', `Runs for stages ${from} to ${to}: ${runs[0]} / ${mid(runs)} / ${runs.at(-1)}.${from === 1 && to === STAGES.length ? ` Wish for the campaign: ${CAMPAIGN.join(' to ')}.` : from > 1 ? ` Before that ${mid(parts.map(p => p.before))} made up runs each.` : ''}`, '');
  lines.push('| Weapon in the hand | Runs | Won | Players |', '|---|---:|---:|---:|');
  const used = new Map<string, { runs: number; won: number; players: Set<number> }>();
  for (const { player, attempts } of parts) for (const { gun, won } of attempts) {
    const name = gun ? buildDef(gun).name : 'none', row = used.get(name) ?? { runs: 0, won: 0, players: new Set<number>() };
    used.set(name, row);
    row.runs++;
    row.won += Number(won);
    row.players.add(player);
  }
  for (const [name, { runs: count, won, players }] of [...used].sort((a, b) => b[1].runs - a[1].runs)) lines.push(`| ${name} | ${count} | ${(100 * won / count).toFixed(0)}% | ${players.size} |`);
  return lines.join('\n') + '\n';
}
