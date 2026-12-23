// npm run bots -- --players 30 --length 90 --bot human --speed 2
import { writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { SPEEDS, type Speed } from '../../src/contracts';
import { careerReport, type Career } from './career';
import type { Bot } from './play';
import type { Job } from './worker';

const { values } = parseArgs({ options: {
  stdout: { type: 'boolean' },
  speed: { type: 'string', default: '1' },
  players: { type: 'string', default: '30' },
  length: { type: 'string', default: '90' },
  bot: { type: 'string', default: 'human' },
} });
const players = Number(values.players), length = Number(values.length), bot = values.bot as Bot, speed = Number(values.speed) as Speed;
if (!SPEEDS.includes(speed) || !Number.isInteger(players) || !Number.isInteger(length) || players < 1 || length < 1 || !['human', 'aimer', 'lazy', 'idle'].includes(bot)) throw Error('Expected --players n --length n --bot human|aimer|lazy|idle --speed 1|2|4');

const count = Math.min(players, 8, Math.max(1, availableParallelism() - 2));
const results = (await Promise.all(Array.from({ length: count }, (_, i) => new Promise<Career[]>((resolve, reject) => {
  const job: Job = { players: Array.from({ length: players }, (_, p) => p + 1).filter(p => p % count === i), length, bot, speed };
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData: job, execArgv: ['--import', 'tsx'] });
  worker.once('message', resolve);
  worker.once('error', reject);
  worker.once('exit', code => reject(Error(`Worker stopped with code ${code}`)));
})))).flat().sort((a, b) => a.player - b.player);
const markdown = careerReport(results, bot, length, speed);
if (!values.stdout) await writeFile(new URL(`../../docs/reports/career-${bot}.md`, import.meta.url), markdown);
console.log(markdown);
if (results.some(r => r.error)) process.exitCode = 1;
