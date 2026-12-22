import { TICKS_PER_SECOND } from '../../contracts';
import type { Battle } from '../core/battle';
import { splash } from './damage';
import { BEAM_PERIOD } from './statuses';

export function ignite(run: Battle, source: number, x: number, y: number, radius: number, dps: number, ticks: number) {
  const f = run.fires;
  if (f.count === f.capacity) {
    // Preserve the total damage if all patch slots are occupied.
    const last = f.count - 1;
    f.dps[last]! += dps * ticks / f.remaining[last]!;
    return;
  }
  const i = f.count++;
  f.kind[i] = 0;
  f.x[i] = x;
  f.y[i] = y;
  f.radius[i] = radius;
  f.source[i] = source;
  f.dps[i] = dps;
  f.remaining[i] = ticks;
  f.nextHit[i] = run.state.tick;
}

export function burn(run: Battle) {
  const { fires: f } = run;
  for (let i = f.count - 1; i >= 0; i--) {
    if (run.state.tick < f.nextHit[i]!) continue;
    const duration = Math.min(BEAM_PERIOD, f.remaining[i]!);
    splash(run, f.source[i]!, f.x[i]!, f.y[i]!, f.radius[i]!, f.dps[i]! * duration / TICKS_PER_SECOND, 'red', -1, true);
    f.remaining[i]! -= duration;
    f.nextHit[i]! += duration;
    if (!f.remaining[i]) run.removeFire(i);
  }
}
