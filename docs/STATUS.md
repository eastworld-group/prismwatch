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
- Reviews: Codex read the rules, a Claude subagent read Codex's drawings. See `docs/reports/v8-review.md`
- Simulated careers from an empty save, 6 players with 6 different types: all 30 stages won in run 157 to 292. Longest streak without a new best wave: 5 to 15 runs. Before the types were evened out on late stages, Blade never finished and Rocket was stuck for 43 runs
- The other six types were measured stage by stage, not over a whole career
- All twelve types were evened out with simulated runs on the stages where each tier is worn

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players buy a good upgrade every time and do not get tired

## Known limits, best next steps
- Stage 30 took one simulated player 37 tries, stage 11 another one 32
- Fortress is the fastest type (run 157), Frost the slowest (run 292). With one player each, luck is part of that
- A full run has 16 stops and collects about 28 cards. An earlier version of this page called that 28 choices, which was wrong

## Good to know
- Progress from older versions carries over. An old save stays on the device, untouched
- With the game open in two tabs, one continued run can pay out twice, and a price can change between tabs
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Items and paths: `docs/ITEMS.md`. Reviews: `docs/reports/`
