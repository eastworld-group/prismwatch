# Status

**The fifth version is built and live.** A player finished the ten stages of the fourth in about 4 hours and asked for a harder and more rewarding game. A strict look at the whole game found why a loss felt empty: whoever fell behind got no cards, so the run was decided before it began.

## New in this version
- 30 stages in 3 chapters. Chapter 2 gives every stage a twist, chapter 3 gives two at once. Every first win leaves a trophy that lasts
- Every wave survived gives a card, at most three at once. Losing runs now hold 7 to 30 cards instead of 0 to 5
- A lost run says what broke through and which colours to try. Every lost try gives 6% more damage on that stage, until it is won
- After chapter 1 the player chooses a colour that every run starts with
- Rendered cards: depth, metal, glass, light and shadow, each family in its own setting. Rare cards have a gold frame. No two cards share word, picture and weapon
- The seven colours were measured and balanced. Ice won far more than the others
- Late battles are readable: machines above effects, few numbers, a red mark on what is about to land
- Fuller first waves. Parts to level 60, weapons to 40, 47 achievements

## Already there
- One robot, Rusty, made of scrap, 3 paths, 24 builds, 6 final machines. What is bought shows on the robot
- The robot does everything in a battle. The game is choosing upgrades with a plan
- 6 guns for the city wall, three stars a stage, Endless, 10 Ascension levels, missions, patrol, crates, three soundtracks
- Runs can be continued. Offline play. Nothing costs money, no ads, no energy, no daily chores

## Last full test (2026-12-24)
- `npm run check`: types, lint, build and 705 unit tests, with the speed test on its own
- `npm run shots`: 41 browser tests in Chromium and WebKit. 3 skipped where an engine cannot do them
- Reviews: Codex read Claude's code twice, Claude read Codex's. See `docs/reports/v5-review.md`
- Simulated careers from an empty save, 5 players: chapter 1 won in run 43 to 73. Three finished all 30 stages in run 163, 187 and 265: 13 to 19 hours at x2, 9 to 14 at x4, with an estimate for time in menus. The other two were at stage 25 and 26 after 217 and 299 runs. Stages 18, 20 and 30 were made a little easier after that
- Longest streak without a new best wave: 15 to 29 runs. Hard stages are still hard

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players buy the best upgrade every time and do not get tired

## Known limits, best next steps
- Every run has the same rhythm of 15 waves. A choice between two roads (hard with a rare card, or calm) would break it up
- The ten bosses come back in chapters 2 and 3 with harder rules, not as new ones
- A full run is about 28 card choices. That is many

## Good to know
- Progress from the second version carries over. Storm became Blade. The old save stays on the device, untouched
- An open copy of the game shows a new version on the second start
- With the game open in two tabs, one continued run can pay out twice, and a price can change between tabs
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Reviews: `docs/reports/`
