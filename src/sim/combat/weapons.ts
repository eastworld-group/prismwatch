import { FIELD_H, FIELD_W, TICKS_PER_SECOND, type WeaponDef, type WeaponState } from '../../contracts';
import { COMBAT, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { isJammed } from '../foes/boss';
import { directHit, trace } from './fusions';
import { aftermath } from './ground';
import { launchFromRack, shotDamage } from './launch';
import { raiseBarrier } from './skills';
import { statsOf, type Stats } from './state';
import { BEAM_PERIOD, chill, setAlight } from './statuses';
import { definitions, seekers, target } from './targeting';

const { gun } = TUNING;
export { absorb, onBaseHit, onWaveStart, tickSkill, useSkill } from './skills';

function strike(run: Battle, slot: number, i: number, amount: number, stats: Stats, bursts = true) {
  const e = run.state.enemies;
  const x = e.x[i]!, y = e.y[i]!;
  directHit(run, slot, i, amount, stats);
  if (bursts) aftermath(run, slot, x, y, i, amount, stats);
}

function instant(run: Battle, slot: number, i: number, stats: Stats, def: WeaponDef) {
  const { tick, enemies: e } = run.state;
  const amount = shotDamage(run, slot, stats, stats.damage!);
  const x = e.x[i]!, y = e.y[i]!;
  run.emit({ tick, kind: 'fire', slot, weapon: def.id, target: e.id[i]! });
  if (def.id === 'arc-coil') {
    run.emit({ tick, kind: 'arc', from: gun, to: { x, y }, colour: def.colour, rail: false });
    strike(run, slot, i, amount, stats);
    return;
  }
  const dx = x - gun.x;
  const dy = x === gun.x && y === gun.y ? -1 : y - gun.y;
  const scale = Math.min(dx ? (dx > 0 ? FIELD_W - gun.x : -gun.x) / dx : Infinity,
    dy ? (dy > 0 ? FIELD_H - gun.y : -gun.y) / dy : Infinity);
  const to = { x: gun.x + scale * dx, y: gun.y + scale * dy };
  run.emit({ tick, kind: 'arc', from: gun, to, colour: def.colour, rail: true });
  const count = trace(run, gun.x, gun.y, dx, dy, e.count, true);
  // Each strike may itself trace a cyan pierce.
  const { rail, line } = run.combat;
  for (let j = 0; j < count; j++) rail[j] = line[j]!;
  for (let j = 0; j < count; j++) {
    const victim = rail[j]!;
    if (e.hp[victim]! > 0) strike(run, slot, victim, amount, stats, j < COMBAT.burstsPerShot);
  }
}

function volley(run: Battle, slot: number, w: WeaponState, def: WeaponDef, stats: Stats, rate: number) {
  w.targets.length = 0;
  if (w.cooldown > 0 && (w.cooldown -= rate) > 0) return;
  if (def.id === 'shield-pylon') {
    raiseBarrier(run, stats.barrier!, stats.barrierMax!);
    w.cooldown += stats.cooldown!;
    return;
  }
  const extra = run.build.hooks.get('extra-missiles');
  const count = stats.count! + (def === seekers && extra ? extra.params.count! * extra.copies : 0);
  const radius = (stats.splash ?? 0) * run.build.stats['splash-radius'];
  const e = run.state.enemies;
  const spread = def === seekers || def.id === 'rail-driver' || def.id === 'arc-coil';
  run.selected.fill(0, 0, e.count);
  for (let j = 0; j < count; j++) {
    let i = target(run, def, spread ? run.selected : undefined, radius);
    if (i < 0 && spread && j) {
      run.selected.fill(0, 0, e.count);
      i = target(run, def);
    }
    if (i < 0) break;
    run.selected[i] = 1;
    w.targets.push(e.id[i]!);
    if (def.id === 'rail-driver' || def.id === 'arc-coil') instant(run, slot, i, stats, def);
    else launchFromRack(run, slot, i, stats.damage!, j);
  }
  w.cooldown = w.targets.length ? w.cooldown + stats.cooldown! : 0;
}

function beamTarget(run: Battle, slot: number, i: number, stats: Stats, fire: boolean, amount: number) {
  run.selected[i] = 1;
  run.state.weapons[slot]!.targets.push(run.state.enemies.id[i]!);
  if (fire) strike(run, slot, i, amount, stats, run.state.weapons[slot]!.targets.length <= COMBAT.burstsPerShot);
  else {
    chill(run, slot, i, stats);
    if (stats.burnDps) setAlight(run, slot, i, stats);
  }
}

function beam(run: Battle, slot: number, w: WeaponState, def: WeaponDef, stats: Stats, rate: number) {
  const { tick, enemies: e } = run.state;
  const laser = def.id === 'lance-laser';
  const split = run.build.hooks.get('laser-split');
  const count = (stats.beams ?? 1) + (laser && split ? split.params.beams! * split.copies : 0);
  const previous = w.targets[0];
  const hot = laser && tick < run.combat.progress.hotUntil;
  run.selected.fill(0, 0, e.count);
  w.targets.length = 0;
  const wait = run.combat.progress.beamWait;
  const fire = wait[slot]! <= 0;
  if (fire) wait[slot]! += BEAM_PERIOD;
  wait[slot]! -= rate;
  for (let j = 0; j < count; j++) {
    const i = target(run, def, run.selected);
    if (i < 0) break;
    const id = e.id[i]!;
    if (laser && j === 0) {
      if (id !== previous && !hot) w.ramp *= Math.min(1, stats.keep!);
      w.ramp = Math.min(1, w.ramp + 1 / stats.rampTicks!);
    }
    const ramp = laser ? 1 + w.ramp * (stats.rampMax! - 1) : 1;
    let amount = stats.dps! * ramp * BEAM_PERIOD / TICKS_PER_SECOND;
    if (fire) {
      run.emit({ tick, kind: 'fire', slot, weapon: w.weapon, target: id });
      amount = shotDamage(run, slot, stats, amount);
    }
    beamTarget(run, slot, i, stats, fire, amount);
    if (!stats.cone) continue;
    const ax = e.x[i]! - gun.x, ay = e.y[i]! - gun.y;
    const threshold = (ax * ax + ay * ay) * stats.cone * stats.cone;
    for (let k = 0; k < e.count; k++) {
      if (run.selected[k] || e.hp[k]! <= 0 || e.y[k]! < 0) continue;
      const dx = e.x[k]! - gun.x, dy = e.y[k]! - gun.y;
      const dot = ax * dx + ay * dy, distance = dx * dx + dy * dy;
      if (distance > def.range * def.range || dot <= 0 || dot * dot < threshold * distance) continue;
      beamTarget(run, slot, k, stats, fire, amount);
    }
  }
  if (!w.targets.length && !hot) w.ramp = 0;
}

export function fireWeapons(run: Battle) {
  const { weapons, skill } = run.state;
  const rate = run.build.stats['fire-rate'] * (skill.id === 'overdrive' && skill.active ? run.skill.params.rate! : 1);
  for (let slot = 0; slot < weapons.length; slot++) {
    if (isJammed(run, slot)) continue;
    const w = weapons[slot]!;
    const def = definitions.get(w.weapon)!;
    const stats = statsOf(run, slot);
    if (stats.dps) beam(run, slot, w, def, stats, rate);
    else volley(run, slot, w, def, stats, rate);
  }
}
