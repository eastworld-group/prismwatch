# Task: show what a boss is doing

Read `AGENTS.md`. Bosses of chapters 2 and 3 have traits (`BossTrait` in `src/contracts/content.ts`, `BossState.trait` in `src/contracts/sim.ts`, `boss-trait` and `road` events in `src/contracts/events.ts`). Another worker builds the rules, others draw the bosses. You make the traits readable on a phone, also at x4 speed, without words where a picture does it.

**Edit only:** `src/render/game/bosses.ts`, `src/render/game/scene.ts`, `src/render/game/traits.ts` (new), `src/render/game/rig.ts` (only to add fields to `Pose`: `shut`, `sunk`, `count`), `src/render/game/dev.ts`, `src/render/game/view.test.ts`, `src/audio/mixer.ts` and its test.

- `Pose` gets `shut`, `sunk`, `count` (eased), so a drawing can close its doors. They are 0 by default.
- shell: shut plates or a dull steel tint over the body, and a flash when it opens. plates: a clear shell of glass, sparks when it breaks. countdown: a ring that fills around the boss, with a second part that shows how close it is to being broken; it fizzles or tolls. adapt: the icon-like colour ring of the learned weapon, small, near the health bar. blink: gone in a flicker at the old place, back in a flicker at the new one (the position jumps between two ticks: never slide). descend: chains or light from above and a growing shadow on the city, red when over 0.7. helpers: thin green lines from living machines while it mends, at most 8. brood: a burst where they fall out. engine: heat that grows with lost health. orbit: a short trail.
- `road`: a short, calm wash of the screen in a cool or warm colour, and the name of the road where the wave name appears if there is room. `road-paid`: a small gold burst at the robot.
- Reduced motion (`this.calm`/`still`) must be respected, as the code there does already. Budget: at most 40 extra sprites. No allocation in bulk per frame.
- `dev.ts`: `&trait=shell` and so on shows each state on the test page (document it in the header).
- In `view.test.ts` a placeholder boss may draw fewer than 30 pieces: the drawings come from others, leave that test alone. Add tests for yours.

Run `npx vitest run src/render src/audio --maxWorkers=2`, `npx tsc --noEmit -p .`, `npx eslint src/render src/audio --max-warnings 0`. Report what you built and the test page addresses to look at. Do not commit.
