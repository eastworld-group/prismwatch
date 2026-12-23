// npm run bots -- --players 30 --length 90 --bot human
import { writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { careerReport, type Career } from './career';
import type { Bot } from './play';
import type { Job } from './worker';

const { values } = parseArgs({ options: { players: { type: 'string', default: '30' }, length: { type: 'string', default: '90' }, bot: { type: 'string', default: 'human' } } });
const players = Number(values.players), length = Number(values.length), bot = values.bot as Bot;
if (!Number.isInteger(players) || !Number.isInteger(length) || players < 1 || length < 1 || !['human', 'lazy', 'idle'].includes(bot)) throw Error('Expected --players n --length n --bot human|lazy|idle');

const count = Math.min(players, 8, Math.max(1, availableParallelism() - 2));
const results = (await Promise.all(Array.from({ length: count }, (_, i) => new Promise<Career[]>((resolve, reject) => {
  const job: Job = { players: Array.from({ length: players }, (_, p) => p + 1).filter(p => p % count === i), length, bot };
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData: job, execArgv: ['--import', 'tsx'] });
  worker.once('message', resolve);
  worker.once('error', reject);
  worker.once('exit', code => reject(Error(`Worker stopped with code ${code}`)));
})))).flat().sort((a, b) => a.player - b.player);
const markdown = careerReport(results, bot, length);
await writeFile(new URL(`../../docs/reports/career-${bot}.md`, import.meta.url), markdown);
console.log(markdown);
if (results.some(r => r.error)) process.exitCode = 1;
