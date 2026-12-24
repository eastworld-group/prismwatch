import { FIELD_W, PROJECTILE_KINDS } from '../../contracts';
import { BOOST, RICOCHET, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { damage } from './damage';
import { launch } from './launch';
import { definitions, radiusOf } from './targeting';

const BOUNCE = PROJECTILE_KINDS.indexOf('bounce');

/** What share of the hit each bounce carries, the strongest first, and what each bounce adds. Null without a card or a power-up. */
function rules(run: Battle) {
  const { hooks } = run.build, card = hooks.get('ricochet'), ball = hooks.get('pinball')?.params, boost = run.state.boost;
  const on = boost?.boost === 'ricochet' && boost.left > 0;
  if (!card && !ball && !on) return null;
  // Every card and piece adds its own bounces at its own strength. The ball and the power-up lift the weaker ones to theirs.
  const least = Math.max(ball?.share ?? 0, on ? BOOST.ricochet.share : 0), shares: number[] = [];
  const add = (bounces: number, share: number) => { for (let k = 0; k < bounces; k++) shares.push(Math.max(least, share)); };
  for (const own of card?.each ?? []) add(own.bounces!, own.share!);
  add((ball?.bounces ?? 0) + (on ? BOOST.ricochet.bounces : 0), least);
  return { shares: shares.sort((a, b) => b - a), grows: ball ? ball.grows! : RICOCHET.keeps };
}

/** The nearest machine it has not just left. */
function next(run: Battle, x: number, y: number, last: number): number {
  const { enemies: e } = run.state;
  let best = -1, nearest = RICOCHET.range * RICOCHET.range;
  for (let i = 0; i < e.count; i++) {
    if (e.hp[i]! <= 0 || e.y[i]! < 0 || e.id[i] === last) continue;
    const dx = e.x[i]! - x, dy = e.y[i]! - y, distance = dx * dx + dy * dy;
    if (distance < nearest || (distance === nearest && best >= 0 && e.id[i]! < e.id[best]!)) { best = i; nearest = distance; }
  }
  return best;
}

function aim(run: Battle, i: number, to: number) {
  const { projectiles: p, enemies: e } = run.state;
  p.target[i] = to < 0 ? 0 : e.id[to]!;
  p.targetSlot[i] = Math.max(0, to);
  if (to >= 0) return;
  // Nobody near: off to the nearer side, and back from there.
  p.vx[i] = (p.x[i]! < FIELD_W / 2 ? -0.9 : 0.9) * RICOCHET.speed;
  p.vy[i] = (p.y[i]! < TUNING.baseLine / 3 ? 0.44 : -0.44) * RICOCHET.speed;
}

/** A hit of any weapon, or a blast without a first victim (-1). What it carries flies on to the next machine as a shot of its own. */
export function ricochet(run: Battle, source: number, enemy: number, x: number, y: number, base: number) {
  const rule = rules(run);
  if (!rule) return;
  const { enemies: e, projectiles: p, tick } = run.state;
  const bank = run.combat.progress.carom[source] ??= { saved: 0, at: 0 };
  bank.saved += base;
  if (tick < bank.at) return;
  bank.at = tick + RICOCHET.gap;
  let flying = 0;
  for (let i = 0; i < p.count; i++) flying += Number(p.kind[i] === BOUNCE);
  if (flying >= RICOCHET.most || p.count === p.capacity) return;
  const amount = bank.saved * rule.shares[0]!, last = enemy < 0 ? 0 : e.id[enemy]!, to = next(run, x, y, last);
  bank.saved = 0;
  launch(run, source, 'bounce', to, amount, 1, x, y, true, rule.shares.length, 0, -1);
  const i = p.count - 1;
  p.last[i] = last;
  aim(run, i, to);
  run.emit({ tick, kind: 'bounce', x, y, colour: definitions.get(run.state.weapons[source]!.weapon)!.colour });
}

export function flyBounce(run: Battle, i: number) {
  const { projectiles: p, enemies: e, tick } = run.state, { lives } = run.combat;
  p.prevX[i] = p.x[i]!;
  p.prevY[i] = p.y[i]!;
  if (++p.age[i]! > RICOCHET.ticks) return run.removeShot(i);
  let slot = p.target[i] ? p.targetSlot[i]! : -1;
  if (slot >= 0 && (slot >= e.count || e.id[slot] !== p.target[i])) slot = e.id.subarray(0, e.count).indexOf(p.target[i]!);
  if (slot < 0 || e.hp[slot]! <= 0 || e.y[slot]! < 0) {
    slot = next(run, p.x[i]!, p.y[i]!, p.last[i]!);
    if (slot >= 0 || p.target[i]) aim(run, i, slot);
  }
  const colour = definitions.get(run.state.weapons[p.source[i]!]!.weapon)!.colour;
  if (slot < 0) {
    let x = p.x[i]! + p.vx[i]!;
    if (x < 0 || x > FIELD_W) {
      p.vx[i] = -p.vx[i]!;
      x = p.x[i]! + p.vx[i]!;
      // Off the wall it may come back to the one it left, so a lone boss gets hit again.
      p.last[i] = 0;
      run.emit({ tick, kind: 'bounce', x, y: p.y[i]!, colour });
    }
    p.x[i] = x;
    p.y[i]! += p.vy[i]!;
    if (p.y[i]! < 0 || p.y[i]! > TUNING.baseLine) run.removeShot(i);
    return;
  }
  const dx = e.x[slot]! - p.x[i]!, dy = e.y[slot]! - p.y[i]!, distance = Math.sqrt(dx * dx + dy * dy);
  if (distance > radiusOf(e, slot) + RICOCHET.speed) {
    p.vx[i] = dx / distance * RICOCHET.speed;
    p.vy[i] = dy / distance * RICOCHET.speed;
    p.x[i]! += p.vx[i]!;
    p.y[i]! += p.vy[i]!;
    return;
  }
  const x = p.x[i] = e.x[slot]!, y = p.y[i] = e.y[slot]!, id = e.id[slot]!, source = p.source[i]!, amount = p.damage[i]!;
  damage(run, source, slot, amount, true);
  run.emit({ tick, kind: 'bounce', x, y, colour });
  if (--lives[i]! <= 0) return run.removeShot(i);
  const rule = rules(run), at = rule ? rule.shares.length - lives[i]! : 0;
  // The next bounce can belong to a weaker piece than this one. What he has gained or lost in the meantime changes nothing.
  p.damage[i] = amount * (rule?.grows ?? RICOCHET.keeps) * (rule && at > 0 ? rule.shares[at]! / rule.shares[at - 1]! : 1);
  p.last[i] = id;
  aim(run, i, next(run, x, y, id));
}
