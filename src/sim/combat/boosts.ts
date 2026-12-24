import { BOOST_IDS } from '../../contracts';
import { BOOST } from '../../data';
import type { Battle } from '../core/battle';
import { salvo } from './launch';
import { worth } from './power';
import { isBoss } from './state';
import { chill, freeze } from './statuses';

/** Lets a capsule go. Only one at a time, so the sky stays readable. */
export function dropBoost(run: Battle, x: number, y: number) {
  const s = run.state;
  if (s.boost || s.phase !== 'combat') return;
  const boost = BOOST_IDS[run.threatRng.int(BOOST_IDS.length)]!;
  s.boost = { boost, x, y, flight: BOOST.flight, wait: BOOST.flight, left: 0, total: BOOST.ticks[boost] };
  run.emit({ tick: s.tick, kind: 'boost', boost, x, y, on: false });
}

export const boosted = (run: Battle, boost: (typeof BOOST_IDS)[number]) => run.state.boost?.boost === boost && run.state.boost.left > 0;

/** For the first moment of a freeze nothing moves, whoever comes in meanwhile included. */
function standstill(run: Battle, ticks: number) {
  const e = run.state.enemies;
  for (let i = 0; i < e.count; i++) if (e.y[i]! >= 0 && !isBoss(run, i)) freeze(run, 0, i, ticks);
}

/** Whoever comes out of a broken machine during a freeze is frozen as well. */
export function frozenBirth(run: Battle, i: number) {
  const b = run.state.boost, still = b?.boost === 'freeze' && !b.wait ? BOOST.freeze.ticks - (b.total - b.left) : 0;
  if (still > 0) freeze(run, 0, i, still);
}

/** Rusty catches it by himself, and then it runs out. */
export function tickBoost(run: Battle) {
  const s = run.state, b = s.boost, e = s.enemies;
  if (!b) return;
  if (b.wait > 0) {
    if (--b.wait) return;
    b.left = b.total;
    run.emit({ tick: s.tick, kind: 'boost', boost: b.boost, x: b.x, y: b.y, on: true });
    if (b.boost === 'freeze') standstill(run, BOOST.freeze.ticks);
    return;
  }
  const still = BOOST.freeze.ticks - (b.total - b.left) - 1;
  if (b.boost === 'freeze' && still > 0) standstill(run, still);
  if (b.boost === 'freeze') for (let i = 0; i < e.count; i++) if (e.y[i]! >= 0) chill(run, 0, i, { slow: BOOST.freeze.slow, slowTicks: 12 });
  if (b.boost === 'rain' && b.left % BOOST.rain.every === 0 && e.count) salvo(run, BOOST.rain.count, worth(run, BOOST.rain.seconds), false, 1, true);
  if (--b.left) return;
  s.boost = null;
  // What waited for one more bounce is gone with it, unless a card makes shots bounce for good.
  if (b.boost === 'ricochet' && !run.build.hooks.has('ricochet') && !run.build.hooks.has('pinball')) for (const bank of Object.values(run.combat.progress.carom)) bank.saved = 0;
}
