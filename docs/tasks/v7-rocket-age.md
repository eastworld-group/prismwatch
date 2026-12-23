# Task: the rocket age, a style for all robots

Five styles are shown side by side as pictures and one is picked. You draw **one** of them. Read `docs/research/rocket-age.md` first: it is the theme. This is concept art, not game code: the game stays as it is until a style is picked.

## Read and look first
`docs/ITEMS.md`, `docs/research/characters-v3.md`, `docs/research/progression.md`. Pictures: `shots/heroes.png` (the big robots, **loved**), `shots/finals.png` (all 24 final forms today), `shots/kit.png`.

## What we learned and what holds in every style
- One robot grows. He is **Rusty** in every picture: two round amber lamp eyes with pupils, a red patched glove, a fire in his chest. Never another person, never a sudden transformation: from one step to the next he keeps parts that can be recognised.
- "A small bucket with add-ons" was rejected. From the third picture on he is a big, cool robot whose parts are truly new.
- The first Rusty is worn and funny, but not sad and not a baby. Brave from the start.
- The weapon must show the path at once: missile, laser or blade. Someone must tell the paths apart from black silhouettes alone.
- He is seen 45 x 70 points small in battle and 300 points tall in the menu. Big shapes first, detail second. At small size: eyes, weapon and main colour are clear.
- The parts must be able to turn at shoulders, neck and hips later, so draw them as separate groups that overlap. Six items are worn: weapon, backpack, armour, core, helmet, glove.
- Nothing copied from another game, film or toy.

## The six pictures, the same in all styles
1. `1-scrap.svg`: Scrap Rusty, day one. Popgun.
2. `2-missile.svg`: Missile Rusty with his first real launcher and first tin plates. Clearly the same robot, a step up.
3. `3-iron.svg`: Iron Rook. Half way: big castle-like body, launcher arm, and a small laser on the side from his side path.
4. `4-rook.svg`: final form of the missile path. A walking fortress of rockets. "Oh wow."
5. `5-juno.svg`: final form of the laser path. Fast, hot, red, one huge beam weapon.
6. `6-nix.svg`: final form of the blade path. Horned, purple and orange, huge spinning blades.

Each one: plain SVG without scripts, fonts, text, outside files or raster images, `viewBox="0 0 600 720"`, transparent background, feet on y = 690, the robot in a three-quarter front view facing the viewer, a lively pose and not a stiff T. Pictures 1 and 2 are smaller in the frame (about 380 and 450 high), 3 about 600, 4 to 6 fill it. Ids of gradients and filters begin with the name of the file. Below 200 KB each.

Write a generator `docs/design/style-X/draw.mjs` (X is your letter) that writes the six files into the same folder, with shared helpers for material and light, so that all six clearly belong together. Your paths: only `docs/design/style-X/**`.

## Seeing your work
You cannot start a browser. A service outside watches your folder. Some seconds after you write the SVG files it draws `shots/style.png`: the six large, below them as black silhouettes, below them at battle size on a night sky. Errors go to `shots/style.txt`. **Open the picture, be a hard critic, and improve in at least six rounds.** Ask each time: would this sell the game on a store page? Is it the same robot six times? Is it clearly this style, and not just a new colour on the old drawing? Are hands, joints and weapons convincing? Is the light the same everywhere? If the picture is not new after two minutes, go on and say so.

Do not commit, install or deploy. Finish with `docs/design/style-X/README.md` in 10 lines: the idea in one sentence, five rules of the style, what is strongest, what is weakest, and how much work it is to redraw 24 forms and 42 items like this.
