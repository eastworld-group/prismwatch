# Review of version 11

Version 11 changed how weapons grow, the swarm, ricochets, power-ups, the machines, the boss fights and how they are touched, and the menus around all that. Codex reviewed what Claude wrote, a Claude subagent reviewed what Codex wrote, and another one hunted for bugs by playing thousands of simulated runs and pressing through the menus.

## Codex on the weapon rules
| Finding | Result |
|---|---|
| Two swarm racks shared one count and lost giants and missiles | Fixed: every rack counts for itself. With a test |
| A small flame could not reach a boss, so a flame player did nothing to him | Fixed: it stretches to the boss when nothing else is near. With a test |
| A special weapon could be made before its tier was open | Fixed: the recipe says after which stage it opens, and one from before works like the first of its two weapons. With tests |
| "Wear the best" preferred an item that sleeps to a better one that works | Fixed: it compares what works now. With a test |
| Small bosses never dropped a power-up | Fixed, with a test |
| Damage left over from a kill went onto every bounce | Fixed, with a test |
| Helpers and their bonus worked before their tier was open | Fixed, with a test |
| Bounces kept the damage of a power-up after it had ended | Fixed, with a test |
| A freeze did not hold machines that came in while it lasted | Fixed, with a test |
| Missiles kept their claim on a machine after they had hit it, so others flew elsewhere | Fixed, with a test |
| Giants had no cluster warheads although the card says so | Fixed, with a test |
| The Volcano did not burn anything | Fixed, with a test |
| The wall gun page promised a level that sleeps | Fixed, with a test |

## The bug hunt
| Finding | Result |
|---|---|
| A long Endless run ran out of cards, and the choice came up empty | Fixed: there are always spare ones. With a test |
| "Restart" kept the old gear if it had changed | Fixed |
| "Patch the walls" named the wrong share of health | Fixed, with a test |
| "Merge all" had to be pressed again and again | Fixed: it goes on until nothing is left. With a test |
| The last weapon could be sold | Fixed, with a test |
| With full storage, a run from long ago could be offered again | Fixed |
| "Emergency weld" says "Repair 8" in stages where repairs are weaker | **Not changed:** the stage page and the bar say that repairs are weaker there, and the number on a card stays the same everywhere |

## A Claude subagent on the battle screen, the session and the menus
| Finding | Result |
|---|---|
| A boss met on the Nest road was invisible, or wore another boss's pictures, after leaving and going on | Fixed: the pictures are loaded again |
| "Aim" chosen in the menu was ignored by a waiting run, and then set back | Fixed: a run goes on with what was chosen meanwhile, and a battle saves only what is changed in it. With a test |
| The hum while holding a mark was probably silent on an iPhone | Fixed as far as can be told without one: the sound is opened when a finger is lifted. **Not tested on a phone** |
| After "Auto" the gun still pointed at the last touch for up to two and a half seconds | Fixed, with a test. The text for "By hand" now says what happens |
| Bombs, couriers and power-ups vanished for two seconds when a small boss died | Fixed: they stay in the picture while Rusty cheers |
| A finger resting on a mark that is tapped filled the stored run with commands | Fixed, with a test |
| If a robot could not be loaded, the battle went on behind the menu | Fixed |
| The aim label can flip back for one frame | **Not changed:** one frame, and the button does what it says |
| Many missiles at once can use up the smoke | Fixed: there is half as much room again |

## Codex on the bosses, the machines and the fixes above
| Finding | Result |
|---|---|
| What came out of a Splitter during a freeze moved, and could hit the city | Fixed, with a test |
| "Merge all" could use up the core of a helper that had become complete a moment before | Fixed: what a helper needs is asked again after every merge. With a test |
| A Power Shot was fired at an empty place while the boss was up in the air | Fixed: it waits for him. With a test |
| A volley that was still leaving took on the size and the giants of the next one | Fixed: every volley keeps its own. With a test |
| The spare cards of a long Endless run ignored bans, new choices and extra offers | Fixed, with a test |
| A finger lying still finished a line, because the line moves | Fixed: it has to move. With a test |
| A small boss that left could leave a jammed gun behind | Fixed, with a test |
| Missiles that carried secondary damage kept their claim on a machine | Fixed |
| The end of the Ricochet power-up also emptied what a Bounce card had saved | Fixed, with a test |
| Damage left over from a kill counted several times on blades and boulders | Fixed: only shots that hit once can take it over |
| A boss killed in mid-leap exploded outside the picture | Fixed: he comes down first. With a test |
| Two equal weapons of a closed tier were told "Match their tiers" | Fixed: the recipe says after which stage it opens. With a test |
| A run left waiting in an earlier build of version 11 can go on differently | **Not changed:** no such build was ever published, and runs from version 10 end anyway |

## Found while measuring
| Finding | Result |
|---|---|
| Black holes lifted machines back up without end, so gravity won at any strength | Fixed: machines get used to it as they do to cold. With a test. Its strength was measured again |
| "Repulse" counted its full push even when machines no longer moved | Fixed |
