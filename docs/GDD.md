# Prismwatch: game design, locked in Phase 1

A shattered moon is falling on the last lighthouse. You run its lamp. Build turrets of coloured light, mix their colours, and hold back the dark.

**How to read this.** `GAME_PLAN.md` Part D still holds for everything not listed under "Changes": the pitch, the 6 Keepers, 9 turrets, 8 enemies, the look, and the upgrade amounts. Where the two differ, this file wins. Evidence: `docs/research/` and `docs/reports/critique-*.md`.

## The run

1. Pick a Keeper and 5 turrets in at least 2 colours. The screen shows which fusions that loadout can reach.
2. 15 waves of 20 seconds. Turrets fire on their own.
3. **Focus:** hold anywhere to swing the lamp. Enemies in the beam take 60% more damage, and turrets aim at them first. The lamp holds 4 seconds of light and refills in 8. Letting go early keeps what is left.
4. Kills give Light. Levels gained during a wave are paid out as card picks **when the wave ends**.
5. Win or lose, you earn Glass for permanent upgrades.

Combat takes 5 minutes at x1. With card picks a run is about 6.

## Changes from the plan, and why

| # | Was | Now | Why |
|---|---|---|---|
| 1 | A full Light bar pauses the game at once | Picks wait for the end of the wave | 18 pauses in a 75 second x4 run is one every 4 seconds. A pop-up under a held thumb also causes accidental picks, a complaint in another game's reviews. And the old last pick could arrive after the boss |
| 2 | Focus: +30%, fixed 4 s on, 8 s off | +60%, a meter you can spend in parts, and turrets aim at lit enemies | The old version averaged +10% at best, and manual beat Auto-Focus by only 3 points |
| 3 | Cards ignore taps for 400 ms | Also need a finger lift, then a new tap | A 400 ms delay does not stop a held thumb from landing on a card |
| 4 | Turrets have 5 ranks, new behaviour at 3 and 5 | 4 ranks, new behaviour at 2 and 4 | Maxing 5 turrets took 24 cards and a run gives about 17. Now it takes 19 |
| 5 | A Fusion card can appear at rank 3 | It is guaranteed in the next draft, and cards show the partner they lead to | Fusion is the best idea in the game, so luck must not hide it |
| 6 | Any 5 turrets | At least 2 colours | Three reds and two of another colour can still only make one fusion, so the loadout screen says so |
| 7 | Enemy HP x1.12 per wave | x1.10 | Work grew 33 times over a run while 18 damage cards gave about 12 times. Now it grows about 26 times, and new turrets, fusions and Focus fill the gap |
| 8 | Every card is about +15% | New turret, rank, stat and utility cards are valued apart | A second turret doubles early damage, about 5 normal cards. Bots set the real numbers |
| 9 | One reroll, one ban | Same, plus a reroll never repeats a card, and "Skip" repairs the lighthouse a little | No draft should feel like a waste |
| 10 | x4 is just faster | While you hold Focus, or a boss warns, the clock drops to x1. Can be turned off | A 1 second warning lasts 0.25 s at x4, which nobody can use |
| 11 | "Focus bot clearly better" | At a difficulty where the sensible bot wins 60 to 70%, the Focus bot must win at least 10 points more on the same seeds | "Clearly" could not be tested. At a 98% win rate there is no room to be better |
| 12 | Phone speed measured in Phase 5 | Measured on the human's phone from Phase 1 | Desktop numbers hide phone problems until they are expensive |

## Disagreements, settled

- **Cut the content?** Codex wanted 2 Keepers, 6 turrets, 30 cards and no relics, because bots cannot test 1.5 million combinations. The plan says to go big, and that is the human's call. **Decision:** keep the full amount, but build it in order and stop at any gate where the game is not fun. Bots test pairs of things, not every combination.
- **Fusion at rank 2 or 3?** Codex wanted rank 2. **Decision:** rank 3, since two turrets reach it in 5 picks. Phase 2 bots report when the first fusion arrives. If it is usually after wave 8, move it to rank 2.
- **Whole-number maths in the sim?** Codex wanted fixed-point integers so phone and computer always agree. **Decision:** normal numbers using only + - * / and square root, which agree everywhere in practice. Functions that may differ, such as `sin` and `pow`, are blocked by a lint rule. A state hash compared across Chromium, WebKit and Node checks this in Phase 2. If it fails, switch to integers.

## Starting numbers

For the Phase 2 bots to correct. They are not measured.

| Value | Start |
|---|---|
| Wave budget | 10 + 4 x wave, in points |
| Enemy HP | 7 per point x 1.10^(wave - 1) x 1.18^(stage - 1), from a table |
| Elite and boss waves | total HP x 1.35 |
| Light | 1 per point killed. Next level costs 5 + 3 x level |
| Picks before the boss | up to 17, over 14 wave breaks |
| Turret damage | 14 per second at rank 1 |
| Focus | +60% in the beam, 240 ticks of light, refills 1 tick every 2. Auto-Focus gives 70% of the bonus |

## Rules that do not bend

- The sim is pure, seeded and stepped at 60 ticks a second. Speed only changes how many ticks run. Commands carry the tick they apply on.
- At most 8 ticks run per frame. Past that the game slows down. It never freezes.
- No card is offered that does nothing for the current build.
- Colour is always paired with a shape: red triangle, green square, blue circle.
- No ads, purchases, timers or loot boxes.
- Nothing copied from another game.
