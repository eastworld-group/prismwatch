# Task: four new bosses and the small boss in the sim
Your files: `src/sim/foes/**`, `src/data/bosses.ts`, `src/data/stages.ts`, their tests, and small hooks in `src/sim/combat/aim.ts` (filling marks) and `src/sim/core/step.ts`.
Read section (c) and (d) in `docs/research/audit-v3.md`. The contract (`BossAttackDef`, `BossState`) keeps the ideas in a simpler form: marks can travel (`to`), open for a part of the warning (`open`), and an attack has a `rule`.

- **Stage 7, `shuttlewight`** (follow): a shuttle on rails, wide sway. *Warp Line*: three marks from left to right, each open for a third of the warning. *Tangle*: one mark on a net that sinks (`to`). Missed: the gun turns at half speed (`tangleTicks`).
- **Stage 8, `ladlejack`** (push back): *Pour*: rule `part`, one big mark; half filled is half the damage. *Slag Bubbles*: three marks sinking at different speeds. Second phase: a stopped Pour stuns it for longer.
- **Stage 9, `twinpane`** (think in reverse): *Echo Shot*: rule `mirror`: the boss copies the gun mirrored left to right around its own middle, so the mirrored aim must reach the mark. *Shutter*: rule `true-one`, three marks, one is real; filling a wrong one does nothing.
- **Stage 10, `hollow-crown`** (wait and choose): *Procession*: several marks that travel past one place, so holding still fills them. *Descent*: one long mark sinking for 6 s, progress stays. Second phase: *Crownfall*, three marks at once for the hardest hit in the game.

Each has 3 attacks and 1 or 2 more below half health, at least 2 s of warning everywhere, and never more than one new idea at a time. Auto-aim must solve all of them at its usual reduced speed (including mirror, open windows and the real one).
Attacks of the six old bosses must behave exactly as before.
- **Small boss**: `mini` on wave 8 of every stage: a boss from an earlier stage (stage 1: `rivetmaw` itself), half the size, only its first attack, much less health, no second phase, the wave goes on around it and does not wait: it leaves after 40 s. `BossState.mini` is true. Killing it pays like an elite core (next card choice is rare or better) and counts as an elite, not a boss.
- Overtime, escort, stun, results and Endless keep working. In Endless, bosses rotate through all ten.
Tests: every rule both ways (stopped and missed), marks moving and closed, Auto-aim beats each attack at least half the time, the small boss appears, leaves and pays, determinism over 20 seeds and all stages, no fight that can never end.
Check: types and tests of your files, `npx eslint` on them.
