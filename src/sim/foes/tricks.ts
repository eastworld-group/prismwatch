import { FIELD_W, type EnemyId } from '../../contracts';
import { ENEMIES, FOES, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { spawnEnemy } from '../core/spawning';
import { damage } from '../combat/damage';
import { isBoss } from '../combat/state';
import { radiusOf } from '../combat/targeting';

const indexOf = (id: EnemyId) => ENEMIES.findIndex(def => def.id === id);
const keg = indexOf('keg'), parasol = indexOf('parasol'), swarmer = indexOf('swarmer');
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
