# Task: saves, coins, parts, gear, paths. Paths: `src/meta/**`

Implement `Meta`, `MetaInfo`, `MetaAction`, `SaveV2` from the contracts with the data in `src/data/{economy,gear,paths,robots}.ts`. Keep the good parts of today's code: strict checks on import, two alternating copies, changes replayed on top of another tab's newer save, unlocks rebuilt, `saved`, text export.

- **New storage keys** `prismwatch.v2.a` and `.b`. A version 1 save is **left untouched in storage** and only its settings are taken over once, when no version 2 save exists (`autoFocus` becomes `autoAim`). The player asked to start over with a weak robot. Importing version 1 text is refused.
- A new save: Rusty level 1, all parts level 1 with no gear, no coins, no crates.
- `level-robot`: Rusty by `rustyCost`, a path by `pathCost`. `open-path`: first one free at Rusty 5, others `ECONOMY.openPath`; it starts at level 1 and its first robot is in use. Rusty stays pickable.
- Damage from robot levels: `robotLevelEffect(rusty level)` for Rusty, `robotLevelEffect(ECONOMY.robot.pathStart + path level)` for a path.
- Loadout for `runConfig`: Rusty has only the popgun. A path has its weapons opened by level (main gun first), then the chosen side weapons for the open side slots, in order. Side choices are opened weapons of other opened paths. A new side slot fills itself when something fits. Weapon levels and traits apply as today, for the popgun nothing.
- Parts: `perLevel` times (level - 1), plus `perTier` of the worn piece, plus the family's perk (`PERK_TIERS`; the second replaces the first). `now` and `after` in `info.parts` are the whole bonus in the words of the part: "+20%", "+16", "+3".
- **Merging**: any 3 of one slot and tier. The named piece gives the family. The other two come from the most plentiful families, never the worn piece unless it is the named one or nothing else is left, in which case the result is worn. `merge-all` repeats until nothing is left, choosing the worn family, else the most plentiful, and ends by wearing the best.
- **Crates**: `openCrate` uses its own `Rng` seeded from `opened`, so the same save always holds the same. Odds and pity from `CRATES`; every Epic or better resets `sinceEpic`. An empty slot wears its first piece at once.
- **Finishing a run**: coins from `ECONOMY`, plus `result.coins`. Loose gear: 1 piece for every `wavesPerPiece` waves cleared and 1 per elite, Common, with a tenth of them Good. Milestone crates once per stage and wave, never in Endless. A mission done also pays every third time a Salvage crate. Achievements as today with the new counts (`robots`, `pathMax`, `partMax`, `tierMax`, `merges`).
- **Patrol**: from stage 1, `perHour + perStage * stages won` an hour, up to `hours`. Times come in as arguments; a clock set backwards pays nothing and restarts it. The clock starts at the first `claim-patrol` after it opens.
- **Power**: one whole number from everything in `runConfig`'s effects: roughly 10 x damage x fire rate x (1 + a share of health, energy, lock and repair) x weapons. It must go up with every upgrade, wear and merge, and start near 10. `powerAfter(action)` runs the pure action and returns the new number.
- **Next goal**, first that applies: a crate waiting; the path choice; the next milestone crate of the newest stage when the best wave is within 4; the cheapest useful upgrade; the next road step; the stage's boss.
- `refund` gives back every coin and level goes to 1. A refunded path stays open; second robot, weapons and sides that no longer fit drop out of use.

Tests: a first career by hand (loss, crate, part, Rusty to 5, path, side slot), merging cases, crate odds over 20,000 openings and pity, refund returns exactly what was spent, damaged and foreign saves, version 1 left untouched, patrol.
