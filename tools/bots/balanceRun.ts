// Balance of the campaign: tries per stage, weapons, and new stage health. A part of ten stages takes about a minute with five workers on a free machine.
// npx tsx tools/bots/balanceRun.ts --from 31 --to 40 --players 10 --workers 5
// --workers 2  is the default, kind to a battery. 5 is the most.
// --rounds 3   repeats with the proposed health and prints each round. The code stays as it is: paste the last line into tuning.ts
// --seed 7     other luck for the same players
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { STAGES, TUNING } from '../../src/data';
import { balanceReport, propose, type Measure, type Part } from './balance';
import type { Bot } from './play';

const { values } = parseArgs({ options: {
  from: { type: 'string', default: '1' }, to: { type: 'string', default: String(STAGES.length) },
  players: { type: 'string', default: '10' }, workers: { type: 'string', default: process.env.BOT_WORKERS ?? '2' },
  bot: { type: 'string', default: 'lazy' }, rounds: { type: 'string', default: '1' },
  most: { type: 'string', default: '20' }, damp: { type: 'string', default: '0.1' }, seed: { type: 'string', default: '0' },
} });
const [from, to, players, workers, rounds, most, seed] = [values.from, values.to, values.players, values.workers, values.rounds, values.most, values.seed].map(Number) as [number, number, number, number, number, number, number];
const damp = Number(values.damp), bot = values.bot as Bot;
if (![from, to, players, workers, rounds, most].every(n => Number.isSafeInteger(n) && n > 0) || !Number.isSafeInteger(seed) || seed < 0 || from > to || to > STAGES.length || workers > 5 || most > 99 || !(damp > 0 && damp <= 0.5) || !['lazy', 'random', 'human'].includes(bot)) {
  throw Error(`Expected --from and --to between 1 and ${STAGES.length}, --players n --workers 1 to 5 --rounds n --most 1 to 99 --damp 0 to 0.5 --seed n --bot lazy|random|human`);
}

function measure(health: readonly number[]): Promise<Part[]> {
  // One player after the other goes to whoever is free, because some careers take twice as long.
  const waiting = Array.from({ length: players }, (_, i) => i + 1), parts: Part[] = [];
  return Promise.all(Array.from({ length: Math.min(workers, players) }, async () => {
    for (let player = waiting.shift(); player; player = waiting.shift()) {
      const job = { players: [player], from, to, bot, most, seed, health };
      parts.push(await new Promise<Part>((resolve, reject) => {
        const worker = new Worker(new URL('./balanceWorker.ts', import.meta.url), { workerData: job, execArgv: ['--import', 'tsx'] });
        worker.once('message', resolve);
        worker.once('error', reject);
        worker.once('exit', code => reject(Error(`Worker for player ${job.players[0]} stopped with code ${code}`)));
      }));
    }
  })).then(() => parts.sort((a, b) => a.player - b.player));
}

let health: readonly number[] = TUNING.stageHp;
for (let round = 1; round <= rounds; round++) {
  const start = Date.now(), parts = await measure(health), next = propose(health, parts, damp);
  const setup: Measure = { players, from, to, bot, most, seed, health };
  console.log(`# Round ${round}: ${players} players, "${bot}", stages ${from} to ${to}, ${Math.round((Date.now() - start) / 1000)} seconds\n\n${balanceReport(parts, setup, next)}`);
  health = next;
}
console.log(`stageHp: [${health.join(', ')}],`);
