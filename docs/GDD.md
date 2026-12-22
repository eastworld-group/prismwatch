# Prismwatch: game design, locked in Phase 1

*Working title. The theme changed on the human's request at the end of Phase 1: robots and missile defense, no lighthouse.*

The sky is full of hostile machines and the last city has one defender left. **You are the robot.** Bolt on lasers, missiles and stranger things, mix their power colours, and upgrade everything.

**How to read this.** This file wins over `GAME_PLAN.md` Part D, whose theme, names and Keepers are replaced here. Its rules, upgrade amounts and phases still hold unless listed under "Changes". Where the older reports say lamp, turret or Keeper, read target lock, weapon or robot. Evidence: `docs/research/` and `docs/reports/critique-*.md`.

**How close to Galaxy Defense?** Same genre and the same kind of fun: a fixed defender at the bottom, swarms from the top, missiles and lasers filling the screen, kills that charge upgrade picks, and big permanent upgrades. Every robot, name, drawing, sound, screen and stage is our own.

## The run

1. Pick a robot and 5 weapons in at least 2 colours. The screen shows which fusions that loadout can reach.
2. 15 waves of 20 seconds. Weapons fire on their own.
3. **Target Lock** (called Focus in the code): hold anywhere to sweep the targeting beam. Enemies in it take 60% more damage, and every missile and laser goes for them first. The beam holds 4 seconds of charge and refills in 8. Letting go early keeps what is left.
4. Kills give Energy (called light in the code). Levels gained during a wave are paid out as card picks **when the wave ends**.
5. Win or lose, you earn Scrap for permanent upgrades.

Combat takes 5 minutes at x1. With card picks a run is about 6.

## Robots (6)

| Robot | Personality | Passive | Active skill |
|---|---|---|---|
| Rook | Stubborn old siege robot, first unlocked | Target Lock lasts longer | Barrage: missiles across the full width |
| Juno | Reckless racer rebuilt as a gunner | Red weapons ramp up faster | Overdrive: weapons fire at double speed |
| Hive | Quiet drone carrier | Extra missiles per volley | Swarm: 40 drones hunt everything |
| Isla | Calm deep-sea machine | Slows last longer | Deep Freeze: freezes the field |
| Bram | Huge, gentle construction robot | Tougher base | Bulwark: a barrier that reflects shots |
| Nix | An enemy machine that changed sides | Fusions come more often | Eclipse: every hit counts as all 3 colours |

## Weapons (9)

| Colour | Weapon | Job |
|---|---|---|
| Red, heat | Lance Laser | Constant beam, one target, damage ramps up |
| Red | Siege Rocket | Slow, big splash |
| Red | Scorch Jet | Short-range cone, burns |
| Green, kinetic | Seeker Missiles | Homing volleys that hunt weak enemies |
| Green | Rail Driver | Shot that pierces a line |
| Green | Arc Coil | Jumps between close enemies |
| Blue, field | Cryo Beam | Slows, little damage |
| Blue | Gravity Charge | Pulls enemies into a clump |
| Blue | Shield Pylon | Barrier that absorbs hits, then bursts |

Mixes: red + green = yellow, kills explode. Green + blue = cyan, hits pierce and slow. Red + blue = magenta, hits chain.

## Enemies (8, plus 3 bosses)

Scout (baseline), Swarmer (fast pack), Hulk (armour), Warden (shield), Splitter (splits in two), Mender (heals), Weaver (zigzags), Bomber (stops and shoots). Each asks the question its counterpart in the plan asks.

## Upgrade everything

| Layer | What it upgrades |
|---|---|
| Robot | 10 levels each, 3 skill upgrades. The robot **looks different** at levels 4, 7 and 10: heavier armour, bigger launchers |
| Every weapon | 20 levels, with a new trait at 5, 10, 15 and 20. Missiles gain extra warheads, lasers split or bounce |
| Base | 40-node tree: armour, repair, starting Energy, rerolls, a 4th card choice |
| Modules | 24 to find, 3 equipped (the plan's relics) |
| In a run | 80 or more cards, 3 colour fusions, 9 special pairs |

## Changes from the plan, and why

| # | Was | Now | Why |
|---|---|---|---|
| 1 | A full Energy bar pauses the game at once | Picks wait for the end of the wave | 18 pauses in a 75 second x4 run is one every 4 seconds. A pop-up under a held thumb also causes accidental picks, a complaint in another game's reviews. And the old last pick could arrive after the boss |
| 2 | Focus: +30%, fixed 4 s on, 8 s off | +60%, a meter you can spend in parts, and weapons aim at lit enemies | The old version averaged +10% at best, and manual beat Auto-Focus by only 3 points |
| 3 | Cards ignore taps for 400 ms | Also need a finger lift, then a new tap | A 400 ms delay does not stop a held thumb from landing on a card |
| 4 | Weapons have 5 ranks, new behaviour at 3 and 5 | 4 ranks, new behaviour at 2 and 4 | Maxing 5 weapons took 24 cards and a run gives about 17. Now it takes 19 |
| 5 | A Fusion card can appear at rank 3 | It is guaranteed in the next draft, and cards show the partner they lead to | Fusion is the best idea in the game, so luck must not hide it |
| 6 | Any 5 weapons | At least 2 colours | Three reds and two of another colour can still only make one fusion, so the loadout screen says so |
| 7 | Enemy HP x1.12 per wave | x1.10 | Work grew 33 times over a run while 18 damage cards gave about 12 times. Now it grows about 26 times, and new weapons, fusions and Focus fill the gap |
| 8 | Every card is about +15% | New weapon, rank, stat and utility cards are valued apart | A second weapon doubles early damage, about 5 normal cards. Bots set the real numbers |
| 9 | One reroll, one ban | Same, plus a reroll never repeats a card, and "Skip" repairs the base a little | No draft should feel like a waste |
| 10 | x4 is just faster | While you hold Focus, or a boss warns, the clock drops to x1. Can be turned off | A 1 second warning lasts 0.25 s at x4, which nobody can use |
| 11 | "Focus bot clearly better" | At a difficulty where the sensible bot wins 60 to 70%, the Focus bot must win at least 10 points more on the same seeds | "Clearly" could not be tested. At a 98% win rate there is no room to be better |
| 12 | Phone speed measured in Phase 5 | Measured on the human's phone from Phase 1 | Desktop numbers hide phone problems until they are expensive |

## Disagreements, settled

- **Cut the content?** Codex wanted 2 robots, 6 weapons, 30 cards and no relics, because bots cannot test 1.5 million combinations. The plan says to go big, and that is the human's call. **Decision:** keep the full amount, but build it in order and stop at any gate where the game is not fun. Bots test pairs of things, not every combination.
- **Fusion at rank 2 or 3?** Codex wanted rank 2. **Decision:** rank 3, since two weapons reach it in 5 picks. Phase 2 bots report when the first fusion arrives. If it is usually after wave 8, move it to rank 2.
- **Whole-number maths in the sim?** Codex wanted fixed-point integers so phone and computer always agree. **Decision:** normal numbers using only + - * / and square root, which agree everywhere in practice. Functions that may differ, such as `sin` and `pow`, are blocked by a lint rule. A state hash compared across Chromium, WebKit and Node checks this in Phase 2. If it fails, switch to integers.

## Starting numbers

For the Phase 2 bots to correct. They are not measured.

| Value | Start |
|---|---|
| Wave budget | 10 + 4 x wave, in points |
| Enemy HP | 7 per point x 1.10^(wave - 1) x 1.18^(stage - 1), from a table |
| Elite and boss waves | total HP x 1.35 |
| Energy | 1 per point killed. Next level costs 5 + 3 x level |
| Picks before the boss | up to 17, over 14 wave breaks |
| Weapon damage | 14 per second at rank 1 |
| Focus | +60% in the beam, 240 ticks of charge, refills 1 tick every 2. Auto-Focus gives 70% of the bonus |

## Rules that do not bend

- The sim is pure, seeded and stepped at 60 ticks a second. Speed only changes how many ticks run. Commands carry the tick they apply on.
- At most 8 ticks run per frame. Past that the game slows down. It never freezes.
- No card is offered that does nothing for the current build.
- Colour is always paired with a shape: red triangle, green square, blue circle.
- No ads, purchases, timers or loot boxes.
- Nothing copied from another game.
