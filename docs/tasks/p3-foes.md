# Task: enemies, bosses, 10 stages, endless (sim)

**You own:** `src/sim/core/**`, `src/sim/foes/**` (new), `src/data/enemies.ts`, `src/data/bosses.ts` (new, export `BOSSES`), `src/data/stages.ts`, `src/data/data.test.ts`. Add export lines to `src/data/index.ts`. Do not touch `src/sim/combat/**`: another worker is there now. Where you need a hook in damage or death code, put your half in `src/sim/foes/` as a small pure function (for example `hitScale(run, i)`, `onEnemyDeath(run, i)`) and list the exact call for the lead.

1. **Five new enemies:** Warden (half its health is a shield that regrows after 3 s unhurt), Splitter (dies into 2 small ones that give no energy), Mender (heals the most hurt enemy in 150 units), Weaver (zigzags; no `Math.sin`, use a triangle wave), Bomber (stops at y 260, fires a `bolt` every 3 s for 5 damage). Points as in `GAME_PLAN.md` Part D or better ones, with a reason.
2. **Elites** drop a core: emit `core`, add 1 to `state.cores` and 1 to `state.picksOwed`.
3. **Six bosses** as data (`BossDef`) with one engine in `src/sim/foes/boss.ts`:
   - Start from section 5 of `docs/reports/progression-codex.md`. Keep our names: Rivetmaw, Spindle Nest, Kilnback, Splitjaw, Hail Cabinet, Siege Parliament.
   - The boss flies in over 90 ticks, hovers at `y`, sways. Cycle: warning, resolve, rest. Emit every boss event in the contract.
   - A mark fills by 1 a tick while the lock cone covers it (use the cone maths in `combat/focus.ts`). **Auto-Lock aims at an unfilled mark during a warning, but fills at half speed.** All marks full: attack stopped, boss stunned 120 ticks and takes 50% more damage, `blocked` goes up, and 60 ticks of Lock charge come back.
   - Under half health: marks swap sides, rests shorten, extra attacks join.
   - `jamTicks` stops one weapon, chosen by `combatRng`. `spawn` calls escorts. `heal` and `shield` are shares of max health.
   - A run at the boss wave continues until the boss or the base dies. Escorts trickle in every 6 s after 40 s, so it cannot stall forever.
   - Aim needed per cycle must fit a 240-tick charge that refills at half speed, and each single attack must be stoppable by a thumb at x1 with 0.4 s of reaction time. Test this arithmetic for every boss in data.
4. **Ten stages**: waves 1 to 14 spend 10 + 4 x wave points, one or two new enemy types arrive at a time, waves 5 and 10 have elites, wave 15 is a boss (stages 1 to 6 each a new one, 7 to 10 harder rematches with escorts). Original city or place names, `look` by theme. Later stages use mixes that ask different questions. Stage 1 stays friendly.
5. **Endless** (`config.endless`): generated waves from `combatRng` with the same budget rule, growth 1.13 a wave, a random boss every 15th, never ends in a win. `STAGES` test must not depend on it.
6. **Ascension 1 to 10**: +8% enemy health each, plus one added rule each (faster elites, shorter warnings, weaker repairs and so on). Data in `src/data/ascension.ts`.
7. **Barrier and hooks:** the weapons worker exports `absorb`, `onWaveStart`, `onBaseHit`, `useSkill` and `tickSkill`. Leave clearly marked `// weapons:` comments in `step.ts` where the lead must call them. Do not fake them.

**Done when:** `npx vitest run src/sim src/data tools`, `npx eslint src/sim src/data` and `npx tsc --noEmit` pass, with a test that fights each boss to its death using simple aiming, and one that proves identical hashes across two runs with a boss.
