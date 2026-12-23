import type { Command } from '../../contracts';
import { BOSS, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { damage } from './damage';
import { launchFromRack } from './launch';
import { radiusOf } from './targeting';

const { gun, lock } = TUNING;
const lowestAim = gun.y - 60;
/** The gun turns 80 degrees to each side. This is the tangent. */
const widest = 5.6;

export function aimCommand(run: Battle, c: Command) {
  const { aim, tick } = run.state;
  if (c.kind === 'auto-aim') aim.auto = c.enabled;
  if (c.kind === 'aim') {
    aim.x = Math.round(c.x);
    aim.y = Math.min(lowestAim, Math.round(c.y));
    aim.handUntil = tick + lock.handTicks;
  }
}

function steer(run: Battle) {
  const { aim, enemies: e, boss } = run.state;
  let x = aim.x, y = aim.y;
  const marks = boss?.attack?.marks;
  if (marks) {
    for (let i = 0; i < marks.length; i++) {
      const mark = marks[i]!;
      if (mark.lit >= mark.need) continue;
      x = mark.x;
      y = mark.y;
      break;
    }
  } else {
    let best = -1;
    for (let i = 0; i < e.count; i++) {
      if (e.hp[i]! <= 0 || e.y[i]! < 0) continue;
      // Too low at the side for the gun to reach. Something else can still be saved.
      if (e.y[i]! >= gun.y || Math.abs(e.x[i]! - gun.x) > widest * (gun.y - e.y[i]!)) continue;
      if (best < 0 || e.y[i]! > e.y[best]! || (e.y[i] === e.y[best] && e.id[i]! < e.id[best]!)) best = i;
    }
    if (best >= 0) {
      // The aim point may not lie lower than this, so a low enemy is aimed at through a point further out in its direction.
      const reach = Math.max(1, (gun.y - lowestAim) / (gun.y - e.y[best]!));
      x = gun.x + (e.x[best]! - gun.x) * reach;
      y = gun.y + (e.y[best]! - gun.y) * reach;
    }
  }
  aim.x += (x - aim.x) * lock.autoTurn;
  aim.y = Math.min(lowestAim, aim.y + (y - aim.y) * lock.autoTurn);
}

export function updateAim(run: Battle) {
  const { aim, enemies: e, tick, boss } = run.state;
  const auto = aim.auto && tick >= aim.handUntil;
  if (auto) steer(run);
  const ax = aim.x - gun.x, ay = aim.y - gun.y;
  const length = Math.sqrt(ax * ax + ay * ay);
  const width = lock.halfWidth * run.build.stats['lock-width'];
  const echo = run.build.hooks.get('lock-echo');
  for (let i = 0; i < e.count; i++) {
    const dx = e.x[i]! - gun.x, dy = e.y[i]! - gun.y;
    const dot = dx * ax + dy * ay;
    const inside = dot > 0 && Math.abs(dx * ay - dy * ax) <= width * dot + radiusOf(e, i) * length;
    const visible = e.y[i]! >= 0 && e.hp[i]! > 0;
    if (visible && inside && echo) e.lockUntil[i] = tick + 1 + echo.params.ticks! * echo.copies;
    e.lit[i] = Number(visible && (inside || tick < e.lockUntil[i]!));
  }
  const marks = boss?.attack?.marks;
  if (!marks) return;
  for (let i = 0; i < marks.length; i++) {
    const mark = marks[i]!, dx = mark.x - gun.x, dy = mark.y - gun.y;
    if (dx * ax + dy * ay > 0 && Math.abs(dx * ay - dy * ax) <= mark.radius * length) {
      mark.lit = Math.min(mark.need, mark.lit + (auto ? BOSS.autoFill : 1));
    }
  }
}

export function periodicEffects(run: Battle) {
  const { enemies: e } = run.state;
  const { hooks } = run.build, { progress } = run.combat;
  const rack = hooks.get('reserve-rack');
  if (rack && ++progress.rackTicks >= rack.params.cooldown!) {
    progress.rackTicks = 0;
    let count = 0;
    const locked = run.combat.victims;
    for (let i = 0; i < e.count; i++) if (e.lit[i] && e.hp[i]! > 0) locked[count++] = i;
    if (count) for (let j = 0; j < rack.params.missiles! * rack.copies; j++) {
      launchFromRack(run, 0, locked[j % count]!, rack.params.damage!, j, true);
    }
  }
  const valve = hooks.get('pressure-valve');
  if (valve && ++progress.valveTicks >= valve.params.every!) {
    progress.valveTicks = 0;
    for (let i = 0; i < e.count; i++) {
      if (e.y[i]! >= 0) damage(run, 0, i, valve.params.damage! * valve.copies, true);
    }
  }
}
