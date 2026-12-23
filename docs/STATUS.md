# Status

**The third version is built and live.** It answers what the player said about the second one: upgrades should be a plan, not a guess, and what is bought should be seen. Why each change was made: `docs/research/audit-v3.md` and `docs/research/characters-v3.md`.

## In the game
- One robot, Rusty, made of scrap. Coins buy everything: 4 repairs, then one of 3 paths (Missile, Laser, Blade), then one of 2 robots, one of 2 main guns and one of 2 purposes. 24 builds, 6 final machines, one tree that shows all of it
- What is bought shows on the robot: main gun, carried weapons, purpose, gear. Every robot moves in its own way
- A calm home: the robot, the one upgrade the coins are best spent on, and Play. Everything else is under Upgrades and Rewards
- Cards name the weapon they improve, what it is good for, and the numbers before and after. A tap on a weapon makes it the Focus, and every later choice has a card for it
- 6 guns for the city wall on 4 pads, 20 levels each
- 10 stages of 15 waves, each with its own sky and its own boss, and a small boss halfway. Then Endless and 10 Ascension levels
- A run left in the middle can be continued, even after the game was closed
- Three soundtracks on one dark theme
- Missions, 41 achievements, a patrol, crates, merging, a guide. Offline play, saves on the device, copy and load as text
- Nothing costs money. No ads, no energy, no daily chores

## Last full test (2026-12-23)
- `npm run check`: types, lint, build and 596 unit tests pass
- `npm run shots`: 41 browser tests in Chromium and WebKit. 3 skipped where an engine cannot do them
- Reviews: Codex read Claude's code (14 findings), Claude read Codex's (8 findings). 21 fixed. See `docs/reports/v3-review.md`
- `npm run bots`: 24 simulated players for each way of playing, from an empty save (lowest / middle / highest)

| | By hand, x1 | By hand, x2 | By hand, x4 | Auto-aim, x1 |
|---|---|---|---|---|
| Stage 1 won in run | 4 / 5 / 6 | 4 / 6 / 6 | 6 / 7 / 8 | 4 / 6 / 7 |
| All 10 stages won in run | 24 / 30 / 35 | 26 / 32 / 36 | 28 / 32 / 40 | 24 / 31 / 38 |

- Average runs to finish at x1: Missile 31.9, Laser 27.5, Blade 30.9
- After each of the first 10 runs there was always something to buy

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players do not get tired or distracted

## Good to know
- Progress from the second version carries over. Storm became Blade. The old save stays on the device, untouched
- An open copy of the game shows a new version on the second start
- With the game open in two tabs, one continued run can pay out twice, and a price can change between tabs
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Reviews: `docs/reports/`
