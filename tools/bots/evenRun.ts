// npx tsx tools/bots/evenRun.ts --tiers 5-9 --guns all --runs 12 --workers 5 --rounds 1 --stages 12-50
// --guns rook-0,juno-2 selects a subset. Include plain guns for a reference.
// --runs counts matched saves per strength. With specials, each plain gun also
// supplies a full-loadout reference at ×1.35. No files or health tables change.
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { ITEM_TIERS } from '../../src/contracts';
import { EVEN, SPECIAL_FROM, STAGES } from '../../src/data';
import { isSpecial, RACK } from '../../src/meta/guns';
import { gunRow, SPECIAL } from './evenMeasure';
import { cost, formatEven, PLAYERS, report, sample, type Job, type Result, type Sample, type Warm } from './evenPlan';

const { values } = parseArgs({ options: {
  tiers: { type: 'string', default: '5-9' }, stages: { type: 'string', default: `12-${STAGES.length}` },
  guns: { type: 'string', default: 'all' }, runs: { type: 'string', default: '8' },
  workers: { type: 'string', default: process.env.BOT_WORKERS ?? '5' }, rounds: { type: 'string', default: '1' },
} });
function range(value: string, max: number) {
  const [low, high = low] = value.split('-').map(Number);
  if (!/^\d+(-\d+)?$/.test(value) || !low || !high || low > high || high > max) throw Error(`Expected a number or range within 1-${max}, got "${value}"`);
  return [low, high] as const;
}
const [first, last] = range(values.tiers, ITEM_TIERS.length), [from, to] = range(values.stages, STAGES.length);
const runs = Number(values.runs), workers = Number(values.workers), rounds = Number(values.rounds);
if (![runs, workers, rounds].every(n => Number.isSafeInteger(n) && n > 0) || workers > 5) throw Error('Expected --runs n --rounds n --workers 1 to 5');
const names = new Set(values.guns.split(',')), guns = values.guns === 'all' ? RACK : RACK.filter(gun => names.has(gun));
if (values.guns !== 'all' && guns.length !== names.size) throw Error(`Expected --guns all or a comma-separated subset of ${RACK.join(',')}`);

// Reuse loaded workers. Give the next gun/tier to whoever is free, keeping
// output in rack order regardless of how long the individual battles last.
async function run<T extends Job | Warm>(jobs: T[]) {
  type Reply = T extends Warm ? Sample[] : Result;
  const results: Reply[] = [];
  let cursor = 0;
  const pool = Array.from({ length: Math.min(workers, jobs.length) }, () =>
    new Worker(new URL('./evenWorker.ts', import.meta.url), { execArgv: ['--import', 'tsx'] }));
  try {
    await Promise.all(pool.map(worker => new Promise<void>((resolve, reject) => {
      let index = cursor++;
      worker.once('error', reject);
      worker.once('exit', code => reject(Error(`Worker stopped with code ${code}`)));
      worker.on('message', (result: Reply) => {
        results[index] = result;
        index = cursor++;
        if (index < jobs.length) worker.postMessage(jobs[index]);
        else resolve();
      });
      worker.postMessage(jobs[index]);
    })));
  } finally {
    await Promise.all(pool.map(worker => worker.terminate()));
  }
  return results;
}

const start = performance.now();
console.log(`Warming up ${PLAYERS} players, stages ${from}-${to}. Typical means at least ${PLAYERS / 4} players wore the active tier there.`);
const players = Array.from({ length: PLAYERS }, (_, i) => ({ player: i + 1, from, to }));
const pool = (await run(players)).flat(), jobs: Job[] = [];
for (const tier of ITEM_TIERS) {
  if (tier < first || tier > last) continue;
  const { shots, note } = sample(pool, tier, runs);
  console.log(note);
  if (!shots.length) continue;
  const available = guns.filter(gun => tier >= SPECIAL_FROM || !isSpecial(gun));
  for (const gun of available) jobs.push({ tier, gun, shots, strength: gunRow(EVEN, gun)[tier - 1]!, reference: !isSpecial(gun) && available.some(isSpecial) });
}
const count = jobs.reduce((sum, job) => sum + cost(job), 0);
console.log(`Warm-up ${((performance.now() - start) / 1000).toFixed(2)} s. ${count} simulations/round × ${rounds} = ${count * rounds}, lazy, up to ${workers} workers.`);
console.log(`Same saves and seeds. Armour and backpack kept, six-piece and Odd Socks removed. Special target uses plain loadouts ×${SPECIAL}.`);
let table = EVEN;
for (let round = 1; round <= rounds && jobs.length; round++) {
  const began = performance.now(), results = await run(jobs);
  const { next, text } = report(table, results);
  const seconds = results.reduce((sum, r) => sum + r.seconds, 0);
  console.log(`\n# Round ${round}, ${((performance.now() - began) / 1000).toFixed(2)} s elapsed, ${(seconds / count).toFixed(4)} worker seconds/run\n\n${text}`);
  table = next;
  for (const job of jobs) job.strength = gunRow(table, job.gun)[job.tier - 1]!;
}
console.log(formatEven(table));
