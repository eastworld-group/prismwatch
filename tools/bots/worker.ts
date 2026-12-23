import { parentPort, workerData } from 'node:worker_threads';
import { createSim } from '../../src/sim';
import { career } from './career';
import type { Bot } from './play';

export interface Job { readonly players: readonly number[]; readonly length: number; readonly bot: Bot }
const { players, length, bot } = workerData as Job;
parentPort!.postMessage(players.map(player => career(createSim, player, length, bot)));
