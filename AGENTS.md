# Prismwatch: rules for every worker

A portrait, one-thumb robot missile defense game for the browser, with roguelite upgrades. Read `docs/GDD.md` first, then your task file. `GAME_PLAN.md` is the full plan.

## Hard rules
- Edit only the paths your task file lists. If you need another file changed, say so in your report.
- `src/contracts/` belongs to the lead. Propose changes in your report.
- `src/sim/`, `src/data/` and `src/contracts/` are pure TypeScript: no Phaser, DOM, clock or `Math.random`, and no `Math` functions that differ between engines (`sin`, `pow`, `exp`...). ESLint enforces this.
- Balance values live in `src/data/`, never inside logic.
- Phaser is version 4.3.0. Read the relevant guide in `node_modules/phaser/skills/` before writing Phaser code. Phaser 3 habits are often wrong.
- Nothing copied from another game. No downloaded assets. Third-party fonts or sounds need a line in `CREDITS.md`.
- Do not install packages, commit, push or deploy. The lead does that.
- Never report a check you did not run.

## Commands
- `npm run check`: types, lint, unit tests and build, side by side, then the speed test alone
- `npm run dev`, `npm run shots` (Playwright), `npm run bots -- --players 30 --bot lazy|random|human`
- `node tools/sheet.mjs src/art/robots/<file>.ts`: render a character sheet
- `node tools/outfits.mjs`: render robots in their gear (see the top of the file)
