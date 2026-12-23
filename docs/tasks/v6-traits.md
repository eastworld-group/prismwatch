# Task: what bosses do all the time

Read `AGENTS.md`, then `BossTrait` in `src/contracts/content.ts`, `BossState.trait` in `src/contracts/sim.ts`, the `boss-trait` event in `src/contracts/events.ts`, `src/data/lateBosses.ts` and `src/sim/foes/boss.ts`.

Build all ten traits in the sim. **Edit only:** `src/sim/foes/bossTraits.ts` (new), `src/sim/foes/bossTraits.test.ts` (new), `src/sim/foes/boss.ts`, `src/sim/combat/damage.ts`, `src/sim/core/battle.ts` (only new state you need), `src/sim/core/hash.ts` (every new piece of state outside `run.state` must be hashed), `src/sim/foes/boss.test.ts`, `warnings.test.ts`, `mini.test.ts`.

Rules
- Small bosses (`mini`) have no traits. Traits start when the boss has arrived (`BOSS.arrival`). A stunned boss pauses its traits, but damage still counts.
- The comments in the contract say what each trait does. More detail: `plates` first grow on arrival and use the enemy's shield, `every` counts from the moment the shield breaks. `brood` uses `escorts`, once per step, also when one hit takes several steps. `blink` jumps to the other side of the middle by up to `reach`, never during a warning, and the marks and the drawing follow `e.x`. After it, movement goes on from there without a slide: set `prevX` too. `descend` moves `y` down over `ticks`, `trait.sunk` is 0 to 1; a stopped attack sends it up at once; the marks move with it, and no warning may put a mark where the gun cannot reach it. It must never touch `TUNING.baseLine`. `shell` never shuts in the middle of a warning, so an attack can always be stopped. `helpers` mend only while the boss lives and only before overtime. `adapt` looks at damage by weapon since the last lesson; what is learned is replaced, never added; with one weapon it still learns it. `countdown` uses `count` and `stopped` (0 to 1), and pauses between two of them for a third of its ticks. A trait's damage to the city times `run.rules.bossDamage`, through the same `hitBase`.
- After overtime (`run.rules.overtime`) plates, mending and the shell stop, so no fight lasts forever.
- All numbers from the trait. No new balance numbers in logic; if one is needed, put it in the `BOSS` object of `src/data/bosses.ts` (you may edit that object).
- Emit `boss-trait` as the contract says. Never per tick.
- Pure and deterministic: no `Math.sin`, `Math.random` or clock. `triangle` in `enemies.ts` gives a smooth loop for `orbit`. Same seed and commands, same hash.
- Keep the marks fair: `src/data/data.test.ts` checks reach with `sway`; `orbit` changes `y` as well.

Tests: one short test per trait that fails if the rule is broken, plus "every boss can be beaten", "same hash twice", "a small boss has no trait". `warnings.test.ts` fails now because bosses hit an 85 health city hard with `fury`: fix the expectation there, not the data. Tests in `src/sim/core` and `src/data` that fail on this branch are the lead's.

Run `npx vitest run src/sim/foes src/sim/combat --maxWorkers=2`, `npx tsc --noEmit -p .` and `npx eslint src/sim --max-warnings 0`. Report what you built, what you were unsure about, and any trait you think is unfair or boring and why. Do not commit.
