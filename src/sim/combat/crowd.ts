import type { Battle } from '../core/battle';

/** The machine with the most others close to it, and how many those are. In a huge crowd a sample is enough. */
export function crowd(run: Battle, reach: number) {
  const { enemies: e } = run.state, stride = 1 + Math.floor(e.count / 80);
  let best = -1, n = 0;
  for (let i = 0; i < e.count; i += stride) {
    if (e.y[i]! < 40 || e.hp[i]! <= 0) continue;
    const near = run.grid.circle(e.x[i]!, e.y[i]!, reach);
    if (near > n || (near === n && best >= 0 && e.y[i]! > e.y[best]!)) { n = near; best = i; }
  }
  return { i: best, n };
}
