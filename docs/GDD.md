# Prismwatch: game design, second version

*Rewritten after the player tried the first version: too strong at level 1, no visible progress, holding to aim is tiring, the field is cramped, missiles do not feel like they are falling. They love Archero and Capybara Go. It is a personal game: hooked is good, paying is not possible.*

**The promise.** You own a pathetic robot. The city sends it out anyway. Every run makes it visibly better, until it is a walking arsenal of the kind *you* chose.

## The loop
1. **Home.** Your robot stands in the middle, its six parts around it, each with a price. A big Play button.
2. **Run.** Missiles and machines fall on the city. The gun always fires; you turn it. Kills give Energy, Energy gives card picks at the end of a wave. Waves are 20 s, the boss is wave 15.
3. **Lose or win**, get coins, gear and crates. Never nothing.
4. **Upgrade**: a part, the robot, a weapon, a merge. See it on the robot. Go again.

## Control: turn the gun, nothing else
- Fire is automatic, always. **Nothing is ever held.** Slide a thumb anywhere to turn the gun, like a dial. Lift, and it stays there. Tap a spot to point straight at it.
- The **main gun fires exactly along the aim**. Aiming well is the skill.
- Whatever is inside the narrow cone along the aim is **Locked**: +25% damage from everything.
- The other weapons aim for themselves: Locked enemies first, then whatever lands soonest.
- **Auto-aim** is a switch for lazy moments. It turns slower than a thumb and gives a smaller bonus.
- **Bosses** show marks before an attack. Point at each mark until it fills, and the attack is stopped.

## The field: wide, with things falling through it
The field is still 540 x 960 units, but everything on it is about 30% smaller, so there is far more sky. **Warheads and darts** fall at a slant with long smoke trails, speed up on the way down, and blow a crater into the city if nobody stops them. Shot down high up, they burst harmlessly. Machines (scouts, hulks...) come between them.

## The robot
**Rusty**, the starter: a bucket head, odd legs and a popgun. No skill. Levels 1 to 5. At 5 the player **chooses a path**, and Rusty is rebuilt:

| Path | Job | Main gun, then weapons at 3 and 6 | Robots (second at level 6) |
|---|---|---|---|
| Missile | Crowds | Seeker Missiles, Siege Rocket, Gravity Charge | Rook, Hive |
| Laser | One tough target | Lance Laser, Cryo Beam, Scorch Jet | Juno, Isla |
| Storm | Lines and defence | Rail Driver, Arc Coil, Shield Pylon | Bram, Nix |

A path has 10 levels, shared by its two robots. The whole road is visible from the start: skill at 2, weapon at 3, look at 4, side slot at 5, second robot and weapon at 6, look at 7, side slot at 8, final form at 10. Side slots carry weapons of other opened paths. Other paths cost coins to open. Every level refunds in full.

## Six parts, and gear
Barrel (damage), Loader (fire rate), Plating (city health), Generator (energy and skill), Optics (Locked damage), Toolkit (repair). Each part has 30 levels **that stay with the slot**, and wears one piece of gear. Gear has 3 families a slot and 5 tiers: Common, Good, Rare, Epic, Legendary. From Rare a piece has a perk that changes how a run plays, and a stronger one at Legendary. **Any 3 pieces of one slot and tier merge** into the next tier. Gear shows on the robot in the tier's colour, at home and in battle.

**Crates** come from milestones (waves 3, 7, 11 and 15 of every stage, once), from missions, or for coins. The odds are on screen. A Prime crate holds an Epic at least every 10th time. There is nothing to buy with money, no energy, no ads, no daily chores.

## In a run
- Cards: ranks for your weapons, stats, behaviours, fusions of two colours. Every choice holds at least one card for a weapon you have. Rusty gets no Epic or Legendary cards.
- **The mechanic** comes after wave 5: a free gift. **The dealer** comes after wave 10: strong things for a piece of your health.
- Colours still mix: red + green, green + blue, red + blue, each a fusion that changes every hit.

## What opens when
Parts and robot levels: at once. Crates: run 1. Missions: run 2. Paths: Rusty level 5 (run 4 to 6). Weapons: with the path. Patrol (coins while away, up to 8 h, then it waits): stage 1. Endless: stage 3. Ascension: stage 10.

## Balance goals (bots check them)
| | Goal |
|---|---|
| First run, sensible player | Reaches wave 3 to 6, then falls |
| After every run in the first 10 | At least one upgrade can be bought |
| Path chosen | Run 4 to 6 |
| Stage 1 won | Run 4 to 8 |
| Campaign beaten | Run 30 to 45, about the same on every path |
| Longest streak of losses with no new best wave | About 6 for the middle player |

## Rules that do not bend
- The sim is pure, seeded and stepped at 60 ticks a second. Same seed and commands, same run on every engine.
- No card is offered that does nothing for the current build.
- Colour is always paired with a shape: red triangle, green square, blue circle. Gear tiers are also named and have 1 to 5 pips.
- At most 8 ticks a frame. Past that the game slows down. It never freezes.
- Nothing to buy, no ads, no energy, no daily chores. Nothing copied from another game.
