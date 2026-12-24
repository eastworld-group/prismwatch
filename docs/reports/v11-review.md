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

## Found while measuring
| Finding | Result |
|---|---|
| Black holes lifted machines back up without end, so gravity won at any strength | Fixed: machines get used to it as they do to cold. With a test. Its strength was measured again |
| "Repulse" counted its full push even when machines no longer moved | Fixed |
