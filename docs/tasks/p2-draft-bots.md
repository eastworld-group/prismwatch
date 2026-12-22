# Task: cards and bots (Codex)

**You may edit:** `src/sim/draft/`, `tools/bots/`

**Contract:** `src/sim/draft/index.ts` exports `draft: Draft` from `src/sim/run.ts`. Another worker is writing `createSim` in `src/sim/index.ts` now, so it does not exist in your worktree. Unit-test the draft with a hand-made `Run`. In `tools/bots`, take `CreateSim` as a parameter everywhere and import the real one only in `tools/bots/run.ts` and `tools/bots/worker.ts`. Expect `tsc` to complain about those imports only.

**Card rules**
- Level cost: `energyFirstLevel + energyPerLevel x level`. Energy = points x `energyPerPoint` x `energy` stat. Several levels can come from one kill.
- An offer has `TUNING.offers` different cards, weighted by `weight`, from cards that would change something now: `needs` met, `maxCopies` not reached, not banned, build cards only for loadout weapons not built yet, rank cards only below rank 4, colour cards only for colours with a built weapon.
- While a loadout weapon is not built yet, at least one offer builds one, and the first draft of a run has two such cards if possible.
- As soon as two colours each have a rank 3 weapon, that fusion is in the next offer, guaranteed, and in every offer after it until taken or banned. `needs.colours` on a fusion card means rank 3 in both.
- Reroll never repeats a card from the offer it replaces (unless too few valid cards are left). Ban removes a card for the run and fills its place. One of each per run. Skip repairs `skipRepair`.
- If fewer than 3 valid cards exist, offer what there is. If none, count it as a skip and go on.
- Effects: `build` adds a `WeaponState` at rank 1, `rank` raises it, `fusion` adds to `state.fusions` and emits `fusion`, `stat` adds to the multiplier, `behaviour` counts copies in `build.hooks`. `repair` also raises `maxHp` and `hp` at once. `focus-capacity` also raises `focus.capacity` and fills the added part.
- `createBuild` applies the robot's passive and `config.modifiers` (keys are `StatId`s, amounts are added).

**Bots:** `npm run bots -- --runs 1000 --stage 1` plays the same seeds with four bots and prints a table and writes `docs/reports/bots-latest.md`.
- `random`: random card, no focus. `sensible`: builds weapons early, then ranks and fusions, then the best-valued card, no focus. `sensible-auto`: the same with Auto-Lock. `focus`: the same cards as sensible, and aims manually with human limits: re-aims at most every 15 ticks, at the cone that covers the most health, and saves charge for elites or crowds.
- Show for each: win rate with a 95% interval, average wave reached, average base health left on wins, picks per run, wave of the first fusion, damage share by weapon. Also pick rate and win rate by card for `random`, and any run that throws, passes 60,000 ticks or shows a number that is not finite.
- `--hp <x>` multiplies enemy health by changing a copy of the tuning if the sim allows it. If it does not, leave the flag out and say so.
- Spread runs over worker threads, leaving 2 processor cores free. 1,000 seeds x 4 bots should take about a minute. `worker.ts` must run under `tsx`. Results must not depend on the number of threads.

**Tests that must exist:** every offer rule above, over many seeds; fusion guarantee; reroll and ban; several drafts owed in a row; several levels from one kill; the same seed gives the same offers; bots work with a small fake sim.

**Out of scope:** combat, rendering, changing balance numbers. Say in your report which numbers look wrong.
