# Task: design Rusty in steam and brass, one path

Read `docs/design/steam/STYLE.md` first. Three artists work side by side, one for each path. Each draws the same Rusty at the start and his own path from there. The best base becomes the common body, so make yours the one to beat.

**Your paths:** `docs/design/steam/<path>/` only (missile, laser or blade).

Write `draw.mjs` (plain Node, no packages, deterministic) that writes SVGs of 600 x 720, soles at y 684, transparent background:
1. `1-scrap.svg` Rusty at the very start, same for all paths in spirit.
2. `2-copper.svg` tier 2, first real weapon of the path.
3. `3-enamel.svg` tier 3.
4. `4-brass.svg` tier 5, wings half open, flying.
5. `5-final-a.svg` and `6-final-b.svg` tier 7, the two final builds of the path. Clearly different outlines.
6. `7-heads.svg` the head of scrap, enamel and final, large, side by side (600 x 260).

Build him from parts with joints, because the game moves them: legs, body, back (pack), wings, near arm, far arm, head, gun. Keep a real skeleton: fixed bone lengths, joints that meet, both feet on the ground when he stands, a hand that truly holds its grip. Put palette, line and shading helpers in one place at the top so that they can be shared later.

A service draws after every change: `shots/<path>.png` (all at full size), `shots/<path>-small.png` (battle size 100 pixels on a dark sky, and black outlines). Errors land in `shots/<path>.txt`. You cannot start a browser yourself.

At least five rounds of looking as a hard critic: Is it a character one would want to own? Does the silhouette read in black at 100 pixels? Do hands, neck, shoulders and hips connect? Is the outline even? Would it stand beside a bought professional sprite pack? If a round only adds rivets, it is the wrong round.
Do not commit or install. Report: the idea in two sentences, what is weakest, what others should reuse.
