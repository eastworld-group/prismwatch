import { ELITE, ENEMIES, TUNING } from '../../data';
import type { Battle } from '../core/battle';
import { splash } from './damage';
import { launchFromRack } from './launch';
import { seekers, target } from './targeting';

function onKill(run: Battle, i: number, source: number) {
  const { enemies: e, fusions } = run.state;
  const x = e.x[i]!, y = e.y[i]!;
  const { hooks, stats } = run.build;
  const scale = stats['splash-radius'];
  if (fusions.includes('yellow')) {
    const yellow = TUNING.fusion.yellow;
    splash(run, source, x, y, yellow.radius * scale, e.maxHp[i]! * yellow.damageShare, 'yellow');
  }
  const blast = hooks.get('lock-blast');
  if (e.lit[i] && blast) {
    splash(run, source, x, y, blast.params.radius! * scale, e.maxHp[i]! * blast.params.share! * blast.copies, 'yellow');
  }
  const free = hooks.get('free-missile');
  if (free) {
    const next = target(run, seekers);
    if (next >= 0) launchFromRack(run, source, next, free.params.damage!, 0, true);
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
    const amount = def.contactDamage * (e.elite[first] ? ELITE.contactDamage : 1);
    state.hp = Math.max(0, state.hp - amount);
    run.emit({ tick: state.tick, kind: 'base-hit', x: e.x[first]!, amount, hp: state.hp });
    run.removeEnemy(first);
    const repulse = run.build.hooks.get('repulse')?.params;
    if (repulse && state.tick >= run.repulseReady) {
      run.repulseReady = state.tick + repulse.cooldown!;
      for (let i = 0; i < e.count; i++) e.y[i]! -= repulse.distance!;
    }
  }
}
