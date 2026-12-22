# Task: nine weapons, robot skills and new behaviours (sim)

**You own:** `src/sim/combat/**`, `src/data/weapons.ts`, `src/data/traits.ts` (new, export `TRAITS: Readonly<Record<WeaponId, readonly TraitDef[]>>`). Add its export line to `src/data/index.ts`. Do not touch `src/sim/core` or enemies and bosses: another worker is there now. If you need a call added to `step.ts`, export the function and list it in your report. Exception: you may add private fields to `src/sim/core/battle.ts` in one block marked `// weapons`.

1. **Convert combat to `weaponStats`** everywhere, and make every stat in `p3-common.md` work for every weapon where it makes sense.
2. **Five new weapons**, 4 ranks each, rank 1 worth about 14 damage a second unless control or defence. New behaviour at ranks 2 and 4.
   - **Scorch Jet** (red): short cone of flame, 330 units, aimed at the nearest enemy, sets targets burning. Fills `targets` with everyone in the cone.
   - **Rail Driver** (green): instant shot along a line through everything, high damage, 100-tick cooldown. Emits `arc` with `rail: true` from gun to the edge of the field.
   - **Arc Coil** (green): lightning from the gun to an enemy, then jumps. Emits one `arc` per jump.
   - **Gravity Charge** (blue): lobs a `charge` at the biggest crowd. It opens a `pull` patch for 90 ticks that drags enemies in, then bursts.
   - **Shield Pylon** (blue): adds to `state.barrier`. When the barrier breaks it blasts everything within 220 units of the gun. The core worker subtracts damage through a function you export: `absorb(run, amount, x): number` returns what is left and emits `barrier`.
3. **Fusions** stay as they are, but draw: emit `arc` for magenta jumps.
4. **Traits**: for each of the 9 weapons, levels 5, 10, 15, 20 with options A and B: 72 in all. Every option must visibly change behaviour, not just damage. A and B should suit different builds. Start from section 4 of `docs/reports/progression-codex.md`. Names are original, texts under 60 characters, plain words.
5. **Hooks** from `HOOKS` (all of the Phase 3 list), with these params. Cards and modules supply the numbers:
   `lock-echo {ticks}` the cone stays lit after release · `reserve-rack {missiles, damage, cooldown}` releasing Lock fires missiles · `conductive {share, targets}` explosions jump · `emergency-weld {heal}` first base hit of a wave repairs · `spare-heart {hp}` survive one lethal hit · `counterweight {missiles, damage, cooldown}` a base hit fires missiles · `pressure-valve {damage, every}` a full Lock meter pulses · `salvage {every, energy}` · `blackout {every, ticks}` every N kills stun all · `undertow {pull}` impacts pull · `ice-shards {count, damage}` frozen deaths fire shards · `thermal-debt {damage}` thawing hurts · `deep-crater {share}` blasts echo · `hot-swap {ticks}` laser keeps its ramp after a kill · `hunter {every, damage}` every N kills launch a drone · `opening-salvo {missiles, damage}` at every wave start.
   Export `onWaveStart(run)` and `onBaseHit(run)` for the core worker to call.
6. **Skills**: command `skill` works in combat when `state.skill.cooldown` is 0. Numbers come from `run.skill.params` (see `src/data/robots.ts`, `skillOf`). `skill-rate` shortens the cooldown. All 6 skills. `drone` projectiles live until they hit. Export `useSkill(run)` and `tickSkill(run)`.

**Speed:** 400 enemies and 600 projectiles must average under 0.5 ms a step. Print the measurement in a test.

**Done when:** `npx vitest run src/sim src/data`, `npx eslint src/sim src/data` and `npx tsc --noEmit` pass, with at least one test for each new weapon, each skill and each new hook, and one test that loops over all 72 traits and shows each changes a hash or total damage in a fixed fight.
