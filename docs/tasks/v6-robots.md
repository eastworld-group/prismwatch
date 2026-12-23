# Task: Rusty grows, he is not replaced

Read `AGENTS.md` first (its rules hold). The player said: "Rusty to Rook is not balanced in design. Rusty should have minimal updates through the progress of the game." They are right. Today painted Rusty (level 5) and Rook (level 6) share nothing: not the head, the eyes, the belly or the size. Look at `shots/grow.png`: columns are levels 1, 3, 5, 6, 9, 12, 15, 20.

**The rule now: it is always Rusty.** Each look is the last one plus one or two things. Put two neighbours side by side and anybody says "the same robot, a bit better".

## What never changes, in every robot and look
- The bucket head with its handle and the two big round lamp eyes with pupils and brows. His mood grows: worried, brave, sure of himself, proud. Never a visor, a helmet that hides the eyes, or a demon face. A crest, a brim, a crown, ears or goggles pushed up may be added.
- The round furnace window in the belly with fire behind its bars. It burns brighter with every look.
- The boxing glove with its star and the hose arm on one side, the main gun held up on the other.
- His proportions: big head, short legs, clumsy and stubborn. He gets 6 to 10% bigger per look and a little broader, never a different body.
- His paint and dents: a patch of the turquoise paint stays somewhere up to the last look.

## What a path adds, little by little (looks at level 6, 9, 12, 15, 20)
1. Level 6: Rusty's body from level 5, about 8% bigger. Only **the main gun is new and real**, plus one shoulder plate and one stripe in the path's colour.
2. Level 9: boots and the second shoulder, second weapon on the back.
3. Level 12: chest plate around the furnace window, third weapon.
4. Level 15: a sign of rank on the bucket (crown, crest, horns, antenna array) and thighs or skirt plates.
5. Level 20: the final machine. Now he may be grand, with a big silhouette behind him (castle wall, flame wings, blade fans, drone hive, ice crown, fortress), but the same face looks out of it, large enough to see on a phone.

Paths and their feel, from `src/data/robots.ts` and `src/data/paths.ts`:
- `rook` missile, stone and green, castle parts. `hive` missile, honey yellow, drones and hexagons.
- `juno` laser, racing red, wheels only as roller skates under the same boots. `isla` laser, ice blue and white, scarf and frost.
- `nix` blade, violet, a hooded trickster with claws on the glove. `bram` blade, blue steel and brass, a blacksmith's fortress.

## How it is built
- New `src/art/robots/core.ts`: Rusty's head, eyes, belly, legs, hose arm, glove, gun arm and back as functions of a palette, a mood and a growth, so all seven robots are truly the same person. `rusty.ts` uses it too and may only change where needed: his level 1 look stays the pile of scrap it is, level 3 and 5 move closer to each other.
- Keep the interface: `DrawRobot` from `src/art/kit.ts`, part names, pivots, `mounts`, `badge`, sockets for gear (`gear.ts`), the canvas size and `rebuild` (a rebuilt gun must look different). `src/contracts/art.ts` explains it. The gun's muzzle must stay where the game expects it.
- Style: dark outline, plates lit from the upper left, 3 to 4 tones, bolts, wear. As much detail as now. Original designs only, nothing from any game or film.

## Files
Edit **only** the robot files your lead names, and `core.ts` only if the lead says so.

## Seeing your work
You cannot start a browser. A service outside watches your robot files: a few seconds after you save, it draws `shots/robots/<id>.png` (levels 1, 3, 5, 6, 9, 12, 15, 20 in a row; below them silhouettes; below them all gear on, and turned poses) or `shots/robots/<id>.txt` with the error. **Look at it, be a hard critic, and go at least three rounds per robot.** Ask yourself each time: is every step small? Is it the same person? Is the last look worth weeks of play? If a picture is not new after 60 seconds, go on and say so.

## Finish
`npx vitest run src/art --maxWorkers=2`, `npx tsc --noEmit -p .`, `npx eslint src/art --max-warnings 0`. Report per robot what changed, what you improved after looking and what is still weak. Do not commit.
