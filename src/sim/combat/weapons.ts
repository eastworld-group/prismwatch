import { TICKS_PER_SECOND, type WeaponDef, type WeaponState } from '../../contracts';
import type { Battle } from '../core/battle';
import { directHit } from './fusions';
import { launchFromRack } from './launch';
import { BEAM_PERIOD, refreshSlow } from './statuses';
import { definitions, seekers, target } from './targeting';

function volley(run: Battle, slot: number, w: WeaponState, def: WeaponDef) {
  const stats = def.ranks[w.rank - 1]!.stats;
  if (w.cooldown > 0) {
    w.cooldown--;
    if (w.cooldown > 0) {
      w.targets.length = 0;
      return;
    }
  }
  const extra = run.build.hooks.get('extra-missiles');
  const count = stats.count! + (def === seekers && extra ? extra.params.count! * extra.copies : 0);
  const radius = stats.splash! * run.build.stats['splash-radius'];
  const e = run.state.enemies;
  let i = target(run, def, undefined, radius);
  if (i < 0) {
    w.cooldown = 0;
    w.targets.length = 0;
    return;
  }
  run.selected.fill(0, 0, e.count);
  for (let j = 0; j < count; j++) {
    if (def === seekers && j > 0) {
      i = target(run, def, run.selected);
      if (i < 0) {
        // More missiles than enemies. Start a fresh pass over the same priority order.
        run.selected.fill(0, 0, e.count);
        i = target(run, def);
      }
    }
    run.selected[i] = 1;
    w.targets[j] = e.id[i]!;
    launchFromRack(run, slot, i, stats.damage!, j);
  }
  w.targets.length = count;
  w.cooldown += stats.cooldown! / run.build.stats['fire-rate'];
}

function beam(run: Battle, slot: number, w: WeaponState, def: WeaponDef) {
  const { tick, enemies: e } = run.state;
  const stats = def.ranks[w.rank - 1]!.stats;
  const laser = def.id === 'lance-laser';
  const split = run.build.hooks.get('laser-split');
  const count = stats.beams! + (laser && split ? split.params.beams! * split.copies : 0);
  const previous = w.targets[0];
  run.selected.fill(0, 0, e.count);
  let j = 0;
  for (; j < count; j++) {
    const i = target(run, def, run.selected);
    if (i < 0) break;
    const id = e.id[i]!;
    run.selected[i] = 1;
    w.targets[j] = id;
    if (laser && j === 0) {
      if (id !== previous) w.ramp *= stats.keep!;
      w.ramp = Math.min(1, w.ramp + 1 / stats.rampTicks!);
    }
    if (!laser) {
      e.cryoSlow[i] = 1 - stats.slow!;
      e.cryoUntil[i] = tick + stats.slowTicks!;
      if (stats.freezeEvery && tick % stats.freezeEvery === 0) e.frozenUntil[i] = tick + stats.freezeTicks!;
      refreshSlow(run, i);
    }
    if (tick % BEAM_PERIOD === 0) {
      run.emit({ tick, kind: 'fire', slot, weapon: w.weapon, target: id });
      const ramp = laser ? 1 + w.ramp * (stats.rampMax! - 1) : 1;
      directHit(run, slot, i, stats.dps! * ramp * BEAM_PERIOD / TICKS_PER_SECOND);
    }
  }
  w.targets.length = j;
  if (!j) w.ramp = 0;
}

export function fireWeapons(run: Battle) {
  const weapons = run.state.weapons;
  for (let slot = 0; slot < weapons.length; slot++) {
    const w = weapons[slot]!;
    const def = definitions.get(w.weapon)!;
    if (def.ranks[w.rank - 1]!.stats.dps) beam(run, slot, w, def);
    else volley(run, slot, w, def);
  }
}
