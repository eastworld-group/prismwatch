# More items, more enemies, space bosses

Asked for by the player; this widens point 1 of `DIRECTION.md` once. It wins over the older tables where they differ.

## Four new bosses (fifty in all)
| Id | Name | Character and surprise | Open | Half | Quarter | Where |
|---|---|---|---|---|---|---|
| `inkwell` | Professor Inkwell | A giant space octopus in a cracked brass observatory dome. Each arm holds another stolen instrument. It squirts ink that is a piece of night sky. | Tap the arm that lights up | Slide along the longest arm | Three arms in order, then hold the eye | last boss 37, small boss 39 |
| `the-visitors` | The Visitors | Three little green aliens stacked in one long overcoat, pretending to be one gentleman. The coat opens and each one fires for himself. | Tap the hat | Slide down the coat buttons | Top → middle → bottom alien | last boss 45, small boss 48 |
| `lady-lumen` | Lady Lumen | An alien jellyfish like a glowing chandelier. Lamps hang from her threads and go out one by one. | Tap the lit lamp | Slide down a thread | Hold the crown lamp | small boss 42 and 46 |
| `the-landlord` | The Landlord | A round alien with one huge eye, riding a flying saucer with a claw. He has come to collect the rent for Earth, and lifts machines into the fight with his beam. | Tap the beam lamp | Slide around the saucer rim | Claw → beam → eye | last boss 47 |

Changes to the stage table: 37 last boss is Professor Inkwell; Captain Kipper becomes last boss of 39, Madame Encore of 41, Limelight small boss at 41 and 43. Small bosses: 39 Inkwell, 42 and 46 Lady Lumen, 48 The Visitors. 45 The Visitors, 47 The Landlord. A boss never appears as small boss in the stage in which it is the last boss. Dragon stays at 40 and 49, flying saucer tea set at 43, spaceship at 44, moon worm at 33, Old Noon at 48 and 50.

## Four new machines, all aliens
| Id | Name | Stage | Points | Rule |
|---|---|---|---|---|
| `pip` | Pip | 36 | 2 | A tiny saucer that hops sideways when it is hit, at most three times |
| `hatch-pod` | Hatch Pod | 38 | 4 | Opens at half height into three small ones, unless it is destroyed before |
| `triplets` | Triplets | 43 | 5 | Three aliens on one wire. Damage to one also hurts the other two a little |
| `echo` | Echo | 47 | 3 | Comes back once as a pale shadow with a third of its health |

One new machine at a time. Numbers live in data, wave budgets stay as they are.

## Same machine, new coat
The eight most common machines (scout, dart, warhead, swarmer, hulk, weaver, splitter, warden) look different in each part of the journey. Only the picture changes, never size, speed, rule or the colour accent by which it is known.

| Coat | Stages | Look |
|---|---|---|
| `scrap` | 1 to 5 | tin cans, planks, patches, string |
| (base) | 6 to 15 | the pictures in `machines/` |
| `sky` | 16 to 25 | canvas, wicker, small balloons, propellers |
| `space` | 26 to 40 | riveted capsules, portholes, small thrusters |
| `alien` | 41 to 50 | smooth shells, one eye, mint and magenta light |

Files: `machines/<coat>/<id>.png`. A missing coat falls back to the base picture.

## Items grow with their tier
Every piece has three looks: **plain** (D, C, B), **fine** (A, S, SS), **grand** (SSS, LEGENDARY, MYTHIC). The present icons are the fine look. Files: `items/icons/plain/<name>.png` and `items/icons/grand/<name>.png`, same names as in `items/icons/`. Missing ones fall back to the fine look.

- **Names:** every piece has its own short name for each look, for example a plain, a fine and a grand Rook helmet. No jokes that hide what it is.
- **Seven signature pieces**, one for each set, first awake at LEGENDARY. Each has one power, said in one line of at most nine words, and it can be seen in battle. They support their set and are never stronger than a weapon's own legendary power.
- One buff per piece stays. No new slots, no second number, no new currency.
