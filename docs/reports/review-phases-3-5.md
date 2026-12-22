# Phases 3 to 5 cross-review

## A Claude agent reviewed Codex's battle rules
8 defects found, all fixed, each with a test in `src/sim/core/regressions.test.ts` that failed on the old code. The largest: some cards did not work as their text said, repair enemies could heal a boss, and crowds could create 258,000 events in one tick (now under 1,000). More than 1,500 random runs gave no broken numbers and no mismatched fingerprints.

## Codex reviewed Claude's saves, session, picture and offline code
10 findings, all fixed: an old tab could overwrite newer progress, refused storage looked like success, damaged imports could wipe a save, Auto-Lock could be lost at a wave break, a new version could be stored half old and half new, battles went on while the phone had taken the graphics away, effects could play twice, a failed robot left pictures behind, and copying a save failed on some letters.

## Codex reviewed the menus and the fixes above
12 findings. 11 fixed, with tests for the save, pay, loadout, settings and robot loading ones. Without a test of their own: menu music, tips after a reset, and pausing when the player leaves during loading.
- **Rejected:** two tabs that save in the same instant can lose one change. A hidden tab pauses its battle, and every save reads the newest one in the same step before writing. A shared lock would make every save asynchronous for a case one player cannot realistically reach.

## Not reviewed by a second model
Sound, the robots' drawings, card and pair balance (measured by bots only), and the fixes for the last 12 findings.
