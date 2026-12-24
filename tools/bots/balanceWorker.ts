import { parentPort, workerData } from 'node:worker_threads';
import { TUNING } from '../../src/data';
import { createSim } from '../../src/sim';
import { playPart, type Measure } from './balance';

const { players, ...measure } = workerData as Omit<Measure, 'players'> & { players: readonly number[] };
// Health to try out, without touching the table in the code.
(TUNING.stageHp as unknown as number[]).splice(0, Infinity, ...measure.health);
for (const player of players) parentPort!.postMessage(playPart(createSim, player, measure));
