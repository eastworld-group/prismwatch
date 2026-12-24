import { markHit } from '../combat/quirks';
import { FIELD_W, type BossState, type Command } from '../../contracts';
import { TAPS } from '../../data';
import type { Battle } from '../core/battle';
import { damage } from '../combat/damage';
import { worth } from '../combat/power';
import { hitScale, markTargetX } from './boss';

type Point = { x: number; y: number };
type Mark = NonNullable<BossState['attack']>['marks'][number];

/** Part of bossClock, so the replay hash includes it. */
export interface TapClock {
  /** First tick on which a finger counts again, and on which a finger that stays down adds to the row again. */
  next: number;
  drag: number;
  /** Stun won during an attack. It waits for the next one that is stopped. */
  stun: number;
  /** Ticks until the next weak spot, and how many this stun has shown. */
  spotIn: number;
  shown: number;
}
export const tapClock = (): TapClock => ({ next: 0, drag: 0, stun: 0, spotIn: 0, shown: 0 });

const between = (a: Point, b: Point) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const lengthOf = (path: readonly Point[]) => {
  let length = 0;
  for (let i = 1; i < path.length; i++) length += between(path[i - 1]!, path[i]!);
  return length;
};

/** The point a line has reached: `share` of its whole length, 0 to 1. */
export function pathPoint(path: readonly Point[], share: number): Point {
  let left = share * lengthOf(path);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!, b = path[i]!, length = between(a, b);
    if (left <= length && length) return { x: a.x + (b.x - a.x) * left / length, y: a.y + (b.y - a.y) * left / length };
    left -= length;
  }
  return { ...path[path.length - 1]! };
}

/** How far a finger at `p` brings the line: the nearest point of it that is not behind and not too far ahead. */
function follow(path: readonly Point[], share: number, p: Point) {
  const total = lengthOf(path), from = share * total, to = Math.min(total, from + TAPS.stride);
  let best = from, near = Infinity, start = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!, b = path[i]!, length = between(a, b), end = start + length;
    if (length && end >= from && start <= to) {
      const along = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / length;
      const at = Math.max(from, start, Math.min(to, end, start + along)), part = (at - start) / length;
      const distance = between(p, { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part });
      if (distance < near) { near = distance; best = at; }
    }
    start = end;
  }
  return total - best <= TAPS.end ? 1 : best / total;
}

const reachOf = (radius: number) => Math.max(radius * TAPS.reach, TAPS.least);
const enough = (mark: Mark) => mark.lit >= mark.need * TAPS.light.order;

/** Which numbers a finger can touch now: the first unfinished one, and the one after it once that is nearly full. */
function turns(marks: readonly Mark[]) {
  const left = marks.map((_, j) => j).filter(j => marks[j]!.gesture === 'order' && marks[j]!.lit < marks[j]!.need);
  return left.slice(0, left.length && enough(marks[left[0]!]!) ? 2 : 1);
}

/** Adds light to the mark under the finger. Null when it did nothing. */
function touchMark(run: Battle, p: Point, drag: boolean) {
  const marks = run.state.boss!.attack?.marks;
  if (!marks) return null;
  const numbers = turns(marks);
  let mark: Mark | null = null, at: Point = p, index = -1, near = Infinity;
  for (let j = 0; j < marks.length; j++) {
    const m = marks[j]!, line = m.gesture === 'slide' && m.path;
    if (markTargetX(run, j) === null || (m.gesture === 'order' && !numbers.includes(j)) || (drag && !line && m.gesture !== 'hold')) continue;
    const point = line ? pathPoint(line, m.lit / m.need) : m, distance = between(p, point);
    if (distance > (line ? Math.max(TAPS.stride, reachOf(m.radius)) : reachOf(m.radius)) || distance >= near) continue;
    mark = m; near = distance; index = j; at = { x: point.x, y: point.y };
  }
  if (!mark) return null;
  const { light, fewest } = TAPS, add = (kind: keyof typeof light) => Math.max(fewest[kind], Math.ceil(mark!.need * light[kind]));
  let lit = mark.lit;
  if (mark.gesture === 'tap') lit += add('tap');
  else if (mark.gesture === 'order') {
    lit += add('order');
    // Going on to the next number finishes the one before.
    for (const j of numbers) if (j < index && marks[j]!.lit < marks[j]!.need) {
      marks[j]!.lit = marks[j]!.need;
      markHit(run);
    }
  } else if (!drag) lit += add('start');
  else if (mark.gesture === 'hold') lit += add('hold');
  else {
    const share = lit / mark.need, reached = follow(mark.path!, share, p);
    // Standing still on a line does nothing.
    if (reached - share < 1e-6) return null;
    lit = reached * mark.need;
  }
  mark.lit = Math.min(mark.need, lit);
  if (mark.lit === mark.need) markHit(run);
  return { at, slow: mark.gesture === 'slide' || mark.gesture === 'hold' };
}

function breakSpot(run: Battle, p: Point) {
  const { spots } = run.state.boss!, { taps } = run.bossClock;
  let hit = -1, near = Infinity;
  spots.forEach((spot, j) => {
    const distance = between(p, spot);
    if (distance <= reachOf(spot.radius) && distance < near) { hit = j; near = distance; }
  });
  if (hit < 0) return null;
  const { x, y } = spots.splice(hit, 1)[0]!;
  taps.spotIn = Math.min(taps.spotIn, TAPS.spots.next);
  return { x, y };
}

/** Counts with the Power Shots. A boss cannot learn a finger, but one that knows the main gun shrugs off both alike. */
function hurtBoss(run: Battle, i: number, seconds: number) {
  const { weapons, enemies: { hp, shield } } = run.state, before = hp[i]! + shield[i]!;
  const known = hitScale(run, i, weapons[0]!.weapon) / hitScale(run, i);
  run.piercing = true;
  damage(run, 0, i, worth(run, seconds) * known, true);
  run.piercing = false;
  return before - hp[i]! - shield[i]!;
}

function prize(run: Battle, i: number, count: number) {
  const { state: s, bossClock: clock } = run, { prizes, again } = TAPS, boss = s.boss!;
  const step = prizes.findIndex(at => (count - 1) % again + 1 === at);
  if (step < 0) return;
  run.emit({ tick: s.tick, kind: 'boss-combo', step: step as 0 | 1 | 2, combo: count });
  if (step === 2) hurtBoss(run, i, TAPS.bigHit);
  else if (step === 1) {
    if (s.power.charge < 1) run.emit({ tick: s.tick, kind: 'power-ready' });
    s.power.charge = 1;
  } else if (boss.stunned) {
    boss.stunned += TAPS.stun;
    clock.rest = Math.max(clock.rest, boss.stunned);
  } else clock.taps.stun = TAPS.stun;
}

/** A finger on the last or a small boss. The gun goes on by itself. */
export function tapBoss(run: Battle, c: Extract<Command, { kind: 'tap' }>) {
  const { state: s, bossClock: { taps } } = run, { boss, tick, enemies: e } = s;
  if (!boss || tick < taps.next) return;
  const i = e.id.indexOf(boss.id), p = { x: Math.round(c.x), y: Math.round(c.y) };
  if (e.hp[i]! <= 0) return;
  const spot = c.drag ? null : breakSpot(run, p), mark = spot ? null : touchMark(run, p, !!c.drag), at = spot ?? mark?.at;
  if (!at) return;
  const { combo } = boss;
  taps.next = tick + TAPS.every;
  combo.left = TAPS.row;
  // Resting on a mark must not count more often than a tap on it would.
  if (mark?.slow) {
    if (tick < taps.drag) return;
    taps.drag = tick + TAPS.dragEvery;
  }
  combo.best = Math.max(combo.best, ++combo.count);
  const amount = hurtBoss(run, i, TAPS.seconds[spot ? 'spot' : 'mark'] * (1 + TAPS.grow * Math.min(combo.count - 1, TAPS.most)));
  run.emit({ tick, kind: 'boss-tap', on: spot ? 'spot' : 'mark', x: at.x, y: at.y, combo: combo.count, amount });
  if (e.hp[i]! > 0) prize(run, i, combo.count);
}

/** Once a tick, after the stun has counted down. */
export function tickTaps(run: Battle, i: number, body: number) {
  const { state: { enemies: e }, bossClock: { taps }, combatRng: rng } = run, boss = run.state.boss!, { combo, spots: list } = boss;
  const { spots } = TAPS;
  if (combo.left && (list.length || boss.attack?.marks.some((_, j) => markTargetX(run, j) !== null)) && !--combo.left) combo.count = 0;
  if (!boss.stunned || boss.mini) {
    list.length = taps.spotIn = taps.shown = 0;
    return;
  }
  const dx = e.x[i]! - e.prevX[i]!, dy = e.y[i]! - e.prevY[i]!;
  for (let j = list.length - 1; j >= 0; j--) {
    const spot = list[j]!;
    spot.x += dx;
    spot.y += dy;
    if (!--spot.left) list.splice(j, 1);
  }
  if (taps.shown >= spots.perStun || list.length >= spots.atOnce || --taps.spotIn > 0) return;
  const { radius } = spots, reach = Math.round(body * spots.spread);
  let at: Point = { x: 0, y: 0 };
  // A few tries for a place of its own.
  for (let n = 0; n < 4; n++) {
    at = {
      x: Math.max(radius, Math.min(FIELD_W - radius, e.x[i]! + rng.int(2 * reach + 1) - reach)),
      y: Math.max(radius, e.y[i]! + rng.int(2 * reach + 1) - reach),
    };
    if (list.every(spot => between(spot, at) >= 2 * radius)) break;
  }
  const left = Math.min(spots.life, boss.stunned);
  list.push({ id: run.nextId++, ...at, radius, left, total: left });
  taps.spotIn = spots.every;
  taps.shown++;
}
