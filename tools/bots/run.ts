import { writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { createSim } from '../../src/sim';
import { playBatch, type Batch, type Trial } from './play';
import { report } from './report';

function workerBatch(workerData: Batch): Promise<Trial[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData, execArgv: ['--import', 'tsx'] });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', code => reject(Error(`Worker exited before sending results (code ${code})`)));
  });
}

const { values } = parseArgs({ options: {
  runs: { type: 'string', default: '1000' },
  stage: { type: 'string', default: '1' },
} });
const runs = Number(values.runs), stage = Number(values.stage);
if (![runs, stage].every(n => Number.isSafeInteger(n) && n > 0)) throw Error('Expected positive integers for --runs and --stage');

// One batch runs here. Merge contiguous batches in seed order, regardless of completion time.
const count = Math.min(runs, Math.max(1, availableParallelism() - 2));
const batches = Array.from({ length: count }, (_, i) => ({
  first: Math.floor(runs * i / count) + 1, last: Math.floor(runs * (i + 1) / count), stage,
}));
const jobs = batches.slice(1).map(workerBatch);
const trials = playBatch(createSim, batches[0]!);
for (const batch of await Promise.all(jobs)) trials.push(...batch);
const markdown = report(trials, runs, stage);
console.log(markdown);
await writeFile(new URL('../../docs/reports/bots-latest.md', import.meta.url), markdown);
if (trials.some(t => 'error' in t)) process.exitCode = 1;
