# Task: pick up a run where it stopped
Your files: `src/game/**`, new `src/meta/run.ts` with tests. Not `src/main.ts` or `src/ui/`: the lead connects them.
Today, closing the page loses the run. The sim is deterministic, so a run is its config plus its commands.
- `src/meta/run.ts`: `storeRun(box, run)`, `loadRun(box): StoredRun | null`, `clearRun(box)`. `StoredRun = { build: string; config: RunConfig; commands: readonly Command[]; tick: number; wave: number; hash: number }`. Packed small (an `aim` command every few ticks for 10 minutes must stay well under 1 MB), with the same checksum idea as `src/meta/save.ts`. Anything damaged, or from another build, loads as null. Storage may throw: then nothing is stored and nothing breaks.
- `Session`: records commands. Hands out a snapshot through an optional `onSnapshot` hook at the start of every wave, on every card choice, and when paused (the lead calls pause when the page is hidden). `resume(run)`: builds the sim, replays all commands to `tick` in slices without blocking the page for more than about 12 ms at a time, checks the hash, then waits paused. A hash that does not match returns false and leaves nothing half started. A finished or left run clears it through `onSnapshot(null)`.
- The replay must not play sounds, effects or results.
Tests: resume at random ticks (in a wave, in a card choice, in a boss warning, at x1 and x4) and play on: same hash at the end as an uninterrupted run. Measure how long replaying a full run takes and report it.
Check: types and tests of your files, `npx eslint` on them.
