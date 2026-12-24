import { FIELD_W, type EnemyId } from '../../contracts';
import { ENEMIES, FOES, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { spawnEnemy, type Spawn } from '../core/spawning';
import { frozenBirth } from '../combat/boosts';
import { damage } from '../combat/damage';
import { freeze } from '../combat/statuses';
import { isBoss } from '../combat/state';
import { radiusOf } from '../combat/targeting';
import { gripOn } from './fall';

const indexOf = (id: EnemyId) => ENEMIES.findIndex(def => def.id === id);
const keg = indexOf('keg'), parasol = indexOf('parasol'), swarmer = indexOf('swarmer');
const plug = indexOf('jumper-plug'), star = indexOf('brake-star'), bulb = indexOf('flashbulb'), pip = indexOf('pip'), pod = indexOf('hatch-pod'), triplets = indexOf('triplets'), echo = indexOf('echo'),
  falling = [indexOf('warhead'), indexOf('dart')];
const within = (x: number, radius: number) => Math.max(radius, Math.min(FIELD_W - radius, x));

function signal(run: Battle, foe: EnemyId, x: number, y: number, radius: number, toX = x, toY = y) {
  run.emit({ tick: run.state.tick, kind: 'foe', foe, x, y, toX, toY, radius });
}

/** Marks what the Parasols on the field shelter in this tick. Once a tick, so a hit only has to read the mark. */
export function shelter(run: Battle) {
  const { enemies: e, boss } = run.state, reach = FOES.parasol.radius * FOES.parasol.radius;
  e.sheltered.fill(0, 0, e.count);
  for (let p = 0; p < e.count; p++) {
    if (e.kind[p] !== parasol || e.y[p]! < 0 || e.hp[p]! <= 0) continue;
    for (let i = 0; i < e.count; i++) {
      if (e.kind[i] === parasol || e.id[i] === boss?.id) continue;
      const dx = e.x[i]! - e.x[p]!, dy = e.y[i]! - e.y[p]!;
      if (dx * dx + dy * dy <= reach) e.sheltered[i] = 1;
    }
  }
}

/** What a machine leaves behind when it is shot down. Its slot is still there. `burst` counts the Kegs so far. Returns 1 for one more. */
export function fallen(run: Battle, i: number, source: number, burst: number): 0 | 1 {
  const { enemies: e } = run.state, x = e.x[i]!, y = e.y[i]!;
  if (e.kind[i] === parasol) signal(run, 'parasol', x, y, FOES.parasol.radius);
  if (e.kind[i] === plug) cut(run, i);
  if (e.kind[i] === bulb) flash(run, i, source);
  if (e.kind[i] !== keg || burst >= FOES.keg.most) return 0;
  const { radius, share } = FOES.keg, { grid } = run;
  signal(run, 'keg', x, y, radius);
  const count = grid.circle(x, y, radius);
  for (let j = 0; j < count; j++) {
    const k = grid.matches[j]!;
    // Another Keg that falls to this joins the end of the queue in `resolveDeaths`.
    if (!isBoss(run, k)) damage(run, source, k, e.maxHp[i]! * share, true, undefined, true);
  }
  return 1;
}

/** One bright flash. Everything near it stands still for a moment, less and less once it is used to the cold. */
function flash(run: Battle, i: number, source: number) {
  const { enemies: e } = run.state, { radius, ticks } = FOES.flashbulb, { grid } = run;
  signal(run, 'flashbulb', e.x[i]!, e.y[i]!, radius);
  const count = grid.circle(e.x[i]!, e.y[i]!, radius);
  for (let j = 0; j < count; j++) {
    const k = grid.matches[j]!, held = Math.round(ticks * gripOn(run, k));
    if (k !== i && held && e.hp[k]! > 0 && e.y[k]! >= 0) freeze(run, source, k, held);
  }
}

/** The machine on the wire of a destroyed Jumper Plug loses its whole shield. */
function cut(run: Battle, i: number) {
  const { enemies: e } = run.state, k = e.link[i] ? e.id.indexOf(e.link[i]!) : -1;
  e.link[i] = 0;
  if (k < 0 || k >= e.count || e.hp[k]! <= 0) return;
  e.shield[k] = 0;
  signal(run, 'jumper-plug', e.x[i]!, e.y[i]!, 0, e.x[k], e.y[k]);
}

/** Once, as soon as a machine is close enough: the nearest one that hangs on no other wire gets a shield. */
export function wire(run: Battle, i: number) {
  const { enemies: e, boss } = run.state, { reach, share } = FOES.jumperPlug;
  if (e.timer[i] || e.y[i]! < 0) return;
  let best = -1, near = reach * reach;
  for (let k = 0; k < e.count; k++) {
    if (e.kind[k] === plug || falling.includes(e.kind[k]!) || e.hp[k]! <= 0 || e.y[k]! < 0 || e.id[k] === boss?.id) continue;
    const dx = e.x[k]! - e.x[i]!, dy = e.y[k]! - e.y[i]!, d = dx * dx + dy * dy;
    if (d > near || (d === near && best >= 0 && e.id[k]! > e.id[best]!) || wired(run, e.id[k]!)) continue;
    best = k;
    near = d;
  }
  if (best < 0) return;
  e.timer[i] = 1;
  e.link[i] = e.id[best]!;
  e.shield[best]! += e.maxHp[best]! * share;
  signal(run, 'jumper-plug', e.x[i]!, e.y[i]!, reach, e.x[best], e.y[best]);
}

function wired(run: Battle, id: number) {
  const { enemies: e } = run.state;
  for (let i = 0; i < e.count; i++) if (e.kind[i] === plug && e.link[i] === id) return true;
  return false;
}

/** Whoever leaves the field, shot down or not, hangs on no wire any more. The other two Triplets stay together, and a plug that held it holds nothing. */
export function unplug(run: Battle, i: number) {
  const { enemies: e } = run.state, id = e.id[i]!, next = e.kind[i] === triplets ? e.link[i]! : 0;
  for (let k = 0; k < e.count; k++) if (e.link[k] === id) e.link[k] = e.kind[k] !== triplets || next === e.id[k] ? 0 : next;
}

/** Three in place of one, and a wire that runs round. Together they have the health and the points of one. The first is the elite. */
export function trio(run: Battle, { kind, hp, x, y, points, elite }: Spawn) {
  const { enemies: e } = run.state, { apart } = FOES.triplets;
  const middle = within(x, apart + ENEMIES[kind]!.radius), each = Math.floor(points / 3), ids: number[] = [];
  for (const side of [0, -1, 1]) {
    const i = spawnEnemy(run, kind, hp / 3, middle + side * apart, side ? each : points - 2 * each, elite && !side, y);
    if (i >= 0) ids.push(i);
  }
  if (ids.length > 1) ids.forEach((i, n) => { e.link[i] = e.id[ids[(n + 1) % ids.length]!]!; });
}

/** Part of every hit goes round the wire, once. */
function pass(run: Battle, i: number, source: number, amount: number) {
  const { enemies: e } = run.state;
  let next = e.link[i]!;
  for (let n = 0; n < 2 && next && next !== e.id[i]; n++) {
    const k = e.id.indexOf(next);
    if (k < 0 || k >= e.count) return;
    next = e.link[k]!;
    damage(run, source, k, amount * FOES.triplets.share, true, undefined, true, true);
  }
}

/** Halfway down, what is still shut opens. From the end, because each one leaves its slot. */
export function hatch(run: Battle) {
  const { enemies: e } = run.state, { line, share, count, spread } = FOES.hatchPod;
  for (let i = e.count - 1; i >= 0; i--) {
    if (e.kind[i] !== pod || e.y[i]! < line || e.hp[i]! <= 0 || e.count + count > e.capacity) continue;
    const x = e.x[i]!, y = e.y[i]!, hp = e.maxHp[i]! * share * run.rules.childHp, radius = radiusOf(e, i);
    run.removeEnemy(i);
    for (let n = 0; n < count; n++) spawnEnemy(run, swarmer, hp, within(x + (n - (count - 1) / 2) * spread, ENEMIES[swarmer]!.radius), 1, false, y);
    signal(run, 'hatch-pod', x, y, radius);
  }
}

/** The shadow of an Echo. It pays nothing and has no shadow of its own. */
export function rise(run: Battle, x: number, y: number, hp: number) {
  const i = spawnEnemy(run, echo, hp * FOES.echo.share, x, 0, false, y);
  if (i < 0) return;
  run.state.enemies.timer[i] = 1;
  frozenBirth(run, i);
  signal(run, 'echo', x, y, ENEMIES[echo]!.radius);
}

/** Half broken it drops its ballast. `fallSpeed` reads the mark. */
export function shed(run: Battle, i: number) {
  const { enemies: e } = run.state;
  if (e.timer[i] || e.hp[i]! <= 0 || e.hp[i]! > FOES.sandbag.below * e.maxHp[i]!) return;
  e.timer[i] = 1;
  signal(run, 'sandbag', e.x[i]!, e.y[i]!, radiusOf(e, i));
}

/** What a hit does to a machine besides the damage. It may have been the last one. */
export function flinch(run: Battle, i: number, source: number, amount: number, shared: boolean) {
  const { enemies: e } = run.state, kind = e.kind[i];
  if (kind === triplets) { if (!shared) pass(run, i, source, amount); return; }
  if (e.hp[i]! <= 0) return;
  // The first hit opens the sail.
  if (kind === star && !e.timer[i]) {
    e.timer[i] = 1;
    signal(run, 'brake-star', e.x[i]!, e.y[i]!, radiusOf(e, i));
  } else if (kind === pip) hop(run, i);
}

/** Aside, but not while it is still on its way. `fallVelocity` moves it. */
function hop(run: Battle, i: number) {
  const { enemies: e } = run.state, x = e.x[i]!, radius = radiusOf(e, i), { most } = FOES.pip;
  if (e.timer[i]! >= most || e.timer[i]! % 1) return;
  const way = run.combatRng.int(2) ? FOES.pip.hop : -FOES.pip.hop, to = x + way;
  e.timer[i]! += 0.5;
  e.landingX[i] = to < radius || to > FIELD_W - radius ? x - way : to;
  signal(run, 'pip', x, e.y[i]!, radius, e.landingX[i]);
}

/** Turns around at the edges. The other half is in `fallVelocity`. */
export function skip(run: Battle, i: number) {
  const { enemies: e } = run.state, x = within(e.x[i]!, radiusOf(e, i));
  if (x === e.x[i]) return;
  e.landingX[i] = x < e.x[i]! ? 0 : FIELD_W;
  e.x[i] = x;
  // Whoever leads a shot at it reads this.
  e.vx[i] = e.landingX[i] ? Math.abs(e.vx[i]!) : -Math.abs(e.vx[i]!);
}

export function blink(run: Battle, i: number) {
  const { state: { enemies: e }, combatRng: rng } = run, { ticks, down, side, clear } = FOES.blinker;
  if (e.y[i]! < 0 || (e.timer[i]! += e.slow[i]!) < ticks) return;
  e.timer[i] = 0;
  const x = e.x[i]!, y = e.y[i]!, radius = radiusOf(e, i);
  const toY = y + down[0] + rng.int(down[1] - down[0] + 1), step = side[0] + rng.int(side[1] - side[0] + 1);
  const way = rng.int(2) ? 1 : -1;
  if (toY > TUNING.baseLine - clear) return;
  const to = x + way * step, toX = to < radius || to > FIELD_W - radius ? within(x - way * step, radius) : to;
  // It is there at once: nothing may draw it on the way.
  e.x[i] = e.prevX[i] = toX;
  e.y[i] = e.prevY[i] = toY;
  signal(run, 'blinker', x, y, radius, toX, toY);
}

/** The timer runs on through all drops, so it also says how many there were. */
export function unload(run: Battle, i: number) {
  const { enemies: e } = run.state, { ticks, most, share, low, offset } = FOES.carrier;
  const before = Math.floor(e.timer[i]! / ticks);
  if (e.y[i]! < 0 || e.y[i]! > low || before >= most) return;
  const timer = e.timer[i]! + e.slow[i]!;
  if (Math.floor(timer / ticks) > before) {
    const radius = radiusOf(e, i), x = e.x[i]!, y = e.y[i]!;
    const toX = within(x + (before % 2 ? offset : -offset), ENEMIES[swarmer]!.radius), toY = y + radius;
    // A full field: it holds on to this one and tries again.
    if (spawnEnemy(run, swarmer, e.maxHp[i]! * share, toX, 0, false, toY) < 0) return;
    signal(run, 'carrier', x, y, radius, toX, toY);
  }
  e.timer[i] = timer;
}
