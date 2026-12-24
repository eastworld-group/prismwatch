# Status

**The ninth version: the weapon item decides how Rusty fights, and the rules, the difficulty and the speed were audited from top to bottom.**

## New in this version
- **Twelve weapon items**, won from bosses, free to swap, each with its own way of fighting and its own look from the first tier. The tier stays. A rack shows which are missing and which boss holds them
- True numbers on every card, plan and road
- Leftover cards turn into damage for the last boss
- A campaign without walls: 20 simulated players all finish, in run 170 to 327, and wait at most 10 runs for a new best
- Rules repaired: explosions, crane, fast beams, merging, missions, lessons. The whole list: `docs/reports/v9-review.md`
- Home shows after 387 kB instead of 2,287 kB. Nothing is drawn behind menus, pause and cards. Sound survives phone calls
- Continue survives an update as long as the rules stay the same (`REPLAY_VERSION` in `src/meta/run.ts`). Raise that number with every change of rules or balance
- One tab plays at a time, the newest
- Settings, Your runs: the last 60 runs, stored on the device only. `npx tsx tools/bots/insight.ts` prints which stages, cards and enemies decide simulated runs

## Already there
- Six items to wear in seven tiers, three of a kind merge. Rusty grows through a road of 1, 3, 6, 12 and 24 forms
- 30 stages in 3 chapters, a choice of two roads inside a run, 30 bosses, three stars a stage, 10 Ascension levels, six small helper robots, city wall guns, missions, patrol, chests, three soundtracks, Endless
- The robot does everything in a battle. The game is choosing upgrades with a plan
- Runs can be continued. Offline play. Nothing costs money, no ads, no energy, no daily chores

## Last full test (2026-12-24)
- `npm run check`: types, lint, build and 1001 unit tests, and the speed test on its own
- Playwright: 118 browser tests passed in Chromium and WebKit, 4 skipped where an engine cannot do them
- Simulated careers from an empty save: `docs/reports/career-human.md`
- Reviews: `docs/reports/v9-review.md`

## Not tested
- Frame rate, heat and touch on a real iPhone
- How the sound sounds. Only its loudness was measured
- A real person's difficulty. Simulated players buy a good upgrade every time and do not get tired

## Known limits, best next steps
- Blade is the fastest path (about 190 runs), Missile the slowest (about 255). Simulated players never swap weapons, a person can
- Stages 26 to 28 take only a few tries for most, right after the hardest evolutions
- The first start of this version ends a run that was left waiting in version 8. Everything else carries over
- Card statistics cannot tell cause from luck: long runs hold more cards

## Good to know
- Progress from older versions carries over. An old save stays on the device, untouched
- git and python3 on this Mac stop until the human accepts Xcode's licence. Prefix commands with `DEVELOPER_DIR=/Library/Developer/CommandLineTools`
- Publishing uses the `gh-pages` branch, because the GitHub sign-in lacks the `workflow` permission
- How to add content: `docs/ADDING.md`. Design: `docs/GDD.md`. Items and paths: `docs/ITEMS.md`. Reviews: `docs/reports/`
