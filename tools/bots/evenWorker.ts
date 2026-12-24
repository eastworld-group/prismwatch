import { parentPort } from 'node:worker_threads';
import { measure } from './evenMeasure';
import { collect, FACTORS, type Job, type Result, type Warm } from './evenPlan';

parentPort!.on('message', (job: Job | Warm) => {
  if ('player' in job) return parentPort!.postMessage(collect(job));
  const { gun, tier, shots, strength, reference } = job;
  const start = performance.now();
  const reading = measure({ what: gun, tier, shots, strength, reference, factors: FACTORS, bot: 'lazy', neutral: true });
  parentPort!.postMessage({ gun, tier, ...reading, seconds: (performance.now() - start) / 1000 } satisfies Result);
});
