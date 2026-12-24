# Review of version 10

Version 10 replaced paths with weapons as items: twelve weapons, six special ones, seven tiers, one focus on every item. Codex reviewed the rules. A Claude subagent reviewed the menus that Codex wrote.

## Codex on the rules
| Finding | Result |
|---|---|
| A damaged save of version 3 hid a whole one of version 2 | Fixed: it looks further back. With a test |
| A weapon won before the first choice took that choice away, and an update could lose it | Fixed: he can always choose while his hands are empty, and found weapons stay. With tests |
| "Merge all" used up a special weapon, or half of a pair that was ready to become one | Fixed: both are kept, with tests. "Merge all" now also raises the other weapon of the set |
| "Merge all" used up armour that a finished helper recipe needed | Fixed, with a test |
| A backpack whose gun was already in his hands brought another gun but strengthened the first | Fixed: everything it does is for the gun it brings, on screen too. With a test |
| Two timed abilities of the same kind became one average and lost shots | Fixed: every copy has its own clock and strength. With tests |
| "Wear the best" broke a set bonus for a piece one tier better | Fixed: only for one two tiers better. With a test |
| A second life of 140 health shrank when two others were added | Fixed: each keeps its health, the strongest first. With a test |
| A prime chest could be without a weapon before the first choice, and 40% instead of 35% were the held one | Fixed, measured in a test |
| The Gravity focus promised reach and only gave strength | Fixed: the black holes are wider |
| Leaving a helper at home could raise the power number | Fixed, with a test |
| The list of past runs was empty after the update | Fixed, with a test |

## Codex on the fixes
| Finding | Result |
|---|---|
| Armour promised to a helper lost its protection after it went up a tier | Fixed, with a test |
| "Merge all" gave up when its first choice had nothing to use up | Fixed: it tries the others. With a test |
| "Merge all" uses up a second, weaker special weapon, or a pair that would only make a weaker one | **Not changed:** that is what copies are for. `ITEMS.md` now says so exactly |
| "Wear the best" promised more than it put on | Fixed: promise and action are the same plan. With a test |
| A special weapon made before the first choice took that choice away | Fixed, with a test |
| A second life won later gave the health of the first | Fixed, with a test |
| Two hunter drones due at the same kill did not start together | Fixed, with a test |
| A waiting run from before the fixes cannot be continued | **Rejected:** it was a run of an unpublished version. The rules number is already higher than that of version 9 |

## A Claude subagent on the menus
| Finding | Result |
|---|---|
| "Make Volcano" stayed on the main button for good after "Keep both", and hid "Merge all" | Fixed: safe steps come first, and it remembers "Keep both". With tests |
| Weapons he had already worn were still called new | Fixed: whatever he wears is seen. One dot per kind of item, not per tier. With a test |
| Making a special weapon could change the one in his hands without a word | Fixed: the question says so |
| "Try it" and "Wear" did nothing before the first choice | Fixed: they open the choice |
| The first weapon was easy to miss after run 2 | Fixed: it is the main button and comes before chests |
| Growing by a special or a found weapon was silent | Fixed: it gets the same moment |
| "Wear it" after a run broke a set bonus | Fixed: same rule as everywhere |
| Error sound over the special weapon moment | Fixed |
| Leftover word "suit skill" | Fixed |
