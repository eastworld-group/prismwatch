# Task: Rusty and the 36 items he wears

Read `AGENTS.md`, `docs/ITEMS.md`, `src/data/items.ts` (names and sets), `src/contracts/art.ts`, `src/art/kit.ts`, `src/art/registry.ts`, and look at `shots/grow.png` (before: columns 1 to 3 are Rusty, columns 4 to 8 other robots).

**One robot, the same in all six sets. Each item is a thing he puts on.** Growth must feel like upgrading Rusty, never like swapping him. The old big robots (`robots/rook.ts` and so on) stay untouched: they are the characters that a full set builds.

## Rusty (`src/art/robots/core.ts`, replaces `rusty.ts`)
The bucket head with its handle, two big round lamp eyes with pupils and brows, the round furnace window in the belly with fire behind bars, the hose arm with a glove, short legs, big head, turquoise paint over rust. As charming and as detailed as the old level 5. He stands a little prouder and his fire burns brighter as the sum of his tiers grows. **Never a visor, a helmet over the eyes or another face. Always the same body and size.** Without items: popgun, bare tin, patched glove.

## Items (`src/art/items/<set>.ts`, one file for each set, and `src/art/items/index.ts`)
Each set file exports six drawings, one for each slot, as a function of the tier. An item gives pieces for parts of the robot, under or over them, in place, so it moves with him. Between tiers:
- **Shape grows in three steps**: D and C simple and small, B and A complete, S and more grand. So everybody sees from afar how good it is.
- **Metal and trim in the colour of the tier** (`TIER_LOOK` in `kit.ts`, make it, for the menus too: main colour, light, dark, glow): D grey, C green, B blue, A violet, S gold, SS red-orange with a glow, SSS white with rainbow edges and light. The set keeps its own colours beside it.

What each slot may be: **gun** in the raised arm in place of the popgun, muzzle at `SOCKETS`, another shape from tier 4 on; **pack** a frame on his back, seen on both sides, which carries its weapon (`mountArt` draws the weapon, a third weapon from the gun sits on the other side); **armour** chest and shoulder plates round the furnace window, from B on boots, from S on a skirt or cape; **core** the ring, pipes and chimney round the furnace, and the colour of the fire; **helmet** something on or round the bucket that leaves both eyes free; **glove** what the hose arm wears.
With all six pieces of one set at S or better a grand shape stands behind him (part `wings`): castle wall, exhaust flames, blade fan, drone hive, ice halo, forge.

Sets: `rook` stone and green light, battlements. `juno` racing red, white stripes, flames, goggles pushed up. `nix` violet, hood behind the bucket, claws, stolen parts. `hive` honey yellow, hexagons, antennas, little drones. `isla` ice blue and white, scarf, frost crystals. `bram` blue steel and brass, rivets, leather apron, hammer. Any mix must look good: pieces of different sets sit on the same spots and never hide the face, the furnace window or each other completely.

## Interface
Keep the signatures in `registry.ts`: `getOutfitArt`, `getHeroArt`, `getItemArt`, `outfitKey`. `getItemArt` returns **the same drawing** alone, turned and scaled so it fills a box of 100 x 100, with a dark outline that reads at 44 pixels. Part names, pivots, `mounts`, `sockets` and canvas stay as they are today. Remove `src/art/gear.ts`, the badges and what nobody uses any more. Tests (`art.test.ts`, `mounts.test.ts`): every item in every tier is valid alone and on him, differs from the tier before, a full set of any two sets mixed is valid, eyes and furnace window are the same drawing in every outfit, keys are unique.

Style: dark outline, plates lit from the upper left, 3 to 4 tones, bolts, wear. Original designs only.

## Seeing your work
You cannot start a browser. A service outside watches `src/art`: a few seconds after you save, it draws `shots/art/<set>.png` for each set (row 1: full set from D to SSS; row 2: silhouettes, then turned poses; then the six items alone, at D, B, S and SSS) and `shots/art/mix.png` (bare Rusty, one item after the other put on, mixed sets), or a `.txt` with the error. **Look at the pictures, be a hard critic, go at least three rounds for each set.** Ask: is it still Rusty? Could a child name the item? Does the next tier look worth it? If a picture is not new after 90 seconds, go on and say so.

## Finish
`npx vitest run src/art --maxWorkers=2`, `npx tsc --noEmit -p . | grep src/art`, `npx eslint src/art --max-warnings 0`. Other folders do not compile yet. Report per set what you improved after looking and what is still weak. Do not commit.
