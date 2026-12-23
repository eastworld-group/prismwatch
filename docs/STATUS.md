# Status

**The second version is built and live.** It follows what the player said about the first one: no holding, a wider view, a weak robot at the start, a home, and a path to grow along. Why each change was made: `docs/research/v2.md`.

## In the game
- The gun fires by itself. A slide turns it, a tap points it, and it stays where you leave it. Auto-aim is optional and a little weaker
- Small robot, high sky. Missiles fall, smoke, and mark the place where they will land
- Home first: your robot, its Power, 6 parts with 30 levels, and the next step always in sight
- Rusty is weak and taped together. At level 5 he is rebuilt along a path: Missile, Laser or Storm. Each has 2 robots, 10 levels, its own weapons and its own skill. Changing later gives every coin back
- 10 weapons with 20 levels, 18 pieces of gear in 5 tiers that show on the robot, 2 kinds of crate with the odds written on them, merging
- 117 cards, 9 weapon pairs, 3 fusions, 10 stages of 15 waves, 6 bosses, Endless, 10 Ascension levels
- Missions, 41 achievements, a patrol that earns while you are away
- Saves on the device, copy and load as text, sound and music, offline play, Home Screen icon
- Nothing costs money. No ads, no energy, no daily chores

## Last full test (2026-12-23)
- `npm run check`: types, lint, build and 333 unit tests pass
- `npm run shots`: 33 browser tests pass in Chromium and WebKit, here and on the live link. 3 skipped where an engine cannot do them
- A stored copy of the first version still opens once, then the second start is the second version (tried in Chromium and WebKit)
- `npm run bots`: 48 simulated players for each way of playing, from an empty save (lowest / middle / highest)

| | Turns the gun by hand | Auto-aim | Never touches the battle |
|---|---|---|---|
| Wave reached in the first run | 3 / 4 / 6 | 3 / 3 / 6 | 2 / 2 / 3 |
| Stage 1 won in run | 4 / 5 / 6 | 5 / 7 / 10 | 12 / 17 / 26 |
| All 10 stages won in run | 24 / 31 / 38 | 27 / 33 / 39 | 33 of 48 within 60 runs |

- After each of the first 10 runs there was always something to buy

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players do not get tired or distracted

## Good to know
- Progress from the first version is not carried over, only its settings. The old save stays on the device, untouched
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Reviews: `docs/reports/`
