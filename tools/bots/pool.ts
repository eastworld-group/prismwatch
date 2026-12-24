import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import type { Career } from './career';
import type { Job } from './worker';

export async function playCareers(players: number, options: Omit<Job, 'players'>): Promise<Career[]> {
  const count = Math.min(players, Number(process.env.BOT_WORKERS) || (options.fromStage ? 4 : 8), Math.max(1, availableParallelism() - 2));
  return (await Promise.all(Array.from({ length: count }, (_, i) => new Promise<Career[]>((resolve, reject) => {
    const job: Job = { players: Array.from({ length: players }, (_, p) => p + 1).filter(p => p % count === i), ...options };
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData: job, execArgv: ['--import', 'tsx'] });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', code => reject(Error(`Worker stopped with code ${code}`)));
  })))).flat().sort((a, b) => a.player - b.player);
}
