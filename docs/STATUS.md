# Status

**All 5 phases are built, tested and live.** What is left is a real phone and real ears.

## In the game
- 10 stages with 15 waves each, 6 bosses with attacks you can stop, Endless, 10 Ascension levels
- 6 robots to unlock, each with its own skill, 10 levels and 4 looks
- 9 weapons with 20 levels and permanent traits, 105 cards, 3 colour fusions, 9 weapon pairs
- 40 base upgrades, 24 modules, orders, 37 achievements, mastery
- Saves on the device, copy and load as text, settings, sound and music, offline play, Home Screen icon
- Nothing costs money. There are no ads, timers or daily chores

## Last full test (2026-12-23)
- `npm run check`: types, lint, build and 294 unit tests pass
- `npm run shots`: 21 browser tests pass in Chromium and WebKit, 3 skipped where an engine cannot do them
- `npm run bots`: 1,000 seeds with 4 ways of playing. Stage 1 on a new save: random cards 21.5%, sensible 87.6%, sensible with Auto-Lock 95.2%, expert 99.4%
- `npm run bots -- --career 40`: 40 of 40 beat the campaign, at run 23 / 25 / 28 (min, median, max). Longest losing streak 6
- Endless ends by itself: about wave 90 with everything maxed
- 4 fixed runs give the same fingerprint in Node, Chromium and WebKit
- `npm audit`: 0 known problems

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Bots do not get tired or distracted
- Moving a live player from one version to the next

## Good to know
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Reviews: `docs/reports/`
