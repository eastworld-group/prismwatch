# Status

**Phase 1 is approved. Phase 2 is in progress.**

## Works
- `npm run check` (types, lint, unit tests, build, side by side) and `npm run shots` (Chromium at 540x960, WebKit at iPhone size)
- Contracts in `src/contracts/`, pure-sim lint rules with tests, fixed 60-tick clock for x1, x2 and x4
- Live preview: two versions of Rook side by side, and a missile and laser test with hold-to-lock and a frame rate readout
- `npm run deploy`: checks, then publishes to the `gh-pages` branch

## Does not exist yet
- The game. `src/render/skyTest.ts` is a phone check with no waves, cards or losing, and will be replaced
- `npm run bots` (Phase 2)

## Waiting for the human
- Frame rate and game steps from the phone at x1 and x4

## Decided
- **The human picked Robot B** (drawn by Codex) as Rook, 2026-12-23. Robot A is in git history
- Phase 2 uses 4 weapons instead of 3: Seeker Missiles, Lance Laser, Siege Rocket, Cryo Beam. Missiles are the heart of the theme, and this covers all three colours, so every fusion can be tested
- **Theme change by the human, 2026-12-23:** robots and missile defense, close to Galaxy Defense in style, with everything upgradeable. The lighthouse and its Keepers are gone (the two Wicks are in git history). Names, art and screens stay our own
- Design changes and settled disagreements: `docs/GDD.md`. Reviews: `docs/reports/`
- TypeScript is 6.0.3, because typescript-eslint does not support 7 yet
- `npm run shots` needs the graphics chip flags in `playwright.config.ts`. Without them Chromium is about 4 times slower
- No PWA plugin: it brought 4 audit warnings. Offline support is written in Phase 5
- Publishing uses a branch, not GitHub Actions, because the GitHub sign-in lacks the `workflow` permission. To switch: the human runs `gh auth refresh -h github.com -s workflow`, then the lead adds the workflow
- `.claude/settings.json` with allow rules was not created. Only the human should grant those

## On this Mac
- git and python3 stop until the human accepts Xcode's licence (`sudo xcodebuild -license`). Until then, prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`

## Next: Phase 2
Grey-box fun: one stage, 3 turrets, 3 enemies, cards, Focus, x1/x2/x4. The lead owns the scene that connects sim, clock and input.
