# Status

**The seventh version: every run has a plan, and a lost run still counts.**

## New in this version
- After wave 1 the player picks a plan for the run: a family of cards, or a trade such as Glass cannon or Big gun
- Five guests, others at other waves in every run: mechanic, dealer, wreck, copier, smith. The bar at the top shows who comes
- The boss remembers: 35% of the damage stays until the stage is won, up to 60% of its health
- The last boss fights alone, and a fight that cannot be won ends sooner
- Nothing hangs in the air for good, and hits on the city grow with the stage. Before, a player who killed one machine could still beat stage 28
- All 30 stages and their bosses measured again, one by one

## Decided for the next version
The look moves to the rocket age of the 1930s: Rusty as a person-sized flyer with a rocket pack in a Deco city. The names Rusty and Prismwatch stay. See `docs/research/rocket-age.md`

## Already there
- Six items to wear in seven tiers, three of a kind merge. Rusty grows through a road of 1, 3, 6, 12 and 24 forms
- 30 stages in 3 chapters, a choice of two roads inside a run, 30 bosses, three stars a stage, 10 Ascension levels, a partner robot, city wall guns, missions, patrol, chests, three soundtracks, Endless
- The robot does everything in a battle. The game is choosing upgrades with a plan
- Runs can be continued. Offline play. Nothing costs money, no ads, no energy, no daily chores

## Last full test (2026-12-24)
- `npm run check`: types, lint, build and 436 unit tests, with the speed test on its own
- `npm run shots`: 81 browser tests in Chromium and WebKit. 3 skipped where an engine cannot do them
- Reviews: Codex read the rules, a Claude subagent read Codex's screens. 16 of 17 findings fixed. See `docs/reports/v7-review.md`
- Simulated careers from an empty save, 6 players: all 30 stages won in run 201 to 299. That is 10 to 15 hours at x2 and 7 to 10 at x4, with an estimate for time in menus. Stages 15 to 17 and 26 to 30 were smoothed a little afterwards, the last two after the final career
- Longest streak without a new best wave: 8 to 18 runs, the two longest on stage 30. Before: 12 to 28
- Each plan forced in 36 runs: wins between 3% and 25%. With so few runs, differences below about 15 points mean little
- Endless ends after 12 to 23 minutes at x1

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players buy a good upgrade every time and do not get tired

## Known limits, best next steps
- Stage 30 can still take 20 tries
- The slowest simulated player needs 1.5 times as long as the fastest. Before: twice
- A full run has 16 stops and collects about 28 cards. An earlier version of this page called that 28 choices, which was wrong

## Good to know
- Progress from older versions carries over. An old save stays on the device, untouched
- With the game open in two tabs, one continued run can pay out twice, and a price can change between tabs
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Items and paths: `docs/ITEMS.md`. Reviews: `docs/reports/`
