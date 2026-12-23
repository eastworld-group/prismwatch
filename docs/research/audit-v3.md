# Audit 3: does it hook, and what to do next (2026-12-23)

## How this was checked
- **Played by script** on the live link at 393 x 760: 3 runs from an empty save (Auto-aim on, x1 for 25 s, then x4, always the first card), menus at an early, middle and late point, and a wave and a boss on stages 1, 3, 5, 7, 8, 9, 10. Middle and late saves were made up. In the boss shots the city could not die, so their crowds are thicker than normal.
- **Measured** with the real sim: 60 seeds a row, stage 1, no upgrades.
- **Not done:** nobody played by hand, no real phone, and the music was not heard. The audio score rests on the player's words.
- **[I]** = our inference. **(S)** = seen in search results only, page not opened.

## The answers to the player
- **Do you get hooked?** For the first 6 to 10 runs, yes: buy something, see it on the robot, go again. From stage 7 the game repeats itself, and that is where the pull drops.
- **How many bosses?** Six drawn, for ten stages. Stages 7, 8, 9 and 10 reuse the bosses of 2, 3, 4 and 6.
- **Is it endless? Is there a save point?** Ten stages of 15 waves. A loss restarts that stage at wave 1, but coins, gear and levels stay. There is no save inside a run: the pause menu says "An unfinished run pays no coins", and no code restores a run after the page closes. Endless opens after stage 3.
- **Does the background change?** Between stages 1 and 6, yes. Stages 7, 8, 9 and 10 look the same as 1, 3, 5 and 6. Within a stage nothing changes.
- **Why does x2 feel wrong?** See below. It is a real fault, not the player.

## The x2 problem, measured
Average waves cleared in a first run:

| | x1 | x2 | x4 |
|---|---:|---:|---:|
| Thumb, two corrections a second, up to 3 degrees off | 3.35 | 1.95 | 1.65 |
| Auto-aim today | 2.38 | 2.38 | 2.38 |
| Auto-aim that aims ahead of the target | 7.87 | 7.87 | 7.87 |
| Thumb plus a 5 degree assist that aims ahead | 7.37 | 6.62 | not run |

1. **Auto-aim points at where the missile is, not where it will be.** (`steer` in `src/sim/combat/aim.ts`). Popgun slugs take most of a second to arrive, so they pass behind. This is so at every speed; x2 makes it easy to see.
2. **A thumb does not speed up when the game does.** x2 costs the thumb 42% of its waves. With the assist it costs 10%.
3. After a hand turn, Auto-aim waits 150 ticks: 2.5 s at x1, but 1.25 s at x2. It takes the gun back twice as soon.
4. Slowing to x1 when something is low was tried and is **not** the fix: 2.0 to 2.8 waves, and it removes most of the speed.

The bots aim ahead, so the balance reports hide this. Fixing it makes the first run far too easy, so early health must be set again afterwards. Homing and beam guns need less help: the lead was only tested on the Popgun.

## Scorecard
| | /10 | Why |
|---|---:|---|
| First minute | 7 | Clean home, one obvious button, one tip. But many first shots pass behind the target, with no reason shown |
| Core feel | 7 | Smoke, slanted falls, bursts and burning city look good. Popgun is slow: 34 ticks between shots |
| Control | 5 | Good idea, broken by the missing lead and by x2 |
| Build variety | 7 | 117 cards, 9 pairs, 3 fusions, traits. Recipes are not shown before they happen |
| Meta progression | 7 | Always something to buy. Only one road per path, and no choice on it |
| Upgrade clarity | 4 | Parts show before and after. Weapons, robot levels and many cards do not |
| Robots and paths | 6 | Excellent drawings. 7 robots, but path levels are a list, not decisions |
| Bosses | 5 | Strong drawings, clear warning. All 24 attacks ask the same thing: point at a mark that stays put on the boss |
| Stage variety | 4 | Four of ten stages repeat both the sky and the boss |
| Audio | 4 | The player says too cute, twice. Effects are fine. Not heard by us |
| Long-term pull | 5 | After stage 10: Endless, and Ascension, which mostly changes numbers |
| Fairness | 7 | Nothing for sale, losing pays. But an unfinished run is lost, and Power can rise while results fall |

## What the pictures showed
- **First card choice:** "Popgun, rank 1 to 2. A second barrel, taped on." In the data that is twice the damage. The card does not say so.
- **Weapons page:** a button says "Lv 7, 70 coins". What it gives (+6%) is one grey line at the bottom of the page.
- **Paths page, middle point:** the road is a list of names with ticks. "Heavier armour" does not say what the skill gains. Hive is a dark shape with no preview of its skill.
- **Three runs:** wave 6, then 3, then 3, while Power went 10, 16, 18. One sample at x4, but it is how a player at high speed feels: "I bought things and did worse".
- **Results, run 3:** the top says 2 of 15 held, the bar below says 5 / 7. Both are true (the second is the best ever), and it reads as a mistake.
- **Late home:** same room, same pedestal as on day one. Only the robot has changed.
- **Boss fights:** Bombers line up in one row under the boss and hide each other. The attack's name sits on the health bar, so the bar is hard to read.
- **Keep:** the sad face that cheers up at level 3, crates on the wave bar, "You can afford this now", odds written on crates.

## What other games do
| Topic | Finding | Use here |
|---|---|---|
| Boss count | Archero 2's first chapter alone lists [five bosses, and the last grows legs and a second health bar](https://theriagames.com/archero-2/guides/chapter-1-moonlight-forest) | Ten stages need ten bosses, and a small one mid-stage |
| Boss rhythm | Wittle Defender: most chapters have 20 levels, [bosses at 10, 15 and 20](https://theriagames.com/wittle-defender/guides/beginner). Survivor.io: [about minutes 5, 10 and 15](https://simplegameguide.co.uk/how-to-beat-chapter-1-survivor-io) | Ours has one at the very end |
| Losing | Archero 2: ["dying means starting over"](https://theriagames.com/archero-2/guides/beginners) at the start of the chapter | Restarting is normal in this family. Short runs make it bearable [I] |
| Saved runs | Brotato offers [Resume after leaving to the menu](https://brotato.wiki.spellsandguns.com/Progress) | A closed browser tab must not cost a run |
| Branching | BTD6: [five steps in one path, two in another](https://en.wikipedia.org/wiki/Bloons_TD_6). Early Kingdom Rush games: [a split between two final towers](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/KingdomRush) (S) | One clear either-or is easier to love than a big tree [I] |
| New characters | Brotato: most characters come from [challenges, not payment](https://brotato.wiki.spellsandguns.com/Progress) | Unlock robots by a deed |
| Stage change | Kingdom Rush brings [new enemies or a new rule on almost every level](https://www.gamedeveloper.com/design/kingdom-rush---the-wonderful-campaign-level-design) | Each new stage needs one new thing to deal with, not only a new sky |
| Showing potential | Vampire Survivors added [a book of weapon recipes to the pause menu](https://www.destructoid.com/vampire-survivors-patch-0-7-3-quality-of-life-feature-grim-grimoire-secret-novelty-character-peppino/) (S) | The guide the player asked for |
| Pace | A Wittle Defender reviewer: rounds of [four minutes or more with too little to do](https://powerupready.substack.com/p/reviewing-wittle-defender-habbys) | Speed-up is needed, so it must play well |
| Speed | The Tower sells game speed as [long-term research](https://www.mumuplayer.com/blog/the-tower-lab-research-guide.html) (S) | Ours stays free from the start |
| Turn-offs | Archero 2 reviews: [one-hit bosses, ads, repeated tasks](https://apps.apple.com/us/app/archero-2/id6502820653) | Keep them out |

Not found or refused: habby.com/game returned only its name, the Bloons wiki refused, and nothing reliable on speed settings in Habby games or on Capybara Go's inner rules.

## The 12 changes, by effect
1. **Make the gun aim ahead.** *Seen:* the table above. *Change:* Auto-aim leads its target. A hand aim gets a 3 to 5 degree pull to the led point of the nearest enemy, and the hand's hold is counted in real seconds. Then raise early health. *Effort:* M. *Check:* thumb bot at x2 clears at least 85% of its x1 waves, and the first run still ends at wave 3 to 6.
2. **Show what every upgrade does.** *Seen:* weapon rows and cards without numbers. *Change:* every buy button and rank card shows now and next ("1 slug, then 2: twice the damage"), and a tap opens a 3-second loop of it firing at dummies, with the next trait shown greyed. A Guide page lists paths, pairs and fusions, with undiscovered ones as outlines. *Effort:* M. *Check:* a test finds no upgrade without a before and after. The player can say what each of 5 upgrades does.
3. **Four new bosses for stages 7 to 10.** *Seen:* repeats, and 24 attacks with one verb. *Change:* see (c). *Effort:* L. *Check:* ten different bosses in ten stages, each with a verb no other has.
4. **Four new places, and a sky that moves.** *Seen:* identical shots of 1/7, 3/8, 5/9 and 6/10. *Change:* give 7 to 10 their own skyline, and in every stage shift the light at waves 6, 11 and 15. *Effort:* M. *Check:* ten side-by-side shots can be told apart without their names.
5. **Path levels 11 to 15 with a fork.** *Seen:* no decision after choosing a path. *Change:* see (b). *Effort:* M. *Check:* bots win at the same rate, within 10%, on both sides of each fork.
6. **A third robot for each path.** *Change:* see (a). *Effort:* L. *Check:* each is the best choice for at least one stage in bot runs.
7. **Never lose a run to a closed tab.** *Seen:* no restore. *Change:* store the seed and commands at the end of each wave, and offer Continue on the home screen. The replay format already holds both. *Effort:* S. *Check:* close at wave 8, reopen, same state hash.
8. **A small boss at wave 8.** *Seen:* 14 waves with no peak. *Change:* see (d). *Effort:* M. *Check:* runs that end at waves 6 to 8 get no more common, and the player names the moment unprompted.
9. **New music.** *Seen:* "too cute", twice. *Change:* minor key, low pulse and drums, no bells or bouncing melody. Layers join at waves 6 and 11, bosses get their own theme, home is a slower version. *Effort:* M. *Check:* the player picks it over the old one from two unnamed clips.
10. **Make the first three runs climb.** *Seen:* waves 6, 3, 3. *Change:* after change 1, tune stage 1 so a purchase shows at once, and have the results compare with the last run in one line ("Barrel 2 did 110 more damage"). Show this run and best ever as two marks on one bar. *Effort:* S. *Check:* at least 70% of bot careers do better in run 2 than in run 1, and 90% by run 3.
11. **A hangar worth filling.** *Seen:* the home room never changes. *Change:* boss trophies on the wall, all ten robots on stands with the empty ones as outlines and the deed that wins them. The room is rebuilt after stages 3, 6 and 10. *Effort:* M. *Check:* from home, the next big thing is always visible, with a distance to it.
12. **Ascension that changes how you play.** *Seen:* ten levels, mostly percentages. *Change:* rebuild five as rules: two small bosses, marks that move, night with only the aim lit, the dealer comes twice, bosses swap stages. *Effort:* M. *Check:* a player can tell the level from watching 30 seconds.

**Order:** 1, 2, 7, 10 first (they repair what exists), then 9 and 4, then 3 and 8 together, then 5, 6, 11, 12.

## (a) Three new robots
They join by a deed, not a price: beat stage 7 with any robot of that path. Bots reach it at about run 20 to 25. Skill cooldown 35 s, with steps at 4, 7 and 10 like the others.

**Marlow, missile path.** *Silhouette:* thin and very tall, leaning forward under a mortar tube twice its height, like a man carrying a chimney. *Personality:* retired fireworks maker, polite, far too fond of the last bang. *Passive:* blasts hurt 25% more, volleys come 10% slower.
*Skill, Long Fuse:* sticks a lit fuse to every enemy on screen. For 3 s nothing happens, but each kill makes every remaining fuse burst bigger. Then all go off together. *New because:* it is delayed, and the player makes it bigger by shooting well. *Steps:* fuses also on newcomers; bosses take 3 fuses; survivors get a second, half-size fuse.

**Vesper, laser path.** *Silhouette:* a walking lighthouse, wide striped skirt, narrow neck, a turning lamp for a head, tiny feet. *Personality:* has not slept in forty years, speaks softly, notices everything. *Passive:* the aim cone is 20% wider, and enemies stay Locked for half a second after you turn away.
*Skill, Light Line:* the game slows to a quarter for 2 s. Slide a thumb to draw one line across the sky. It burns for 6 s and hurts whatever crosses it. No slide: it draws a level line above the city. *New because:* it is the only skill you place and draw. *Steps:* longer line; it slows what crosses; two lines.

**Mitt, storm path.** *Silhouette:* small round body, one huge catcher's glove for an arm, a coil spinning on its back. *Personality:* sports-mad, shouts "Mine!", sulks if one gets past. *Passive:* the first missile to reach the city in each wave is caught.
*Skill, Return Post:* for 5 s, warheads and darts that reach the city line turn round and fly up as yours, each at the strongest enemy. *New because:* it turns the enemy's attack into yours, where Bram only absorbs it. The best moment to press it is when things look worst. *Steps:* 7 s; returned missiles burst; a full catch of 12 sends one giant missile back.

## (b) Path levels 11 to 15
Costs by today's formula: 1,095, 1,310, 1,545, 1,800 and 2,075, together 7,825 coins. That is about 4 to 8 late runs. All refundable, and **the two forks can be switched at home for free**.

| Level | What it holds |
|---|---|
| 11 | **Fork 1: how the main gun works.** It changes shape on the robot |
| 12 | **Skill charge:** the skill can store two uses |
| 13 | **Workshop look**, and the third weapon starts each run at rank 2 |
| 14 | **Fork 2: what the robot is for** |
| 15 | **Crown form:** a look for each of the four fork pairs (colour and head piece), and the pair's name on the home screen |

| Path | Fork 1 | Fork 2 |
|---|---|---|
| Missile | **Flock:** twice the missiles, each 45% as strong. **Harpoon:** one heavy missile at 3 times the damage that goes through its first target | **Clearer:** every 20 kills fire a free volley. **Siege:** each volley on the same target hits 8% harder, up to 5 times |
| Laser | **Needle:** heats up twice as fast, narrow. **Fan:** three thinner beams, no heating | **Burner:** a kill passes its heat to the nearest enemy. **Freezer:** Locked enemies slow down, and slowed ones cannot heal or shield |
| Storm | **Long Rail:** a shot every 2 s that crosses the whole field. **Rattle:** quick light shots that jump once | **Wall:** city health above 80% adds 20% damage. **Spark:** every hit on the city sends lightning to 8 enemies |

Numbers are starting points for the bots. The rule: each side must be better on some stages and worse on others, and the stage card says which foes come.

## (c) Four new bosses
All keep today's language: orange ring, name, a sound, at least 2 s of warning, x1 during it. Each adds **one new verb**. The contract needs marks that can move, light in order, and keep part of their progress.

**Stage 7, Silkline Junction: Shuttlewight.** A weaver's shuttle as long as a tram, running on overhead rails from edge to edge. *Verb: follow.*
- *Warp Line (warning 3 s):* three bobbins light up left to right as it travels. Fill each while it glows. **Stopped:** the shuttle jams and is stunned. **Missed:** each missed bobbin leaves a thread to the city for 8 s, and warheads slide down it 40% faster. The threads are visible.
- *Tangle (2.5 s):* it throws a net that sinks towards the robot, with the mark on the net. Point at it until it tears. **Missed:** the gun turns at half speed for 4 s.
- *Second phase:* it splits into two half shuttles that cross. Warp Line alternates between them.

**Stage 8, Cinder Basin: Ladlejack.** A three-legged crane carrying a pot of molten metal. *Verb: push back.*
- *Pour (3 s):* the pot tips over the left or right third of the city, and that third glows. The mark is the crank on the other side. Every tick of aim tips the pot back, so **half filled means half the damage**. **Missed:** 24 damage.
- *Slag Bubbles (2 s):* three bubbles float down at different speeds, each with its own mark. Burst them high. **Missed:** 7 damage each.
- *Second phase:* the pot cracks. After each stopped Pour the crack is open for 4 s and hits on it do double damage. After a missed one it seals.

**Stage 9, Mirror Cut: Twinpane.** Two tall mirrors joined by a hinge, with the robot's own reflection inside. *Verb: think in reverse.*
- *Echo Shot (3.5 s):* the reflection copies your gun the other way round, shown as a dotted line. Turn right and it turns left. Bring **the dotted line** onto the mark. **Missed:** 20 damage.
- *Shutter (3 s):* three panes close. One flashes twice with a chime, and its shape stays on the floor below it as a hint. Fill that one. **Missed or wrong:** 4 Weavers come out.
- *Second phase:* one mirror breaks for good. The boss is narrower, shards fall as small targets, and the dotted line starts from the broken edge.
- *Care:* Auto-aim must solve the reversed line too, at its usual half rate.

**Stage 10, Crownfall: The Hollow Crown.** A ring of five towers turning slowly around an empty centre. *Verb: wait, and choose.*
- *Procession (4 s):* five lamps circle the ring and pass one lit gap. Keep the gun **still** on the gap and each lamp goes out as it passes. **Missed:** 5 damage for each lamp left.
- *Descent (6 s):* a gate sinks towards the city with one long mark (90 ticks). Progress stays when you look away, so you can break off to save the city and come back. **Missed:** 28 damage.
- *Second phase:* the crown comes loose and falls as one huge warhead for 15 s, with three marks. Break all three and the bare core takes double damage until the end. If it lands: 35 damage, but the core is still bare. Nobody gets stuck.

## (d) Mid-stage boss, and checkpoints
**Mid-stage boss: yes, at wave 8.** It sits between the mechanic (5) and the dealer (10), where nothing happens now. Use a smaller version of an **earlier** stage's boss with one attack, about 25 s long, and the prize is a free choice of three Rare or better cards. This gives old bosses a second life and teaches marks before wave 15. Stage 1 gets half a Rivetmaw: one arm. Win or lose, the wave ends after 40 s.

**Checkpoint after death: no.** A run is about 5 minutes of waves at x1 plus the boss, and starting weak and ending strong is the game. Coming back at wave 8 after dying would remove the reason to upgrade.

**Two things instead:**
1. **Continue** after closing the page (change 7). This is what "save point" should mean here.
2. **Head Start:** once wave 10 of a stage has been held, that stage may begin at wave 6 with five card picks in a row. Skipped waves pay nothing. Bots need up to 12 tries on stages 4 and 5, so this skips waves the player has already mastered. *Check:* win rate from a Head Start is within 5 points of a full run.

## What we are least sure of
- The bots are not people. The size of the x2 gain needs the player's own thumb.
- The assist may feel like the game is playing itself. Ship it with a strength setting: off, light, strong.
- Echo Shot could confuse. Test it alone before drawing the boss.
