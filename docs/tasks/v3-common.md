# Version 3: read this first

Prismwatch is a portrait, one-thumb missile defense game. Read `AGENTS.md`, then `docs/GDD.md` (partly out of date: this file wins), then your task.

## What version 3 changes
- One starting robot, Rusty. Nothing "levels up" by itself: the player earns coins and buys named things on a road (`src/data/paths.ts`). In code the number of things bought is still called `level`.
- 1 to 5 is Rusty. Then the player buys a path: missile, laser or blade. Purchase 11 is a fork: which of the path's two robots it becomes. 16 rebuilds the main gun, 18 picks a purpose, 20 is the final machine. `PATH_AT` holds every number. `RunConfig.robotLevel` is 1 to 20.
- The city wall has four pads for guns the player buys: `src/data/turrets.ts`.
- Every stage has its own boss, and four new bosses each have a rule no other boss has. Halfway through a stage a smaller boss comes by.
- Contracts in `src/contracts/` are final. If something in them blocks you, choose the smallest workable reading and say so in your report. Do not edit them, except where your task allows it.

## The state you start from
- The branch does not compile everywhere yet, because the contracts moved first. Fix the errors in your own files. Expect errors in files that belong to others (`src/ui/` is the lead's), and never "fix" those.
- Others work at the same time in other worktrees. Stay inside your files, and keep edits to shared files (`battle.ts`, `step.ts`, `create.ts`, `scene.ts`, `atlas.ts`) small and local, so merges are easy.

## Style
Match the code around you: short, plain, comments only for reasons. No dead code, no options nobody asked for. All text the player sees is short plain English. Do not commit, push or install.

## Report
Under 250 words: what works, how you checked it (commands and results), what you did not check, what the lead must connect.
