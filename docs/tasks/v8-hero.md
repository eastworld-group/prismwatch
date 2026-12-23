# Task: Rusty the rocket flyer goes into the game

The painted version in `docs/design/style-d/` (`rig.mjs`, `draw.mjs`) is the approved look. Today the game still draws the old bucket robot in `src/art/`. Replace him everywhere. Same hero from scrap to golden wings, only his gear gets better.

**Your paths:** `src/art/**` (new files in `src/art/hero/`), `tools/outfits.mjs`. Nothing else. `src/art/turrets.ts` and `turrets.test.ts` belong to another worker.

## Keep these interfaces exactly (`src/art/registry.ts`)
`getOutfitArt(outfit)`, `getHeroArt(set, rank)`, `getItemArt(item, id)`, `outfitKey(outfit)`, returning the same types (`src/contracts/art.ts`, `src/contracts/view.ts`: read both). The battle, the menus and the merge animation move the parts by name around their `pivot`.

## The game figure
- Canvas 200 x 240, so your 600 x 720 drawing at one third. Soles at y 228, middle at x 100. TypeScript, strict, no `Math.random`, deterministic. Port the functions you need from `draw.mjs`, cleaned up into files of sensible size (materials, body, pack, weapons, helmet, sets). ESLint with `--max-warnings 0`.
- **One pose for all**, because gear must fit every combination and joints may not move: a mix of 1 and 4. He stands wide and tall, chest open, near arm (left in the picture) bent with the red-gloved fist at the chest strap or hip, far arm (right) raised with the weapon pointing up. Add this pose to a port of the skeleton and use its `faults()`. From form 4 on `legs` is the flying version (one knee up, boots with flames, no ground shadow) and `motion.base` is `float`, before that `stand`.
- **Parts**: `wings` (form 4+: small steel fins, 5: brass wings, 6: bigger with fire at the tips, 7: the great golden wings with prism light; may bleed up to 30) z lowest, `back` = pack with straps, bottles, flames and the carried weapons, `legs` = both legs and pelvis, `body` = torso with jacket, harness, belt and fire port, `armBack` = near arm with the red glove (in front of the body), `head` = helmet and collar, `armFront` = far arm without hand, `prop` = weapon together with the hand that grips it, `glow` = light of the muzzle (`blend: 'add'`), same pivot as `prop`.
- Pivots on the real joints: neck, shoulders, hips, palm for `prop` and `glow`. The game turns `prop` up to 60 degrees either way around the palm and `armFront` around the shoulder, so the sleeve must overlap wrist and shoulder and look right at every angle. The barrel mouth at rest is `SOCKETS.muzzle` (173, 22), the barrel points up or a little to the right.
- He is about 100 pixels tall in battle: clear light and dark shapes, large forms, no hair-thin detail. Fewer bytes than the poster: a whole outfit at most 90,000 bytes, one item icon at most 24,000. Set the limits in `validate.ts`. Prefix every id with the art id, no references between parts, nothing outside the canvas except `wings` (30) and flames of `back` (`bleed` allowed up to 16).

## What his gear shows
- **Six slots, each one visible piece**: gun = weapon, pack = rocket pack, armour = jacket plates, shoulder caps and gaiters, core = fire port in the chest, helmet, glove = the red glove's cuff and gauge. An empty place shows his scrap version (dented bottle on a rope, patched jacket, cracked helmet, popgun) so that Scrap Rusty looks poor and lovable.
- **Seven tiers** per piece, one clear material ladder: 1 tin with rust, 2 clean steel, 3 polished steel with colour, 4 brass, 5 gold trim, 6 fire orange and hot metal, 7 white gold with prism light. Tier 3+ also grows in shape. Every step visible at the size of an icon.
- **Six sets, two for each path. They differ in shape first, then in accent colour**, on the same person:
  - Missile: `rook` heavy siege launcher, square bottles, broad shoulder caps, orange. `hive` many small missiles in a honeycomb rack, amber and black stripes.
  - Laser: `juno` slim ringed ray gun, racing fins, red. `isla` wide frost lamp with cooling coils, pale blue.
  - Blade: `nix` spinning propeller blades, disc pack, violet. `bram` one big saw wheel, riveted boiler pack, green.
- Builds (form 5+, `SET_DEFS[].builds`, 0 and 1) change the outline of weapon, wings and helmet crest. The side path (form 3+) adds a small second weapon to the near forearm or hip and its enamel colour on helmet, legs and near arm. All 24 finals must differ in outline or colour at once.
- Carried weapons (`outfit.weapons`) sit on the pack as small devices in the same style, first on the left bottle, second on the right.
- `getHeroArt(set, rank)`: a wingmate, another flyer of the same squadron in full gear of that set (tier = rank + 2): different helmet shape and coat colour in the set's accent, so nobody takes them for Rusty. No red glove.
- `getItemArt`: a crop of exactly the piece he wears, centred, filling a 100 x 100 box with 4 units of air.
- `name: 'Rusty'`, `idea` one sentence. `author: 'codex'`.

## Tests
Rewrite `src/art/art.test.ts` for the new figure. Keep what protects the player: every part valid, unique ids, equal keys look equal, all 42 items have seven different drawings, partial outfits work, 24 different finals, the third weapon and side weapon are drawn, sockets, byte limits, the road decides the shape once a robot is chosen. Drop what only described the old robot (lamps, bars). Delete old files that nobody uses any more (check with grep: `registry.ts`, `turrets.ts`, tests, `tools/`).

## How to look at it
A service draws after every change of `src/art/`: `shots/forms.png` (seven forms, silhouettes, battle size), `shots/finals.png` (six robots at form 7 with both builds, wingmates), `shots/gear.png` (mixed and partial outfits, poses with the arm turned), `shots/icons.png` (items). Errors land in `shots/art.txt`. You cannot start a browser yourself.
Run `npx tsc --noEmit -p .`, `npx eslint src/art tools --max-warnings 0`, `npx vitest run src/art src/render --maxWorkers=2`.
Order: first `forms.png` right, then the six sets, then icons, then tests. Look at every sheet at full size and be a hard critic of anatomy, grips and overlap. Do not commit, install or deploy. Report: what is done, what is weakest, checks you ran with their results.
