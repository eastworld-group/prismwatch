import { parentPort, workerData } from 'node:worker_threads';
import { createSim } from '../../src/sim';
import { playBatch } from './play';

parentPort!.postMessage(playBatch(createSim, workerData));
