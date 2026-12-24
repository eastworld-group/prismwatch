// Measures how strong every weapon and backpack is, so that src/data/items.ts can make them equal.
//   npx tsx tools/bots/even.ts saves out.json 1-3 160         (careers of players 1 to 3: which gear is worn at which stage)
//   npx tsx tools/bots/even.ts guns out.json 3 [runs] [1/2]   (tier 3: the strength each weapon needs, first of two parts)
//   npx tsx tools/bots/even.ts packs out.json 3 [runs]
import { readFileSync, writeFileSync } from 'node:fs';
import { SETS, type GunId, type ItemKey, type ItemTier, type RunConfig, type Save, type StageId } from '../../src/contracts';
import { EVEN, gunId, gunParts, itemKey, PACK_POWER, SPECIAL_FROM } from '../../src/data';
import { runConfig } from '../../src/meta';
import { tierOf } from '../../src/meta/items';
import { createSim } from '../../src/sim';
import { career } from './career';
import { simulate } from './play';

const [, , mode, file, a, b, piece = '1/1'] = process.argv;
/** Several can run side by side, each with its own part of the list. */
const [part, parts] = piece.split('/').map(Number) as [number, number], mine = <T>(list: readonly T[]) => list.filter((_, i) => i % parts === part - 1);
interface Shot { save: Save; stage: number; tier: number }
/** A special weapon should be worth this much more damage than a plain one. */
const SPECIAL = 1.35;

if (mode === 'saves') {
  const shots: Shot[] = [], [from, to] = a!.split('-').map(Number) as [number, number];
  for (let player = from; player <= to; player++)
    career(createSim, player, Number(b), 'human', 2, undefined, undefined, (save, stage) => shots.push({ save, stage, tier: tierOf(save.worn.gun) }));
  writeFileSync(file!, JSON.stringify(shots));
  for (let t = 1; t <= 7; t++) { const s = shots.filter(x => x.tier === t).map(x => x.stage).sort((x, y) => x - y); console.log(`tier ${t}: ${s.length} runs, stage ${s[0]} / ${s[s.length >> 1]} / ${s.at(-1)}`); }
} else {
  const tier = Number(a) as ItemTier, runs = Number(b ?? 24);
  const all = file!.split(',').flatMap(f => JSON.parse(readFileSync(f, 'utf8')) as Shot[]).filter(s => s.tier === tier);
  const shots = Array.from({ length: runs }, (_, i) => all[Math.floor(i * all.length / runs)]!);
  /** How far he gets, from 0 to 1. Half of it is the boss. */
  const far = (change: (s: Save) => Save, boost = 1) => shots.reduce((sum, { save, stage }, i) => {
    const config = runConfig(change(save), { seed: 700 + i, stage: stage as StageId, endless: false });
    const effects: RunConfig['effects'] = boost === 1 ? config.effects : [...config.effects, ...config.loadout.map(weapon => ({ kind: 'weapon', weapon, mul: { power: boost } }) as const)];
    const { won, wavesCleared, bossLeft } = simulate(createSim, 'human', { ...config, effects }, 2);
    return sum + (won ? 1 : wavesCleared / 28 + 0.5 * (1 - (bossLeft ?? 1)));
  }, 0) / shots.length;
  /** The strength at which he gets as far as the goal. */
  const fit = (goal: number, start: number, at: (k: number) => number) => {
    let low = start / 5, high = start * 5;
    for (let i = 0; i < 6; i++) { const mid = Math.sqrt(low * high); if (at(mid) < goal) low = mid; else high = mid; }
    return Math.round(Math.sqrt(low * high) * 100) / 100;
  };
  const hold = (gun: GunId) => (s: Save): Save => { const key: ItemKey = itemKey(gun, tier); return { ...s, bag: { ...s.bag, [key]: 1 }, worn: { ...s.worn, gun: key }, form: Math.max(s.form, tier) as Save['form'] }; };
  if (mode === 'guns') {
    const table = EVEN as unknown as Record<string, number[][]>, plain = SETS.flatMap(set => [gunId(set, 0), gunId(set, 1)]);
    const before = plain.map(gun => far(hold(gun))), goal = before.reduce((x, y) => x + y) / before.length;
    const more = plain.reduce((sum, gun) => sum + far(hold(gun), SPECIAL), 0) / plain.length;
    console.log(JSON.stringify({ tier, goal, more, before: Object.fromEntries(plain.map((g, i) => [g, Number(before[i]!.toFixed(2))])) }));
    for (const gun of mine([...plain, ...(tier >= SPECIAL_FROM ? SETS.map(set => gunId(set, 2)) : [])])) {
      const [set, build] = gunParts(gun), row = table[set]![build]!, was = row[tier - 1]!;
      const k = fit(build === 2 ? more : goal, was, n => { row[tier - 1] = n; return far(hold(gun)); });
      row[tier - 1] = was;
      console.log(JSON.stringify({ gun, tier, was, k }));
    }
  } else {
    const table = PACK_POWER as unknown as Record<string, number>;
    const wear = (set: (typeof SETS)[number]) => (s: Save): Save => { const key = itemKey(`${set}-pack`, (tierOf(s.worn.pack) || tier) as ItemTier); return { ...s, bag: { ...s.bag, [key]: 1 }, worn: { ...s.worn, pack: key } }; };
    const before = SETS.map(set => far(wear(set))), goal = before.reduce((x, y) => x + y) / before.length;
    console.log(JSON.stringify({ tier, goal, none: far(s => ({ ...s, worn: { ...s.worn, pack: null } })), before: Object.fromEntries(SETS.map((g, i) => [g, Number(before[i]!.toFixed(2))])) }));
    for (const set of mine(SETS)) {
      const was = table[set]!, k = fit(goal, was, n => { table[set] = n; return far(wear(set)); });
      table[set] = was;
      console.log(JSON.stringify({ pack: set, tier, was, k }));
    }
  }
}
