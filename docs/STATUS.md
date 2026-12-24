# Status

**The tenth version: the weapon is everything. Rusty starts bare, finds items, merges three into one better, and wears them. There are no paths any more.** Rules: `docs/ITEMS.md`.

## New in this version
- **A bare start.** Level zero is a frame of rods and rust with a cork popgun. Every item he puts on shows
- **Weapons are items** with seven tiers, D to SSS. Twelve kinds, from bosses and chests. Any three weapons of a tier merge, and the one he taps keeps its kind
- **Six special weapons**: both weapons of a set, tier A or better, become Volcano, Comet, Doomcaller, Stormcaller, Aurora or Stronghold
- **Every item is good at one thing**, in one word, and grows with its tier. Stacking the right words is the strategy
- **Prime chests always hold a weapon**, about one in three of the kind he holds. Odds on screen, never for real money
- Rusty grows for good when he first holds a weapon of a better tier. No questions, no evolution screens
- A colour that is complete is not offered any more, so no card does nothing
- Eight battle faults repaired, and a sign before a boss hits the city. Stages 3 and 4 were tuned again with all others
- Helpers turn, look about and show how they feel

## Already there
- 30 stages in 3 chapters, 30 bosses, three stars a stage, 10 Ascension levels, six small helper robots, city wall guns, missions, patrol, chests, three soundtracks, Endless
- The robot does everything in a battle. The game is choosing upgrades with a plan
- Runs can be continued. Offline play. Nothing costs money, no ads, no energy, no daily chores
- Settings, Your runs: the last 60 runs, stored on the device only. `npx tsx tools/bots/insight.ts` prints which stages, cards and enemies decide simulated runs

## Last full test (2026-12-24)
- `npm run check`: types, lint, build and all unit tests, and the speed test on its own
- Playwright: 122 browser tests passed in Chromium and WebKit, 4 skipped where an engine cannot do them
- Simulated careers from an empty save: `docs/reports/career-human.md`
- Reviews: `docs/reports/v10-review.md`

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players buy a good upgrade every time and do not get tired

## Known limits, best next steps
- Tier SSS is rare: simulated players get their first SSS item between run 103 and 188, some only in Ascension
- Weapons are equally strong only within about a tenth of a stage. Simulated players have one favourite and seldom swap, a person can
- The first start of this version ends a run that was left waiting in version 9. Everything else carries over: the weapon he held keeps its tier, and every other one he had found comes in the same tier

## Good to know
- Progress from older versions carries over. An old save stays on the device, untouched
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Items and merging: `docs/ITEMS.md`. Reviews: `docs/reports/`
