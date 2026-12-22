# Phases 3 and 4: what every worker needs

Read `AGENTS.md`, `docs/GDD.md`, then your own task file. `docs/reports/progression-codex.md` and `docs/research/progression.md` are the design sources; where they and your task disagree, your task wins.

**The aim, in the player's words:** a very progressive game, boss fights, lots of upgrades, better robots to unlock, hard to put down, never pay to win. It is a personal, free game: no purchases, timers, energy, streak punishment or loot boxes. "Hard to put down" comes from fast restarts, a goal that is always close, builds that go wild, and visible growth.

## How the parts fit
- `src/contracts/` is final for this round (lead only). `src/sim/build.ts` has `applyEffect`, `createBuild`, `skillOf` and `weaponStats(build, weapon, rank)`. **Never read `WeaponDef.ranks` in combat**: `weaponStats` includes traits, cards and modules.
- An effect `{ kind: 'weapon', weapon, add, mul }` changes any number of one weapon. So one set of weapon stats, understood by the combat code, gives traits, cards and modules their behaviour for free.
- Bosses are ordinary entries in the enemy pool, so weapons hit them. `SimState.boss` holds the warned attack and the marks to aim at.
- Content is data, rules are code. Every number a player might feel is in `src/data/`.

## Weapon stats
| Stat | Meaning |
|---|---|
| `cooldown`, `count`, `damage`, `speed`, `turn` | Shots |
| `splash` | Blast radius. A shot with splash above 0 hurts everything in it |
| `dps`, `beams`, `rampMax`, `rampTicks`, `keep` | Beams |
| `power` | Multiplies all damage of the weapon. Missing means 1. Weapon levels use it |
| `pierce` | A shot or beam carries on through this many more enemies |
| `jumps`, `jumpRange`, `jumpShare` | Lightning jumps. Any weapon can get them |
| `minis`, `miniDamage` | Small missiles released on impact |
| `burnDps`, `burnTicks` | Burning ground after a blast, or burning on the target for beams and cones |
| `slow`, `slowTicks`, `freezeEvery`, `freezeTicks` | Cold |
| `pull` | Units enemies are dragged towards the impact |
| `echo` | Share of a blast that repeats 45 ticks later |
| `mines`, `mineDamage` | Mines left at the impact |
| `cone` | Half angle's cosine for Scorch Jet |
| `barrier`, `barrierMax`, `burst` | Shield Pylon: barrier gained each cooldown, its limit, blast when it breaks |
| `every`, `everyMul` | Each Nth shot is multiplied |
| `execute` | Enemies under this share of health die at once |

## Rules
- Bosses cannot be frozen, pulled, pushed or executed. Slows on them are halved.
- Secondary damage (blasts, jumps, minis, mines) never starts another chain.
- Pools never overflow and never allocate while playing. Extra shots merge their damage into an existing one.
- Same seed and commands must give the same hash. Read only `run.combatRng`.
- Write few, telling tests. Do not restate the code.
- Run your checks on your own files. Other workers' parts may be missing in your worktree: say so, do not fake them.
- Final report, at most 25 lines: what works, decisions you made, what you did not verify, changes you need elsewhere.
