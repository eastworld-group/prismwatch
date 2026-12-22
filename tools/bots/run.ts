import { writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { STAGES } from '../../src/data';
import { careerReport, type Career } from './career';
import type { Trial } from './play';
import { report } from './report';
import type { Job } from './worker';

function workerBatch<T>(workerData: Job): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData, execArgv: ['--import', 'tsx'] });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', code => reject(Error(`Worker exited before sending results (code ${code})`)));
  });
}

// Contiguous seed ranges keep the report independent of worker count and finish order.
async function distribute<T>(size: number, job: (first: number, last: number) => Job) {
  const count = Math.min(8, size, Math.max(1, availableParallelism() - 2));
  const workers = Array.from({ length: count }, (_, i) => workerBatch<T>(
    job(Math.floor(size * i / count) + 1, Math.floor(size * (i + 1) / count))));
  return (await Promise.all(workers)).flat();
}

function positive(value: string) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n <= 0) throw Error('Expected a positive integer, got ' + value);
  return n;
}

const { values } = parseArgs({ options: {
  runs: { type: 'string', default: '1000' },
  stage: { type: 'string', default: '1' },
  loadout: { type: 'string', default: 'default' },
  save: { type: 'string', default: 'fresh' },
  endless: { type: 'boolean', default: false },
  career: { type: 'string' },
} });

if (values.career !== undefined) {
  const players = await distribute<Career>(positive(values.career), (first, last) => ({
    players: Array.from({ length: last - first + 1 }, (_, i) => first + i),
  }));
  const markdown = careerReport(players);
  await writeFile(new URL('../../docs/reports/career-latest.md', import.meta.url), markdown);
  console.log(markdown);
  if (players.some(p => p.error)) process.exitCode = 1;
} else {
  const runs = positive(values.runs), stage = values.stage === 'all' ? 'all' : positive(values.stage);
  const stages = STAGES.filter(s => stage === 'all' || s.id === stage);
  if (!stages.length) throw Error('Unknown stage ' + stage);
  const { save, loadout, endless } = values;
  if (save !== 'fresh' && save !== 'mid' && save !== 'max') throw Error('Expected --save fresh|mid|max');
  if (loadout !== 'random' && loadout !== 'default') throw Error('Expected --loadout default|random');
  const trials = await distribute<Trial>(runs, (first, last) => ({
    batches: stages.map(s => ({ first, last, stage: s.id, save, loadout, endless })),
  }));
  const markdown = report(trials, runs, stage, { save, loadout, endless });
  await writeFile(new URL('../../docs/reports/bots-latest.md', import.meta.url), markdown);
  console.log(markdown);
  if (trials.some(t => 'error' in t)) process.exitCode = 1;
}
