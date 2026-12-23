# Task: wall guns in the sim
Your files: new `src/sim/combat/turrets.ts` and `turrets.test.ts`, `src/data/turrets.ts`, plus small hooks in `src/sim/core/battle.ts`, `step.ts`, `create.ts`, `src/sim/build.ts`, `src/sim/combat/state.ts`, `launch.ts`, `projectiles.ts`.

`RunConfig.turrets` lists what stands on the wall. Build `state.turrets` from it (`TurretState`: muzzle from `TURRET.pads`, cooldown, where it points, what it hits). Each fires on its own, never where the player aims:
- `missile-rack`: homing missiles at the lowest enemies, one each.
- `chatter-gun`: straight slugs at the nearest enemy, aimed ahead of it (the maths is in `aim.ts`; share it, do not copy it).
- `cold-lamp`: a steady light on the lowest enemies that slows and hurts a little. `targets` holds them.
- `spark-pole`: lightning with jumps. Use the arc code and event that exist.
- `repair-crane`: heals the city, never above full. `barrier` gives a barrier at the start of a wave, sharing `state.barrier` with Shield Pylon and Bulwark correctly.
- `scrap-mortar`: a lobbed shot into the thickest crowd, a blast, then fire on the ground.

Strength: `stats` with the steps up to the level, times `1 + TURRET.power * (level - 1)`, times `1 + TURRET.robotShare * (build damage - 1)`, times the `turret-power` stat, which starts at 1. Fire rate cards do not count. Turrets only fight in combat, skip dead and off-screen enemies, work against bosses, and never fill boss marks. Kills give energy as usual. Damage counts in `RunResult.damageByTurret`, not `damageByWeapon`. A run must stay deterministic and hashed: add turret state to the hash.
Reuse the existing pools and events. A projectile must know it came from a turret: find the smallest honest way (negative `source` values are already used for secondary shots, look first).
Goal for balance: one level 1 turret adds roughly 6 to 10% to a new robot's damage, four level 20 turrets about 35% to a finished one.
Tests: each turret alone does its job, each step changes what its text says, a pad position is respected, determinism, damage accounting, the crane never overheals, no effect without turrets (same hash as before for a run with an empty list).
Check: types and tests of your files, `npx eslint` on them.
