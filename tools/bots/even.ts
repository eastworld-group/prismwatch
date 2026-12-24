// Measures how strong every weapon and backpack is, so that src/data/items.ts can make them equal.
//   npx tsx tools/bots/even.ts saves out.json 1-3 160         (careers of players 1 to 3: which gear is worn at which stage)
//   npx tsx tools/bots/even.ts gun saves.json,more.json 3 rook-0 [runs]     (one weapon at tier 3, at four strengths)
//   npx tsx tools/bots/even.ts pack saves.json 5 rook [runs]
//   npx tsx tools/bots/even.ts sum results.jsonl                            (the strength each one needs)
// Every line of measuring stands alone, so many can run side by side.
import { readFileSync, writeFileSync } from 'node:fs';
import { ITEM_TIERS, type GunId, type ItemTier, type SetId } from '../../src/contracts';
import { tierOf } from '../../src/meta/items';
import { createSim } from '../../src/sim';
import { career } from './career';
import { mean, measure, type Reading, type Shot } from './evenMeasure';

const [, , mode, file, a, name, many = '16'] = process.argv;
type Snapshot = Shot & { tier: number };

if (mode === 'saves') {
  const shots: Snapshot[] = [], [from, to] = a!.split('-').map(Number) as [number, number];
  for (let player = from; player <= to; player++)
    career(createSim, player, Number(name), 'human', 2, undefined, undefined, (save, stage) => shots.push({ save, stage, tier: tierOf(save.worn.gun) }));
  writeFileSync(file!, JSON.stringify(shots));
  for (const t of ITEM_TIERS) { const s = shots.filter(x => x.tier === t).map(x => x.stage).sort((x, y) => x - y); console.log(`tier ${t}: ${s.length} runs, stage ${s[0]} / ${s[s.length >> 1]} / ${s.at(-1)}`); }
} else if (mode === 'sum') {
  interface Row extends Omit<Reading, 'winRate'> { what: string; tier: number }
  const rows = readFileSync(file!, 'utf8').trim().split('\n').map(line => JSON.parse(line) as Row);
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
  const tier = Number(a) as ItemTier, runs = Number(many), all = file!.split(',').flatMap(f => JSON.parse(readFileSync(f, 'utf8')) as Snapshot[]).filter(s => s.tier === tier);
  const shots = Array.from({ length: runs }, (_, i) => all[Math.floor(i * all.length / runs)]!);
  const reading = measure({ what: name as GunId | SetId, tier, shots, factors: [0.55, 1, 1.8], bot: 'human', reference: true, neutral: false });
  console.log(JSON.stringify({ what: name, tier, ...reading }));
}
