// Measures how strong every weapon and backpack is, so that src/data/items.ts can make them equal.
//   npx tsx tools/bots/even.ts saves out.json 1-3 160         (careers of players 1 to 3: which gear is worn at which stage)
//   npx tsx tools/bots/even.ts gun saves.json,more.json 3 rook-0 [runs]     (one weapon at tier 3, at four strengths)
//   npx tsx tools/bots/even.ts pack saves.json 5 rook [runs]
//   npx tsx tools/bots/even.ts sum results.jsonl                            (the strength each one needs)
// Every line of measuring stands alone, so many can run side by side.
import { readFileSync, writeFileSync } from 'node:fs';
import { type GunId, type ItemKey, type ItemTier, type RunConfig, type Save, type SetId, type StageId } from '../../src/contracts';
import { EVEN, gunId, gunParts, itemKey, PACK_POWER } from '../../src/data';
import { runConfig } from '../../src/meta';
import { tierOf } from '../../src/meta/items';
import { createSim } from '../../src/sim';
import { career } from './career';
import { simulate } from './play';

const [, , mode, file, a, name, many = '16'] = process.argv;
interface Shot { save: Save; stage: number; tier: number }
/** A special weapon should be worth this much more damage than a plain one. */
const SPECIAL = 1.35;

if (mode === 'saves') {
  const shots: Shot[] = [], [from, to] = a!.split('-').map(Number) as [number, number];
  for (let player = from; player <= to; player++)
    career(createSim, player, Number(name), 'human', 2, undefined, undefined, (save, stage) => shots.push({ save, stage, tier: tierOf(save.worn.gun) }));
  writeFileSync(file!, JSON.stringify(shots));
  for (let t = 1; t <= 7; t++) { const s = shots.filter(x => x.tier === t).map(x => x.stage).sort((x, y) => x - y); console.log(`tier ${t}: ${s.length} runs, stage ${s[0]} / ${s[s.length >> 1]} / ${s.at(-1)}`); }
} else if (mode === 'sum') {
  interface Row { what: string; tier: number; was: number; at: [k: number, far: number][]; strong: number | null }
  const rows = readFileSync(file!, 'utf8').trim().split('\n').map(line => JSON.parse(line) as Row), mean = (list: number[]) => list.reduce((x, y) => x + y, 0) / list.length;
  for (const tier of new Set(rows.map(r => r.tier))) for (const packs of [false, true]) {
    const here = rows.filter(r => r.tier === tier && !r.what.includes('-') === packs), plain = here.filter(r => !r.what.endsWith('-2'));
    if (!here.length) continue;
    const goal = mean(plain.map(r => r.at.find(([k]) => k === 1)![1])), more = mean(plain.map(r => r.strong ?? 0));
    console.log(`tier ${tier} ${packs ? 'packs' : 'weapons'}: they get ${goal.toFixed(2)} far, special ones should get ${more.toFixed(2)}`);
    for (const r of here) {
      // A straight line through what was measured, over the logarithm of the strength.
      const x = r.at.map(([k]) => Math.log(k)), y = r.at.map(([, far]) => far), mx = mean(x), my = mean(y);
      const slope = Math.max(0.08, x.reduce((sum, v, i) => sum + (v - mx) * (y[i]! - my), 0) / x.reduce((sum, v) => sum + (v - mx) ** 2, 0));
      const k = Math.exp(Math.max(-1, Math.min(1, mx + ((r.what.endsWith('-2') ? more : goal) - my) / slope)));
      console.log(`  ${r.what.padEnd(7)} ${r.at.map(([, far]) => far.toFixed(2)).join(' ')}   ${r.was} -> ${(r.was * k).toFixed(2)}`);
    }
  }
} else {
  const tier = Number(a) as ItemTier, runs = Number(many), all = file!.split(',').flatMap(f => JSON.parse(readFileSync(f, 'utf8')) as Shot[]).filter(s => s.tier === tier);
  const shots = Array.from({ length: runs }, (_, i) => all[Math.floor(i * all.length / runs)]!);
  /** How far he gets, from 0 to 1. Half of it is the boss. */
  const far = (change: (s: Save) => Save, boost = 1) => shots.reduce((sum, { save, stage }, i) => {
    const config = runConfig(change(save), { seed: 700 + i, stage: stage as StageId, endless: false });
    const effects: RunConfig['effects'] = boost === 1 ? config.effects : [...config.effects, ...config.loadout.map(weapon => ({ kind: 'weapon', weapon, mul: { power: boost } }) as const)];
    const { won, wavesCleared, bossLeft } = simulate(createSim, 'human', { ...config, effects }, 2);
    return sum + (won ? 1 : wavesCleared / 28 + 0.5 * (1 - (bossLeft ?? 1)));
  }, 0) / runs;
  let row: number[], index: number, wear: (s: Save) => Save, plain = false;
  if (mode === 'gun') {
    const [set, build] = gunParts(name as GunId), key: ItemKey = itemKey(gunId(set, build), tier);
    [row, index, plain] = [(EVEN as unknown as Record<string, number[][]>)[set]![build]!, tier - 1, build !== 2];
    wear = s => ({ ...s, bag: { ...s.bag, [key]: 1 }, worn: { ...s.worn, gun: key }, form: Math.max(s.form, tier) as Save['form'] });
  } else {
    row = PACK_POWER as unknown as number[];
    index = name as unknown as number;
    wear = s => { const key = itemKey(`${name as SetId}-pack`, (tierOf(s.worn.pack) || tier) as ItemTier); return { ...s, bag: { ...s.bag, [key]: 1 }, worn: { ...s.worn, pack: key } }; };
  }
  const was = row[index]!, at = [0.55, 1, 1.8].map(k => { row[index] = was * k; return [k, far(wear)]; });
  row[index] = was;
  console.log(JSON.stringify({ what: name, tier, was, at, strong: plain ? far(wear, SPECIAL) : null }));
}
