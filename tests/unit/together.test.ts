import { expect, it } from 'vitest';
import { FIELD_W, PROJECTILE_KINDS, SLOTS, type Save } from '../../src/contracts';
import { ITEMS, itemKey, STAGES } from '../../src/data';
import { runConfig } from '../../src/meta/config';
import { newSave } from '../../src/meta/save';
import { createBattle } from '../../src/sim/core/battle';
import { addEnemy, stub } from '../../src/sim/core/fixtures';
import { hash } from '../../src/sim/core/hash';
import { step } from '../../src/sim/core/step';

const guns = ITEMS.filter(i => i.slot === 'gun'), kindOf = (k: number) => PROJECTILE_KINDS[k]!;
/** A Mythic weapon with its full set against a crowd that stands still. */
function fight(gun: (typeof guns)[number], ticks: number) {
  const s = newSave(), worn = Object.fromEntries(SLOTS.map(slot => [slot, itemKey(slot === 'gun' ? gun.kind : `${gun.set}-${slot}`, 9)])) as Save['worn'];
  const run = createBattle(runConfig({ ...s, stagesWon: STAGES.map(d => d.id), worn }, { stage: 1, seed: 7, endless: false }), stub);
  run.empty = run.quiet = true;
  for (let i = 0; i < 24; i++) addEnemy(run, 45 + i % 8 * 64, 140 + Math.floor(i / 8) * 90, 1e7);
  const sizes: { kind: string; size: number }[] = [];
  let most = 0;
  for (let t = 0; t < ticks; t++) {
    step(run);
    const p = run.state.projectiles;
    for (let i = 0; i < p.count; i++) {
      if (!Number.isFinite(p.x[i]! + p.y[i]! + p.damage[i]! + p.size[i]!)) throw new Error(`${gun.kind}: a shot lost its place at tick ${t}`);
      if (p.size[i]) sizes.push({ kind: kindOf(p.kind[i]!), size: p.size[i]! });
    }
    most = Math.max(most, p.count);
  }
  return { run, sizes, most };
}

it.each(guns)('power, quirk and full set of $kind work together', gun => {
  const { run, sizes, most } = fight(gun, 900), e = run.state.enemies;
  // Either somebody is hurt, or nobody is left.
  expect(e.count === 0 || [...e.hp.slice(0, e.count)].some((hp, i) => hp < e.maxHp[i]!)).toBe(true);
  for (let i = 0; i < e.count; i++) expect(Number.isFinite(e.hp[i]! + e.x[i]! + e.y[i]!)).toBe(true);
  // A share of the pool stays free, so nothing the player fires is lost.
  expect(most).toBeLessThan(run.state.projectiles.capacity);
  // The size of a rock, blade or sound is its whole width, for powers and quirks alike.
  for (const { kind, size } of sizes) if (kind === 'boulder' || kind === 'blade') { expect(size).toBeGreaterThan(9); expect(size).toBeLessThan(FIELD_W); }
});
it('gives the same battle twice', () => {
  for (const gun of guns.slice(0, 7)) expect(hash(fight(gun, 200).run)).toBe(hash(fight(gun, 200).run));
});
