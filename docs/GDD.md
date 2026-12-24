# Prismwatch: game design, sixth version

*Version 6 rebuilds how the robot grows. Before, he levelled up and then turned into another robot out of nowhere. Now he wears six items, merges them, and evolves along a road the player chooses: 1, 3, 6, 12, 24 forms. The full rules are in `docs/ITEMS.md`. In battle the robot still fights by himself, and choosing upgrades is the game.*

**The promise.** You are Rusty, a mechanic with a dented rocket bottle on a rope, in a city of the 1930s that never was. Every run makes his gear visibly better, until he is a rocket ace with a flying machine of the kind *you* chose. He never turns into somebody else.

## The loop
1. **Home.** Three things: Rusty, the one thing to do next, and a big Play button. Three buttons below: Rusty (items, crew, wall), Home, Rewards (chests, goals). A dot means something new or a reward to take, never just that something can be bought.
2. **Run.** Missiles and machines fall on the city. Rusty fights by itself. Kills give Energy, Energy gives card picks at the end of a wave. Every wave survived gives at least one card, so whoever falls behind still gets choices. At most three at once: the rest waits for the next wave, and nothing is lost before the boss. Waves are 20 s, the boss is wave 15.
3. **Lose or win**, get coins, items and chests. Never nothing. One find of every run goes to the place that is furthest behind.
4. **Merge, wear, raise, evolve.** One big button always suggests the next step. See it on the robot. Go again.

A run can be left in the middle, also by closing the page, and goes on later. A lost run starts again at wave 1. A won stage stays won.

## Rusty fights, the player decides
- **Nothing in a battle asks for a hand.** The robot turns its gun, stops boss attacks, fires its Power Shot and uses its skill. A tap on the skill uses it early, and that is all a finger can do. No text ever tells the player to aim or to time something.
- What the gun points at takes 25% more damage from everything. The other weapons aim for themselves.
- **Power Shot**: charges by itself and grows with the robot. It goes to bombs first, then to where it hits the most. Every third one is golden: stronger, and it gives charge back. Its form follows the path: a blast, a beam or a cut.
- **Threats** give it something to do: bombs, couriers that carry a prize, and beacons that make others faster.
- **Bosses** show marks before an attack, and the robot fills them.

## Upgrades: seven families
The strategy is in the picks. Every card shows one big word, its own picture and one short sentence, and nearly every card has a colour. The pictures are rendered with depth, material and light, in the setting of their family. Rare cards have a gold frame. No two cards share word, picture and weapon, and a level-up shows a different number than the cards of the same weapon.

| Family | With 3 cards | With 6 cards |
|---|---|---|
| Fire | Shots burn, and burning machines leave a fire behind | Huge fires, and more damage to what burns |
| Ice | Freezes a crowd now and then | Freezes more, more often |
| Shock | Lightning strikes on its own | More and stronger lightning |
| Blast | A bomb falls on the biggest crowd | Three bombs, more often |
| Swarm | Extra missiles fly out on their own | Twice as many, faster |
| Force | The first hit takes a share of a machine's health | A bigger share, and weak machines fall at once |
| City | A shield every wave | A bigger one that pushes back |

- The dots on a card show how far a family is, and the third and sixth card open with a banner. Started families come back more often in the next choices, so a plan can be followed.
- A higher weapon rank counts for the colour of that weapon.
- Every family can reach six cards with every robot, also with Scrap Rusty.
- A fixed amount on a card never falls below its share of what the weapons do, so an early card is still worth something at the end (`COMBAT.flatSeconds`).

## The field: wide, with things falling through it
The field is still 540 x 960 units, but everything on it is about 30% smaller, so there is far more sky. **Warheads and darts** fall at a slant with long smoke trails, speed up on the way down, and blow a crater into the city if nobody stops them. Shot down high up, they burst harmlessly. Machines (scouts, hulks...) come between them.

## Rusty: one start, 24 endings
**Rusty** is the only start: a dented brass steam robot with a rope-tied rocket, a red scarf and a popgun. After two runs the player chooses a path and gets the first real weapon. All six items at tier C, B, A, S, SS and SSS make him evolve, and at three of these steps he asks one question.

| Path | Job | Suit | Main gun, backpack, third weapon |
|---|---|---|---|
| Missile | Crowds | Rook | Seeker Missiles, Siege Rocket, Arc Coil |
| | | Hive | Seeker Missiles, Arc Coil, Gravity Charge |
| Laser | One tough target | Juno | Lance Laser, Scorch Jet, Cryo Beam |
| | | Isla | Lance Laser, Cryo Beam, Arc Coil |
| Blade | Lines, up close | Nix | Buzz Blade, Gravity Charge, Rail Driver |
| | | Bram | Buzz Blade, Scorch Jet, Shield Pylon |

**The weapon item decides how he fights**, from the first tier on. Twelve weapons are won from bosses and can be swapped for free. Each stands for one of **twelve types**: Rocket, Boulder, Swarm, Lightning, Laser, Fire, Prism, Frost, Blade, Gravity, Saw or Fortress. See `ITEMS.md`.

The third weapon comes with a weapon of tier S. The side path adds a small weapon of another path. The six suits were measured against each other at every tier (`EVEN` in `src/data/items.ts`): the choice is about taste, not about the right answer.

## Wall guns
Six guns stand on four places on the city wall. They fire on their own and never fill boss marks. Each has 20 marks and a new ability and look at 5, 10, 15 and 20. A place opens at the start and after stages 1, 3 and 5. One new gun adds about 8% to a robot's damage, four finished ones about a third: help, not a replacement for a plan.

## The campaign
30 stages in 3 chapters. Each win leaves a **trophy**: a bonus for good, worked out from the stages won, so it cannot be lost.

| Chapter | Stages | What is new |
|---|---|---|
| 1. The City | 1 to 10 | A new boss every stage |
| 2. The Wastes | 11 to 20 | One **twist** a stage: Rush, Horde, Plated, Elites, No repairs, Bombs, Fast repair, Fury, Boss pack, Brood. The map says which colours do well against it |
| 3. The Foundry | 21 to 30 | Two twists at once |

After chapter 1 the player chooses **a colour**. Every run then starts with a card of it, and with two after chapter 2. It can be changed at any time, for nothing. This is the plan before the run: the twist asks a question, the colour is the answer.

A card adds its share on top of everything bought. +25% is a quarter more in stage 1 and in stage 30, so picks never stop to matter.

## Bosses
**A boss remembers.** 35% of the damage done to the last boss of a stage stays until the stage is won, up to 60% of its health. The results and the map show it, so a lost run still moves something. When the last boss lands, the leftover crowd pulls back and it fights alone.

Ten bosses, and a smaller one halfway through every stage that pays a rare card. In the first chapter each stage has its own. They come back in the later chapters, where the rules of the place make them different fights. The first six teach marks. The last four each bend one rule: marks that move and open in turn (Shuttlewight), a mark that counts half filled (Ladlejack), aiming in a mirror and finding the real pane (Twinpane), and holding still or coming back (The Hollow Crown).

## Six items
Weapon (damage), backpack (fire rate), armour (city health), core (energy and skill), helmet (Power Shot) and glove (repair). Coins raise the place, up to level 60, with an ability at 5, 15, 25, 40 and 55. Items have seven tiers: D, C, B, A, S, SS, SSS. **Any 3 of one place and tier merge** into the next. Armour, core, helmet and glove come in six sets with a bonus at 2 and 4 pieces, and four pieces of another set build its helper, a small flying robot that fights beside Rusty.

**Chests** come from milestones (waves 3, 7, 11 and 15 of every stage, once), from missions, or for coins. The odds are on screen and get better after every 5 stages won. A Prime chest holds a great item at least every 10th time. There is nothing to buy with money, no energy, no ads, no daily chores.

## In a run
- Cards: ranks for your weapons, stats, behaviours, fusions of two colours. The three cards of a choice do three different kinds of thing where possible, and every choice holds at least one card for a weapon you have. Without a real weapon there are no Epic or Legendary cards.
- **A plan** after wave 1, from the third run on: one of three. A family plan brings many more cards of one colour and +12% damage for each. A trade changes the whole run for a price, such as Glass cannon or Fortress.
- **Guests** come after two of the waves, others in every run: the mechanic (a gift), the dealer (strong things for city health), the wreck (a gamble), the copier (one of your cards twice more) and the smith (a weapon up two ranks). The bar at the top shows who comes and when. A full run has 16 stops and collects about 28 cards.
- Colours still mix: red + green, green + blue, red + blue, each a fusion that changes every hit.

## Stage stars
Three on every stage: win, win with 6 cards of one colour, which completes it, win with the city at full health. They can come from different runs. Each pays coins once, and all three a Prime crate. The second asks for a plan: a simulated player who does not plan for it has it in about half of the wins, one who does in nearly all.

## What opens when
Items: at once. Chests: run 1. Path and first weapon: after run 2. Missions: run 4. Helpers that fly beside Rusty: run 15. Wall guns: stage 2. Patrol (coins while away, up to 8 h, then it waits): stage 1. Endless: stage 3. Your colour: stage 10. Ascension: stage 30. Whoever cleared an Ascension level when the campaign had ten stages keeps it.

## Balance goals (bots check them)
| | Goal |
|---|---|
| First run, sensible player | Reaches wave 4 to 7, then falls |
| After every run in the first 10 | At least one upgrade can be bought |
| Path chosen | After run 2 |
| Stage 1 won | Run 2 to 5, with the first real weapon |
| First evolution (Tin) | Run 6 to 12 |
| Final form (Golden) | Run 55 to 100 |
| The six suits | Equally strong at every tier, within about a quarter |
| A plan against random picks | At least three times the wins |
| The seven families | Each wins about as often as the others, with no family that is a trap and none that is always best |
| Campaign beaten | Run 160 to 330: 13 hours or more at x2, 9 or more at x4 |
| Longest streak of losses with no new best wave | About 10 for the middle player, and never a wall: a try that got past wave 3 and lost gives more damage on that stage until it is won: 5% after one, 45% after five, 140% after ten, at most 480% after twenty |

## Rules that do not bend
- Nothing hangs in the air for good. Cold and pushes lose their grip on a machine they have already held back for long.
- Hits on the city grow with the stage, as the city does. A run that kills nothing ends around wave 4 to 7 everywhere.
- The sim is pure, seeded and stepped at 60 ticks a second. Same seed and commands, same run on every engine.
- No card is offered that does nothing for the current build.
- Colour is always paired with a shape: red triangle, green square, blue circle. Item tiers are also written as letters.
- At most 8 ticks a frame. Past that the game slows down. It never freezes.
- Nothing to buy, no ads, no energy, no daily chores. Nothing copied from another game.
