# Task: the rocket age, a rocket hero

Five styles are shown side by side as pictures and one is picked. You draw **one** of them. Read `docs/research/rocket-age.md` first: it is the theme. This is concept art, not game code: the game stays as it is until a style is picked.

## Read and look first
`docs/ITEMS.md`, `docs/research/characters-v3.md`, `docs/research/progression.md`. Pictures of the game today: `shots/heroes.png`, `shots/finals.png`, `shots/kit.png`. They show who Rusty is and what the paths are. **Their giant robot bodies are not wanted here.**

## The direction: a rocket hero, no super robot
Rusty is as tall as a person and built like one: about seven heads high, long legs, real shoulders, waist and hands. He is a slim mechanical man in flying gear. He grows by **better gear and a better stance**, not by turning into a giant.
- No mech, no castle, no walking fortress, no block shoulders, no cannon in place of an arm. Both hands stay hands; he **holds** his weapon.
- Power shows in the rocket pack, the boots, the weapon, the materials and the light: tin and patches, then enamel and leather, then brass, chrome and gold.
- Test: put him beside a street lamp. He must look like somebody who could walk through a door.

## What we learned and what holds in every style
- One robot grows. He is **Rusty** in every picture: flying goggles with narrow amber glass that glows, set low under a brow plate, without pupils or white, a red patched glove, a fire in his chest. Never another person, never a sudden transformation: from one step to the next he keeps parts that can be recognised.
- "A small bucket with add-ons" was rejected. From the third picture on he is a cool, grown hero whose gear is truly new, and he stays the same height.
- The first Rusty is worn and funny, but not sad and not a baby. Brave from the start.
- The weapon must show the path at once: missile, laser or blade. Someone must tell the paths apart from black silhouettes alone.
- He is seen 45 x 70 points small in battle and 300 points tall in the menu. Big shapes first, detail second. At small size: eyes, weapon and main colour are clear.
- The parts must be able to turn at shoulders, neck and hips later, so draw them as separate groups that overlap. Six items are worn: weapon, backpack, armour, core, helmet, glove.
- Nothing copied from another game, film or toy.

## The six pictures, the same in all styles
1. `1-scrap.svg`: Scrap Rusty, day one. Riveted tin, a dented rocket pack that is too big, one sparking boot, a popgun. Already proud.
2. `2-missile.svg`: Missile Rusty. First real launcher in his hands, first enamel plates, straps that fit.
3. `3-iron.svg`: Iron Rook, half way. A complete flying suit, polished pack with two bottles, a multi-barrel launcher, a small ray pistol on the hip from his side path.
4. `4-rook.svg`: final form of the missile path. The ace of the rocket corps: orange, gold and navy, racks of small rockets on the pack, a splendid launcher.
5. `5-juno.svg`: final form of the laser path. Racing pilot: oxblood, chrome and cream, one long ray gun with rings.
6. `6-nix.svg`: final form of the blade path. Night flyer: plum, copper and dark blue, propeller blades in his hands and a turbine pack.

Each one: plain SVG without scripts, fonts, text, outside files or raster images, `viewBox="0 0 600 720"`, transparent background, feet on y = 690, the robot in a three-quarter front view facing the viewer, a lively pose and not a stiff T. Pictures 1 and 2 stand a little bent and are about 500 and 550 high; 3 to 6 stand tall or lift off, about 640 with gear. Ids of gradients and filters begin with the name of the file. Below 200 KB each.

Write a generator `docs/design/style-X/draw.mjs` (X is your letter) that writes the six files into the same folder, with shared helpers for material and light, so that all six clearly belong together. Your paths: only `docs/design/style-X/**`.

## Seeing your work
You cannot start a browser. A service outside watches your folder. Some seconds after you write the SVG files it draws `shots/style.png`: the six large, below them as black silhouettes, below them at battle size on a night sky. Errors go to `shots/style.txt`. **Open the picture, be a hard critic, and improve in at least six rounds.** Ask each time: would this sell the game on a store page? Is it the same robot six times? Is it clearly this style, and not just a new colour on the old drawing? Are hands, joints and weapons convincing? Is the light the same everywhere? If the picture is not new after two minutes, go on and say so.

Do not commit, install or deploy. Finish with `docs/design/style-X/README.md` in 10 lines: the idea in one sentence, five rules of the style, what is strongest, what is weakest, and how much work it is to redraw 24 forms and 42 items like this.

## Changed later, and stronger than anything above
Rusty has **no face and no goggles** any more. He wears the full helmet described in `docs/research/rocket-age.md` under "Who Rusty is", and his six pictures follow the table "He keeps upgrading".
