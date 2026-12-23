# Status

**The fourth version is built and live.** The player said two things about the third: the upgrades did not feel different from each other, and the hands should have nothing to do. Now the robot fights by itself and the game is choosing upgrades, as a plan.

## In the game
- One robot, Rusty, made of scrap. Coins buy everything: 4 repairs, then one of 3 paths (Missile, Laser, Blade), then one of 2 robots, one of 2 main guns and one of 2 purposes. 24 builds, 6 final machines, one tree that shows all of it
- What is bought shows on the robot: main gun, carried weapons, purpose, gear. Every robot moves in its own way
- A calm home: the robot, the one upgrade the coins are best spent on, and Play. Everything else is under Upgrades and Rewards
- The robot does everything in a battle: it turns, fires, stops boss attacks, fires Power Shots at bombs and crowds, and uses its skill
- Cards show one big word, their own picture and one sentence. Seven families: the third card of a colour opens a power, the sixth makes it huge
- Three stars on every stage. The second asks for a plan, the third for a city at full health
- Six parts, each with an ability at levels 5, 15 and 25
- 6 guns for the city wall on 4 pads, 20 levels each
- 10 stages of 15 waves, each with its own sky and its own boss, and a small boss halfway. Then Endless and 10 Ascension levels
- A run left in the middle can be continued, even after the game was closed
- Three soundtracks on one dark theme
- Missions, 41 achievements, a patrol, crates, merging, a guide. Offline play, saves on the device, copy and load as text
- Nothing costs money. No ads, no energy, no daily chores

## Last full test (2026-12-23)
- `npm run check`: types, lint, build and 628 unit tests, with the speed test on its own
- `npm run shots`: 41 browser tests in Chromium and WebKit. 3 skipped where an engine cannot do them. On a computer that was busy with other work, 3 of them ran out of time and passed when run again
- Reviews: Codex read Claude's code, a Claude subagent read Codex's. See `docs/reports/v4-review.md`
- Simulated careers from an empty save, 21 players: stage 1 won in run 1, stage 5 in run 10, all ten stages in about run 25 (middle player)
- In the same situations, cards picked with a plan win 38% of runs, random cards 11%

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
