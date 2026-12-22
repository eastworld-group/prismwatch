# Phase 2, for all four workers

**Goal of the phase:** the first playable run. One stage, 4 weapons, 3 enemies, cards, Target Lock (called `focus` in code), x1/x2/x4, winning and losing. It has to be fun before it is pretty.

Read first: `AGENTS.md`, `docs/GDD.md`, `src/contracts/*.ts`, `src/data/*.ts`, `src/sim/run.ts`, then your own task file.

- Edit only the paths your task lists. The four tasks run at the same time in separate worktrees and never share a path.
- The lead owns contracts, data, `src/sim/run.ts`, `src/sim/rng.ts`, `src/game/`, `src/main.ts` and `package.json`. If a contract blocks you, take the closest reading, write it down and tell the lead in your report.
- Do not commit, install packages, or start anything that keeps running after you finish. Never use ports 5178 or 4178.
- If git or python3 stops with an Xcode licence message, ignore it. You do not need them.
- Checks, side by side: `npx tsc --noEmit`, `npx eslint <your paths> --max-warnings 0`, `npx vitest run <your paths>`. In the Codex sandbox vitest needs `--configLoader native --no-cache`.
- Report: what you built, decisions you made where the brief was silent, check results, and what you could not verify.
