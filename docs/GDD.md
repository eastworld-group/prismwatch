# Prismwatch: game design

*Theme changed on the human's request at the end of Phase 1: robots and missile defense, no lighthouse. The amount of content and progression grew on their request in Phase 2.*

The sky is full of hostile machines and the last city has one defender left. **You are the robot.** Bolt on lasers, missiles and stranger things, mix their power colours, and upgrade everything.

**How to read this.** This file wins over `GAME_PLAN.md` Part D, whose theme, names and Keepers are replaced here. Its rules, upgrade amounts and phases still hold unless listed under "Changes". Where the older reports say lamp, turret or Keeper, read target lock, weapon or robot. Evidence: `docs/research/` and `docs/reports/critique-*.md`.

**How close to Galaxy Defense?** Same genre and the same kind of fun: a fixed defender at the bottom, swarms from the top, missiles and lasers filling the screen, kills that charge upgrade picks, and big permanent upgrades. Every robot, name, drawing, sound, screen and stage is our own.

## The run

1. Pick a robot and 5 weapons in at least 2 colours. A weapon only appears in a run once its card is taken.
2. 14 waves of 20 seconds, then a boss. Weapons fire on their own.
3. **Target Lock** (called Focus in the code): hold anywhere to sweep the targeting beam. Enemies in it take 60% more damage, and every missile and laser goes for them first. The beam holds 4 seconds of charge and refills in 8. Letting go early keeps what is left.
4. **The robot's skill**: one button, about every 35 seconds.
5. Kills give Energy (called light in the code). Levels gained during a wave are paid out as card picks **when the wave ends**. Elites drop a Core, which makes the next pick rare or better.
6. **The boss** shows marks before every attack. Sweep Target Lock over all of them in time and the attack is cancelled, the boss is stunned and takes 50% more damage. At half health it gains a new attack and mirrors its side.
7. Win or lose, you earn Scrap for permanent upgrades. Nothing is ever lost.

A run takes about 6 minutes at x1. While you hold Target Lock, or a boss warns, the clock drops to x1.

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

## Enemies (8) and bosses (6)

Scout (baseline), Swarmer (fast pack), Hulk (armour), Warden (shield), Splitter (splits in two), Mender (heals), Weaver (zigzags), Bomber (stops and shoots).

Rivetmaw (pistons and jaws), Spindle Nest (hatches swarms), Kilnback (welds itself armour), Splitjaw (two heads sharing power), Hail Cabinet (ices over your weapons), Siege Parliament (three mouths, one final verdict).

**No fight lasts forever.** After 40 seconds a boss stops healing. After 60 it starts hurting the base, a little more each time.

## Upgrade everything

| Layer | What it upgrades | Opens |
|---|---|---|
| In a run | 105 cards, 3 colour fusions, 9 weapon pairs | At once |
| Robots | 6, each with 10 levels and 3 skill upgrades. They **look different** at levels 4, 7 and 10 | Rook first, then after stages 2, 3, 4, 6 and 10 |
| Weapons | 9, each with 20 levels and a choice of trait at 5, 10, 15 and 20 | 4 at the start, then one after each of stages 1 to 5 |
| Orders | Three small goals that pay Scrap. A new one arrives when one is done | Run 2 |
| Base | 40 upgrades in 5 branches | Stage 2 |
| Modules | 24 to find, up to 3 equipped, most with a drawback | Run 5 |
| Mastery | Bronze, silver and gold for every robot and weapon | Run 9 |
| Endless | No last wave. Keeps your best. Pays by how far the campaign has gone | Stage 3 |
| Ascension | 10 harder versions of the whole campaign, each with one new rule | Stage 10 |

**What keeps it fair.** Everything is earned by playing. There is nothing to buy, no timer, no energy limit, no daily chore and no penalty for stopping. Weapon, robot and base upgrades refund in full, so trying things is free. After a loss on the newest stage, damage there rises 10% per loss until it is won.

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
- **Fusion at rank 2 or 3?** Codex wanted rank 2 and the lead chose rank 3. Bots then showed the first fusion arriving too late. **Decision:** rank 2. Codex was right.
- **Whole-number maths in the sim?** Codex wanted fixed-point integers so phone and computer always agree. **Decision:** normal numbers using only + - * / and square root, which agree everywhere in practice. Functions that may differ, such as `sin` and `pow`, are blocked by a lint rule. A state hash compared across Chromium, WebKit and Node checks this in Phase 2. If it fails, switch to integers.

## Balance

All numbers are in `src/data/`. Bots set them, people have not tested them yet.

| Value | Now |
|---|---|
| Wave budget | 10 + 4 x wave, in points |
| Enemy health | 10.5 per point, x1.13 per wave, times the stage's own number (`TUNING.stageHp`) |
| Fusions | Both weapons at rank 2. The earlier rank 3 came too late in the run |
| New player, stage 1 | Random cards win about 2 in 10. Sensible cards win about 8 in 10 |
| Whole campaign | 22 to 30 runs, 26 in the middle, for 40 simulated players. See `docs/reports/career-latest.md` |

## Rules that do not bend

- The sim is pure, seeded and stepped at 60 ticks a second. Speed only changes how many ticks run. Commands carry the tick they apply on.
- At most 8 ticks run per frame. Past that the game slows down. It never freezes.
- No card is offered that does nothing for the current build.
- Colour is always paired with a shape: red triangle, green square, blue circle.
- No ads, purchases, timers, daily chores or loot boxes.
- Nothing copied from another game.
