import type { Command } from '../../contracts';
import { TUNING } from '../../data';
import type { Battle } from '../core/battle';

const { gun, focus } = TUNING;

function stop(run: Battle) {
  const { focus: f, tick, enemies } = run.state;
  if (!f.active) return;
  f.active = f.byAuto = false;
  enemies.lit.fill(0, 0, enemies.count);
  run.emit({ tick, kind: 'focus', state: 'end' });
}

export function releaseFinger(run: Battle) {
  run.fingerDown = false;
  if (!run.state.focus.byAuto) stop(run);
}

export function focusCommand(run: Battle, c: Command) {
  const f = run.state.focus;
  switch (c.kind) {
    case 'focus-start':
      run.fingerDown = true;
      f.byAuto = false;
      f.x = c.x;
      f.y = c.y;
      break;
    case 'focus-aim':
      if (run.fingerDown) {
        f.x = c.x;
        f.y = c.y;
      }
      break;
    case 'focus-end':
      releaseFinger(run);
      break;
    case 'auto-focus':
      f.auto = c.enabled;
      if (!f.auto && f.byAuto) stop(run);
  }
}

function aimAtStrongest(run: Battle): boolean {
  const { enemies: e, focus: f } = run.state;
  let best = -1;
  for (let i = 0; i < e.count; i++) {
    if (e.y[i]! < 0 || e.hp[i]! <= 0) continue;
    if (best < 0 || e.hp[i]! > e.hp[best]! || (e.hp[i] === e.hp[best] && e.id[i]! < e.id[best]!)) best = i;
  }
  if (best < 0) return false;
  f.x = e.x[best]!;
  f.y = e.y[best]!;
  return true;
}

export function updateFocus(run: Battle) {
  const { focus: f, enemies: e, tick } = run.state;
  if (run.depleted && f.light >= f.capacity * focus.restartShare) run.depleted = false;
  const manual = run.fingerDown && !run.depleted && f.light > 0;
  if (!run.fingerDown && f.auto && (f.byAuto || f.light >= f.capacity)) {
    // Once started, Auto-Lock spends its charge even through gaps in a wave.
    if (aimAtStrongest(run)) f.byAuto = true;
  }
  if (!f.active && (manual || f.byAuto)) {
    f.active = true;
    run.emit({ tick, kind: 'focus', state: 'start' });
  }
  if (!f.active) {
    e.lit.fill(0, 0, e.count);
    if (f.light < f.capacity) {
      f.light = Math.min(f.capacity, f.light + focus.refillPerTick);
      if (f.light === f.capacity) run.emit({ tick, kind: 'focus', state: 'ready' });
    }
    return;
  }

  const ax = f.x - gun.x, ay = f.y - gun.y;
  const threshold = (ax * ax + ay * ay) * focus.halfAngleCos * focus.halfAngleCos;
  for (let i = 0; i < e.count; i++) {
    const dx = e.x[i]! - gun.x, dy = e.y[i]! - gun.y;
    const dot = ax * dx + ay * dy;
    e.lit[i] = Number(e.y[i]! >= 0 && dot > 0 && dot * dot >= threshold * (dx * dx + dy * dy));
  }
  f.light = Math.max(0, f.light - 1);
}

// The last unit of charge still lights targets for a full tick of damage.
export function finishFocus(run: Battle) {
  if (run.state.focus.active && run.state.focus.light === 0) {
    run.depleted = true;
    stop(run);
  }
}
