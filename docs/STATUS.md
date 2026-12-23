# Status

**The sixth version is built and live.** Rusty now wears six items, and he grows through a road of paths: 1, 3, 6, 12, 24 forms. Every form is drawn, and Rusty stays Rusty in all of them.

## New in this version
- Six places to wear items, tiers D, C, B, A, S, SS and SSS. Three of the same item merge into the next tier
- Rusty evolves when all six items reach a tier. Scrap, a path (Missile, Laser, Blade), a robot (Rook or Hive, Juno or Isla, Nix or Bram), a side path, Steel, a final build with its own name, then Blazing and Prism. Every choice shows what it grows into and can be changed for coins
- The first run is lost gently, the first real weapon comes after run 2, and stage 1 is won around run 3. The step from stage 1 to stage 2 was 18 times harder before
- One find of every run goes to the place that is furthest behind, so no evolution waits for luck
- A partner robot fights beside Rusty from about run 15
- Three pages: Rusty, Home, Rewards. Home shows one suggestion, never two
- Endless starts at the furthest stage won and ends after about 12 to 20 minutes at x1
- A game left open updates itself in the menu, never in a battle

## Already there
- 30 stages in 3 chapters, a choice of two roads inside a run, 30 bosses, three stars a stage, 10 Ascension levels, city wall guns, missions, patrol, chests, three soundtracks
- The robot does everything in a battle. The game is choosing upgrades with a plan
- Runs can be continued. Offline play. Nothing costs money, no ads, no energy, no daily chores

## Last full test (2026-12-24)
- `npm run check`: types, lint, build and 927 unit tests, with the speed test on its own
- `npm run shots`: 81 browser tests in Chromium and WebKit. 3 skipped where an engine cannot do them
- Self-update of an open game, tried by hand in Chromium: about 5 seconds in the menu, the save stays, nothing happens in a battle
- Reviews: Codex read Claude's rules, Claude read Codex's menus and drawings. See `docs/reports/v6-review.md`
- Simulated careers from an empty save with the final values, 3 players: all 30 stages won in run 135, 220 and 267. That is 7.5, 12 and 15 hours at x2, and 5, 8 and 10 at x4, with an estimate for time in menus. 12 more players with nearly the same values needed 10 to 15 hours at x2
- Longest streak without a new best wave with the final values: 12, 20 and 28 runs

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players buy a good upgrade every time and do not get tired

## Known limits, best next steps
- Hard stages can take 20 tries or more, most often between stage 20 and 28
- The time to finish depends on luck: the slowest simulated player needed twice as long as the fastest
- A full run is about 28 card choices. That is many

## Good to know
- Progress from older versions carries over. An old save stays on the device, untouched
- With the game open in two tabs, one continued run can pay out twice, and a price can change between tabs
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Items and paths: `docs/ITEMS.md`. Reviews: `docs/reports/`
