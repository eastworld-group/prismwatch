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
