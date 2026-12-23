import type { HurtBy } from '../../contracts';
import { ELITE, ENEMIES, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { strength } from './damage';
import { fused } from './fusions';
import { blast, ignite } from './ground';
import { atLeast, worth } from './power';
import { launch, launchFromRack, salvo } from './launch';
import { absorb, hitGrowth, onBaseHit } from './skills';
import { freeze } from './statuses';
import { seekers, target } from './targeting';
import { alight, WALL } from './state';

/** What to hand to `blast` so that `amount` arrives, whatever strengthens the weapon: this is the machine's own health blowing up. */
const plain = (run: Battle, source: number, amount: number) => amount / strength(run, source);

function onKill(run: Battle, i: number, source: number) {
  const { enemies: e, tick } = run.state;
  const x = e.x[i]!, y = e.y[i]!;
  const { hooks, stats } = run.build;
  const scale = stats['splash-radius'];
  if (fused(run, 'yellow')) {
    const yellow = TUNING.fusion.yellow;
    blast(run, source, x, y, yellow.radius * scale, plain(run, source, e.maxHp[i]! * yellow.damageShare), 'yellow');
  }
  const lock = hooks.get('lock-blast');
  if (e.lit[i] && lock) {
    blast(run, source, x, y, lock.params.radius! * scale, plain(run, source, e.maxHp[i]! * lock.params.share! * lock.copies), 'yellow');
  }
  const shards = hooks.get('ice-shards');
  if (shards && e.frozenUntil[i]! > tick) {
    const next = target(run, seekers);
    if (next >= 0) for (let j = 0; j < shards.params.count! * shards.copies; j++) {
      launch(run, source, 'mini-missile', next, atLeast(run, shards.params.damage!), 1, x, y, true);
    }
  }
  const free = hooks.get('free-missile');
  if (free) {
    const next = target(run, seekers);
    if (next >= 0) launchFromRack(run, source, next, atLeast(run, free.params.damage!), 0, true);
  }
}

export function resolveDeaths(run: Battle) {
  const { state, deaths } = run;
  if (!deaths.count) return;
  const e = state.enemies;
  // A blast can append more victims. Keep all indices stable until the queue is empty.
  for (let j = 0; j < deaths.count; j++) {
    const i = deaths.enemy[j]!;
    const points = e.points[i]!;
    state.kills++;
    const { hooks } = run.build;
    const wall = deaths.source[j]! >= WALL, source = wall ? 0 : deaths.source[j]!;
    if (state.skill?.id === 'overdrive' && state.skill.active) state.skill.active += run.skill!.params.extend!;
    const swap = hooks.get('hot-swap');
    if (swap && !wall && state.weapons[source]!.weapon === 'lance-laser') run.combat.progress.hotUntil = state.tick + swap.params.ticks! * swap.copies;
    const salvage = hooks.get('salvage');
    if (salvage && state.kills % salvage.params.every! === 0) {
      run.draft.gainEnergy(run, salvage.params.energy! * salvage.copies / TUNING.energyPerPoint);
    }
    const blackout = hooks.get('blackout');
    if (blackout && state.kills % blackout.params.every! === 0) {
      for (let k = 0; k < e.count; k++) {
        if (e.hp[k]! > 0 && e.y[k]! >= 0) freeze(run, source, k, blackout.params.ticks!);
      }
    }
    const wild = hooks.get('wildfire')?.params;
    if (wild && alight(run, i) && run.fires.count < wild.most!) ignite(run, 0, e.x[i]!, e.y[i]!, wild.radius! * run.build.stats['splash-radius'], worth(run, wild.share!), wild.ticks!);
    const hunter = hooks.get('hunter');
    if (hunter && state.kills % hunter.params.every! === 0) run.combat.progress.drones++;
    // Only a direct kill launches it, so drones cannot feed themselves. One that is owed waits for the next.
    if (hunter && run.combat.progress.drones && !deaths.secondary[j]) {
      run.combat.progress.drones--;
      salvo(run, hunter.copies, atLeast(run, hunter.params.damage!), true, 1, false, source);
    }
    if (e.elite[i]) run.elites++;
    run.draft.gainEnergy(run, points);
    run.emit({
      tick: state.tick, kind: 'death', id: e.id[i]!, enemy: ENEMIES[e.kind[i]!]!.id,
      x: e.x[i]!, y: e.y[i]!, light: points * TUNING.energyPerPoint * run.build.stats.energy, elite: !!e.elite[i],
    });
    if (!deaths.secondary[j]) onKill(run, i, deaths.source[j]!);
  }
  deaths.count = 0;
  for (let i = e.count - 1; i >= 0; i--) if (e.hp[i]! <= 0) run.removeEnemy(i);
}

/** Takes health from the city and remembers what did it. */
export function hurt(run: Battle, amount: number, by: HurtBy) {
  const s = run.state, taken = Math.min(s.hp, amount);
  s.hp -= taken;
  run.hurtBy[by] = (run.hurtBy[by] ?? 0) + taken;
}

export function baseHits(run: Battle) {
  const { state } = run;
  const e = state.enemies;
  // Repulse may save other enemies on the line, so resolve simultaneous contacts by id.
  while (state.hp > 0) {
    let first = -1;
    for (let i = 0; i < e.count; i++) {
      if (e.y[i]! >= TUNING.baseLine && (first < 0 || e.id[i]! < e.id[first]!)) first = i;
    }
    if (first < 0) break;
    const def = ENEMIES[e.kind[first]!]!;
    const contact = def.contactDamage * (e.elite[first] ? ELITE.contactDamage : 1);
    const x = e.x[first]!, points = e.points[first]!;
    run.removeEnemy(first);
    const amount = absorb(run, contact * hitGrowth(run), x);
    resolveDeaths(run);
    // Stopped by the barrier: as good as shot down, so a shield never costs the player cards.
    if (!amount) { run.draft.gainEnergy(run, points); continue; }
    hurt(run, amount, def.id);
    onBaseHit(run);
    run.emit({ tick: state.tick, kind: 'base-hit', enemy: def.id, x, amount, hp: state.hp });
  }
}
