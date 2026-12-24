# Audit and review of version 9

Three audits looked for problems in version 8 (rules, screens and speed, game statistics). After the fixes, Codex reviewed Claude's rules and a Claude subagent reviewed Codex's work.

## What the audits of version 8 found
| Finding | Result |
|---|---|
| Exploding machines dealt a share of their health times every damage bonus, enough to almost kill bosses | Fixed: the share is exact, whatever strengthens Rusty. With a test |
| The repair crane grew with Rusty's damage and made the city immortal | Fixed: its own growth only, at most 3% of the city per repair |
| Merging a worn piece could swap it for a piece of another set and make Rusty weaker | Fixed: a worn piece stays in its set |
| Cards that still waited when the last boss came were lost | Fixed: each becomes 10% damage, and the battle says so |
| Very fast beams lost pulses | Fixed: every pulse that is due is fired and counted |
| The draft offered cards that could not beat what the player had | Fixed |
| Missions asked for mixes that the weapons cannot make, and paid the same on stage 30 as on stage 1 | Fixed |
| Lessons and boss scars helped in Ascension | Fixed: normal game only |
| A path change cost coins, so nobody tried another weapon | Replaced by twelve weapon items, free to swap |
| Stages 11, 12, 22, 27 and 30 were walls, mostly before their boss | Health of the waves and of the bosses set again on 11 stages |
| The game kept drawing behind menus, pause and cards | Fixed: it sleeps there |
| Home waited for the whole battle engine | Fixed: 387 kB instead of 2,287 kB before the first picture |
| An update made a waiting run unusable even when the rules were the same | Fixed: rules have their own version number |
| Home suggestions such as "Merge items" could not be tapped | Fixed |
| The report after a loss showed two signs without names | Fixed |
| "Soundtrack" was covered by its buttons on phones up to 480 px | Fixed, with a test on two sizes and two text sizes |

## Codex on the rules
| Finding | Result |
|---|---|
| Version 8 in an old tab could overwrite the new save and lose weapons | Fixed: the new save has its own place. The old one is copied once and stays untouched. With a test |
| Two tabs that finish at the same moment could overwrite each other | Fixed: only the newest tab plays. The other one goes Home and says why. With a browser test |
| Finishing an old copy of a run deleted a newer run | Fixed |
| `?seed=` in the address switched the double pay check off | Fixed: test pages only |
| After eight more runs an old copy could be paid again | Fixed by the rule of one tab, and the list is 40 long |
| Begun fusion missions disappeared after a weapon swap | Fixed, with a test |
| Choosing a weapon with an empty weapon slot did nothing | Fixed: he takes his best gun. With a test |
| Exploding machines still got some of the bonuses | Fixed, with a test |
| Several pulses in one tick counted as one for "every 10th pulse" | Fixed. **Not changed:** armour is subtracted once from the sum. It only happens at extreme speed and never makes him weaker |
| The crane paid the penalty of dry stages twice | Fixed, with a test |
| A wingmate could get the balance number of the main weapon | Fixed, with a test |
| Under Ascension the report promised a lesson bonus that did not exist | Fixed |

## Claude on Codex's speed, sound, statistics and rack
| Finding | Result |
|---|---|
| One failed download blocked Play until a reload | Fixed: every Play tries again, then offers to reload. With a browser test |
| With full storage, Leave and Continue threw the run away | Fixed: the copy in memory goes on. With a browser test |
| A window change while paused could empty the battlefield | Redraw added. **Not reproduced** in Chromium or WebKit |
| The card picker could stay dimmed after a reroll with the same cards | Fixed: it uses the clock of the page |
| A waiting run blocked updates for as long as the tab was open | Fixed |
| The list of old runs did not make room for the run in progress | Fixed |
| "Delete all progress" stopped halfway with blocked storage | Fixed |
| The weapon rack lost the focus and stayed silent for screen readers | Fixed |

## Small helpers instead of a second Rusty
Codex drew them, the lead wired them in and Codex reviewed the wiring.

| Finding | Result |
|---|---|
| The gun aimed from its resting place, not from where it was | Fixed, with a test |
| Hovering went on with reduced motion | Fixed, with a test |
| The unlock text asked for more pieces than the rules do | Fixed |
| The helper's button lies over the box of Rusty's button | Rejected: only over the empty corner beside his legs, where the player sees the helper |

Second round, faces and moods:

| Finding | Result |
|---|---|
| The helper appeared with Rusty's animation when it joined him | Fixed |
| Textures could stay if one face failed to decode | Rejected: the faces are part of the game's own code, never downloaded alone, and the next try finds and uses the textures that are there |
