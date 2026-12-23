# Status

**The eighth version: Rusty is a brass steam robot with a rocket pack, and he becomes one of twelve types.**

## New in this version
- Rusty drawn from scratch: thick outlines, glowing goggles, red scarf, hat, coat and a fire in his chest. Steampunk body, space-age gear of the 1950s. Style guide: `docs/design/steam/STYLE.md`
- Six suits with seven tiers of weapon, backpack, armour, core, helmet and glove. Every tier shows on him
- The final build is a type with its own giant weapon and its own way of fighting: Rocket, Boulder, Swarm, Lightning, Laser, Fire, Prism, Frost, Blade, Gravity, Saw, Fortress. See `docs/ITEMS.md`
- Six of them bring the weapon of the backpack to the front as the main gun
- From tier 4 on Rusty has machine wings and hovers over the wall
- Weapons picked in a run are bolted onto him, with a new picture at every rank
- Bosses, enemies, city and menus stay as they were

## Already there
- Six items to wear in seven tiers, three of a kind merge. Rusty grows through a road of 1, 3, 6, 12 and 24 forms
- 30 stages in 3 chapters, a choice of two roads inside a run, 30 bosses, three stars a stage, 10 Ascension levels, a partner robot, city wall guns, missions, patrol, chests, three soundtracks, Endless
- The robot does everything in a battle. The game is choosing upgrades with a plan
- Runs can be continued. Offline play. Nothing costs money, no ads, no energy, no daily chores

## Last full test (2026-12-24)
- `npm run check`: types, lint, build and 958 unit tests, with the speed test on its own
- `npm run shots`: 81 browser tests in Chromium and WebKit. 3 skipped where an engine cannot do them
- Reviews: Codex read the rules, a Claude subagent read Codex's screens. 16 of 17 findings fixed. See `docs/reports/v7-review.md`
- Simulated careers from an empty save, 6 players: all 30 stages won in run 187 to 300. That is 10 to 14 hours at x2 and 6.5 to 9 at x4, with an estimate for time in menus. Big gun and Boss hunter were evened out after that
- Longest streak without a new best wave: 8 to 11 runs for five players, 16 for one, on stage 30. Before: 12 to 28
- Each of the six trade plans forced in 36 or 72 runs: wins between 11% and 19%. With so few runs, differences below about 15 points mean little. The seven family plans were not forced one by one
- Endless ends after 13 to 23 minutes at x1. A run that destroys nothing always loses, by wave 10 at the latest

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
