import { parentPort, workerData } from 'node:worker_threads';
import { createSim } from '../../src/sim';
import { career } from './career';
import { playBatch, type Batch } from './play';

export type Job = { players: number[] } | { batches: Batch[] };
const job: Job = workerData;
parentPort!.postMessage('players' in job
  ? job.players.map(player => career(createSim, player))
  : job.batches.flatMap(batch => playBatch(createSim, batch)));
