# Task: one robot, built up piece by piece

Read `AGENTS.md` first (its rules hold). The player said, three times:
- "Rusty to Rook is not balanced in design. Rusty should have minimal updates through the progress of the game."
- "I really wanna feel like you're upgrading Rusty progressively, not randomly evolving to a new one."
- "Not randomly transform like a Pokémon. So it feels rewarding."

They are right. Today painted Rusty (level 5) and Rook (level 6) share nothing. Look at `shots/grow.png`: columns are levels 1, 3, 5, 6, 9, 12, 15, 20.

**The rule now: there is one robot, and his name is Rusty.** `rook`, `hive`, `juno`, `isla`, `nix` and `bram` are only the kits he wears. **Every purchase bolts one visible piece onto him and changes nothing else.** The reward is seeing the thing you just bought on the robot you already love.

## What never changes, at any level, in any kit
- The bucket head with its handle and the two big round lamp eyes with pupils and brows. His mood grows: worried, brave, sure, proud. Never a visor, a helmet over the eyes or a demon face.
- The round furnace window in the belly with fire behind bars. The boxing glove with its star on the hose arm. The main gun held up on the other side.
- His proportions: big head, short legs, clumsy and stubborn. **He never gets a new body.** From level 1 to 20 he grows at most 12% in all, evenly.
- The paint he has at level 5 stays under everything. Pieces cover some of it, never all, up to level 20.

## One piece for each purchase (`level` counts purchases)
| Level | Name in the game | What appears, and stays |
|---|---|---|
| 1 | Popgun | the pile of scrap he is today |
| 2 | Tighter screws | shiny new screws in the belly, the tape is gone |
| 3 | Two matching feet | both feet alike, he stops leaning |
| 4 | A real battery | a battery on his side with a green light, brighter fire |
| 5 | A coat of paint | turquoise paint and the little flag |
| 6 | Main gun of the path | the popgun is swapped for the real gun in the same arm. Nothing else |
| 7 | Skill | a small dish or siren on the bucket, in the colour of the path |
| 8 | Second weapon | carried on the back (the `mounts` system draws it) and the strap that holds it |
| 9 | Shoulder plates | two shoulder plates in the material of the kit |
| 10 | Tool belt | a belt with pouches |
| 11 | Kit colours | the first thing that differs between the two kits of a path: stripes and an emblem on the shoulders and the glove's cuff |
| 12 | Chest plate | a plate around the furnace window, and the third weapon |
| 13 | Backpack | a frame behind him, visible on both sides |
| 14 | Bigger furnace | a chimney or pipes, the window ring glows |
| 15 | Iron boots | heavy boots over the same feet |
| 16 | Rebuilt gun | the gun changes shape (`rebuild`, as today) |
| 17 | Skill, twice | a second dish or siren beside the first |
| 18 | Purpose | the badge (as today) and knee plates |
| 19 | A sign of rank | a crest, horns, crown or antennas on the bucket |
| 20 | The masterpiece | gold edges on the plates he has, the proudest face, and one grand thing behind him: castle wall, drone hive, flame wings, ice halo, blade fan or forge. The same Rusty stands in front of it, as large as before |

Kits: `rook` stone and castle parts, green light. `hive` honey yellow, hexagons, drones. `juno` racing red, flames, roller skates under his boots. `isla` ice blue, scarf, frost. `nix` violet, hooded trickster, claws over the glove. `bram` blue steel and brass, blacksmith.

## How it is built
- New `src/art/robots/core.ts`: all of Rusty, as functions of the level, plus slots where a kit adds pieces under and over each part. **A kit file only holds its pieces**: the main gun, dish, shoulders, belt, colours, chest plate, backpack, furnace, boots, second dish, knees, rank, grand thing. So he is truly the same person in every kit.
- `DrawRobot` in `src/art/kit.ts` now takes the level (1 to 20) in place of the tier. Change `kit.ts`, `registry.ts` (`lookTier`, `tiersOf`, `robotArt`, `outfitKey`: every level is a look of its own), `art.test.ts` and the few lines in `src/ui/menu/art.ts`, `guide.ts`, `logic.ts` and in `src/render` that use tiers. The guide shows levels 1, 5, 10, 15 and 20 only.
- Keep part names, pivots, `mounts`, `badge`, gear sockets (`gear.ts`; gear must still fit every kit), the canvas size and the gun's muzzle in `SOCKETS`. `src/contracts/art.ts` explains them.
- A test: from any level to the next, only pieces are added or the gun swapped; head, eyes, furnace window and glove are the same drawing in all six kits.
- Style: dark outline, plates lit from the upper left, 3 to 4 tones, bolts, wear, as much detail as now. Original designs only.

## Seeing your work
You cannot start a browser. A service outside watches your robot files: a few seconds after you save, it draws `shots/robots/<id>.png` (first row levels 4 to 11, second row 12 to 20, third row silhouettes, fourth row all gear on and turned poses) or `shots/robots/<id>.txt` with the error. **Look at it, be a hard critic, and go at least three rounds per robot.** Ask each time: could a child find the one new thing? Is it the same person? Is level 20 worth weeks of play, and still him? If a picture is not new after 60 seconds, go on and say so.

## Finish
`npx vitest run src/art src/ui --maxWorkers=2`, `npx tsc --noEmit -p .`, `npx eslint src/art src/ui --max-warnings 0`. Report per robot what you improved after looking and what is still weak. Do not commit.
