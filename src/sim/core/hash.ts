import type { Battle } from './battle';
import type { Enemies, Fires, Shots } from './pools';

// Hashing is requested outside the tick loop. Exclude stale slots, event delivery and scratch buffers.
function live(pool: Enemies | Shots | Fires) {
  return Object.values(pool).map(column =>
    typeof column === 'number' ? column : Array.from(column.subarray(0, pool.count)));
}

export function hash(run: Battle): number {
  const { enemies, projectiles, ground, ...state } = run.state;
  const data = JSON.stringify([
    state, live(enemies), live(projectiles), live(ground as Fires),
    run.build.stats, run.build.flats, [...run.build.hooks], [...run.build.weapons], run.combatRng.state, run.draftRng.state,
    run.nextId, run.shotCount, run.repulseReady,
    run.combat.progress, [...run.combat.progress.struck], [...run.combat.progress.vanished], run.elites, run.bosses, run.blocked, run.bombs, run.perfects, run.powerDamage, run.threatRng.state, run.threatPlan, run.bossClock, run.growth, run.metBoss, run.nested, run.roads, run.bolts,
    run.damage, run.commands, run.cursor, run.plan.slice(run.cursor),
  ]);
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) h = Math.imul(h ^ data.charCodeAt(i), 16777619);
  return run.draft.hash(run, h >>> 0) >>> 0;
}
