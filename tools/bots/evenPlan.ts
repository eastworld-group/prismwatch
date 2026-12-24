import { SETS, type GunId, type ItemTier } from '../../src/contracts';
import { EVEN } from '../../src/data';
import { createMeta } from '../../src/meta';
import { openTier } from '../../src/meta/awake';
import { buildDef, isSpecial } from '../../src/meta/guns';
import { tierOf } from '../../src/meta/items';
import { Rng } from '../../src/sim/rng';
import { warmUp } from './balance';
import { gunRow, mean, type Reading, type Shot } from './evenMeasure';

export const PLAYERS = 12, FACTORS = [0.6, 1, 1.7] as const;
export interface Sample extends Shot { player: number; seed: number }
export interface Warm { player: number; from: number; to: number }
export interface Job { gun: GunId; tier: ItemTier; shots: Sample[]; strength: number; reference: boolean }
export interface Result extends Reading { gun: GunId; tier: ItemTier; seconds: number }

export function collect({ player, from, to }: Warm): Sample[] {
  const pool: Sample[] = [], meta = createMeta({ getItem: () => null, setItem() {} });
  // One pass per player. Observe retries too, including their lesson damage.
  warmUp(meta, player, to + 1, (save, stage, seed) => {
    if (stage >= from) pool.push({ player, save, stage, seed });
  });
  return pool;
}

export function sample(pool: Sample[], tier: ItemTier, runs: number) {
  // A lucky chest can put a sleeping tier in hand. Its EVEN cell is not in use.
  const worn = pool.filter(s => tierOf(s.save.worn.gun) === tier && openTier(s.save) >= tier);
  const players = new Map<number, Set<number>>();
  for (const { stage, player } of worn) {
    if (!players.has(stage)) players.set(stage, new Set());
    players.get(stage)!.add(player);
  }
  const typical = worn.filter(s => players.get(s.stage)!.size >= PLAYERS / 4).sort((a, b) => a.stage - b.stage);
  // Spread draws across the stage distribution. Within each slice prefer the
  // least represented players, breaking ties with a fixed seed across retries.
  const n = Math.min(typical.length, runs), rng = new Rng(tier), uses = Array<number>(PLAYERS + 1).fill(0);
  const shots = Array.from({ length: n }, (_, i) => {
    const slice = typical.slice(Math.floor(i * typical.length / n), Math.floor((i + 1) * typical.length / n));
    const fewest = Math.min(...slice.map(s => uses[s.player]!));
    const choices = slice.filter(s => uses[s.player] === fewest), shot = choices[rng.int(choices.length)]!;
    uses[shot.player]!++;
    return shot;
  });
  const stages = [...new Set(typical.map(s => s.stage))], count = new Set(typical.map(s => s.player)).size;
  const rare = count < 8 || stages.length < 2 || n < runs;
  const note = `Tier ${tier}: ${worn.length} active saves, ${typical.length} typical (${count} players). ` +
    (n ? `Using ${n} from ${uses.filter(Boolean).length} players at stages ${shots.map(s => s.stage).join(', ')}.` : 'No typical stage, keeping values.') +
    (rare ? ' RARE: limited coverage.' : '');
  return { shots, note };
}

export const cost = (job: Job) => job.shots.length * (FACTORS.length + Number(job.reference));

/** Interpolate in log power on the measured side of the current point. A flat
 * or reversed response gives no evidence for a change. Never extrapolate a cut
 * below the weakest trial, or impose a curve on neighbouring tiers. */
export function propose({ was, at }: Reading, goal: number): number {
  const now = at[1]![1], [factor, far] = at[goal < now ? 0 : 2]!;
  const slope = (far - now) / Math.log(factor);
  if (slope <= 0 || Math.abs(now - goal) < 0.08 * goal) return was;
  const k = Math.max(FACTORS[0], Math.min(2, Math.exp((goal - now) / Math.max(0.08, slope))));
  if (Math.abs(k - 1) < 0.08) return was;
  // Round towards the interior at the bounds.
  return Math.min(2 * was, Math.max(Math.ceil(100 * was * FACTORS[0]) / 100, Number((was * k).toFixed(2))));
}

export function report(table: typeof EVEN, rows: Result[]) {
  const next = structuredClone(table), lines: string[] = [];
  for (const tier of new Set(rows.map(r => r.tier))) {
    const here = rows.filter(r => r.tier === tier), plain = here.filter(r => !isSpecial(r.gun));
    const goal = plain.length ? mean(plain.map(r => r.at[1]![1])) : 0, boosted = plain.flatMap(r => r.strong ?? []);
    const more = boosted.length ? Math.max(goal, mean(boosted)) : goal;
    lines.push(`## Tier ${tier}`, plain.length ? `Plain target ${goal.toFixed(3)} (${plain.length} guns)` +
      (boosted.length ? `, special target ${more.toFixed(3)}` : '') : 'No plain reference, keeping values.',
    '', '| Weapon | Score ×0.6 | Score now | Score ×1.7 | Wins now | Now -> proposed |', '|---|---:|---:|---:|---:|---:|');
    for (const row of here) {
      const { gun, was, at, winRate } = row;
      const value = plain.length ? propose(row, isSpecial(gun) ? more : goal) : was;
      (gunRow(next, gun) as unknown as number[])[tier - 1] = value;
      lines.push(`| ${buildDef(gun).name} (${gun}) | ${at.map(([, y]) => y.toFixed(3)).join(' | ')} | ${(winRate * 100).toFixed(1)}% | ${was} -> ${value === was ? 'keep' : value} |`);
    }
    lines.push('');
  }
  return { next, text: lines.join('\n') };
}

export function formatEven(table: typeof EVEN) {
  return ['export const EVEN: Readonly<Record<SetId, readonly [PerTier<number>, PerTier<number>, PerTier<number>]>> = {',
    ...SETS.map(set => `  ${set}: [${table[set].map(row => '[' + row.join(', ') + ']').join(', ')}],`), '};'].join('\n');
}
