# Task: simulation core and combat (Codex)

**You may edit:** `src/sim/core/`, `src/sim/combat/`, `src/sim/index.ts`

**Contract:** `src/sim/index.ts` exports `createSim: CreateSim`, and also `createSimWith(draft: Draft): CreateSim`, so tests can pass a stub draft. `createSim` uses `import { draft } from './draft'`. Another worker is writing that module now, so it does not exist in your worktree: test through `createSimWith`, keep that one import in `src/sim/index.ts`, and expect `tsc` to complain about that line only.

**Rules**
- One `step()` is one tick of 1/60 s. In `combat`: apply commands stamped for this tick in `seq` order, spawn, focus, weapons, projectiles, statuses, deaths, base hits, wave end, win or loss. In `draft`, only draft commands apply and the tick does not move. After a win or loss, `step()` does nothing. `send` throws if the stamp is older than the current tick. In a draft, stamps equal to the frozen tick apply at the next `step()`.
- Start: the first loadout weapon is built at rank 1, and only it. Loadout slots fill through cards.
- Waves: `TUNING.waveTicks` each, `STAGES` composition, spawned over `spawnTicks` in a seeded shuffled order at seeded x between 40 and 500, with small groups of swarmers together. The next wave starts on time even if enemies are left. HP = points x `hpPerPoint` x growth per wave and stage (build a table by repeated multiplication), x `eliteWaveHp` for every enemy in an elite wave. Wave ends: if `picksOwed > 0`, end manual focus, call `draft.open(run)` and freeze before the next wave starts.
- Win: wave 15 is over and no enemy is left. Loss: hp reaches 0. Enemies crossing `baseLine` deal `contactDamage` (elites x `ELITE.contactDamage`) and vanish without energy.
- Every weapon aims at lit enemies first. Then: seekers spread a volley over the lowest-health enemies, laser takes the toughest, rocket the densest group (cheap estimate through the grid), cryo the closest to the base. Nothing targets enemies above y = 0.
- Damage = base x `damage` stat x colour stat x focus bonus if lit x shatter and so on, then armour is subtracted per hit, with at least `minHitShare` getting through. For beams, treat armour as a per-hit cut on a hit every 6 ticks, not every tick, and emit their `hit` events at that rate too.
- Focus: see `TUNING.focus`. `focus-bonus` stat multiplies `bonus`, `focus-capacity` multiplies `capacity`. Auto-Lock starts when the meter is full, aims at the enemy with the most health, gives `autoShare` of the bonus, and a finger always overrides it.
- Every behaviour in `HOOKS` and every rank behaviour in `src/data/weapons.ts` works. All three fusions work. Chain effects (explosions, jumps, free missiles) must not trigger each other endlessly: one level deep.
- `fire-rate` shortens cooldowns: cooldown / stat. Fractions carry over, so small bonuses count.
- Past `maxProjectiles`, extra shots add their damage to the newest shot. Past `maxEnemies`, hold spawns back until there is room.
- Pure and deterministic: ties break by lower id. No allocation in the hot path beyond events. Use a uniform grid for range queries. Swap-remove must not skip or double-process anything.
- `hash()` covers all state that can affect the future: pools up to count, weapons, focus, rng states, build, pending spawns, burning ground, `draft.hash`.
- `result().damageByWeapon`: chain effects count for the weapon that caused them.

**Tests that must exist:** same seed and commands give the same hash stepping one at a time and in batches of 2 and 4; a different seed differs; armour floor; lit targets first; auto-lock override; each hook and fusion does what its card says; energy only from kills; wave ends freeze into a draft and resume; win; loss; caps; a stale command throws. A timing test: 400 enemies and 600 projectiles average under 0.5 ms a step after warm-up (measure in the test file, which may use `performance`).

**Out of scope:** card rules, bots, rendering, bosses, robot skills.
