# Task: draw the battle (Claude)

**You may edit:** `src/render/game/`, plus a private test page `dev-render.html` at the repo root

**Contract:** `src/render/game/index.ts` exports `createGameView(parent: HTMLElement): GameView` from `src/contracts/view.ts`. Build it against `createFakeSim` from `src/dev/fakeSim.ts` (a stand-in with no real rules). The view reads `RenderFrame` and draws. It never changes the state and never decides anything.

Read `src/render/skyTest.ts` first: it is the look the human saw and liked. Reuse its city, missile trails, lock brackets, beam, blasts and robot handling (`src/render/artTextures.ts`, the robot is `robotArt[0]`), and make them better. Read the Phaser 4.3 guides for particles, graphics, containers, text and scale in `node_modules/phaser/skills/`.

**What to draw**
- Enemies from the pool, one shape each for scout, swarmer and hulk, elites bigger with a glowing rim and a health bar. Slowed enemies turn cold blue. Damaged hulks show it. Interpolate with `alpha` only when the id is the same as last frame.
- Missiles, small missiles and rockets with trails that follow the projectile id, not the slot. Lance Laser: a red beam that gets thicker with `ramp`. Cryo Beam: pale blue. Both leave from the gun and draw to every id in `targets`.
- Target Lock: the beam cone from the gun through `focus.x, focus.y`, and brackets on lit enemies.
- Events: hit flash and a small spark, damage numbers (merged per enemy over about 0.15 s, bigger when focused, grey when armour ate most of it), splash rings at their true radius, deaths with a burst scaled to the enemy, base hits with a red edge flash and shake, fusion with a full-screen wash of its colour, wave start with a short "Wave 5" in the sky.
- The robot reacts: recoil on fire, head follows the beam, a flinch on base hits, a cheer on a win, a slump on a loss.

**Impact without noise:** a 60 ms hit-stop on elite deaths at x1 only (visual, by holding the picture: never by delaying `onFrame`). At x4: fewer numbers, no hit-stop, less shake. Hard caps on particles, trails and numbers. `prefers-reduced-motion` turns off shake and full-screen flashes.

**Speed:** no per-entity Phaser objects created or destroyed in play: pool them, or batch into Graphics. Aim for 60 frames a second on a phone with 400 enemies and 600 projectiles at x4. Particle pictures and enemy bodies are textures made once at start, sized for the pixel ratio (at most 2).

**Input:** pointer down, move and up on the canvas call `onAim` in whole field units, clamped to at least 60 units above the gun. Cancel, leaving, and a hidden tab all send `end` once.

**Look at it yourself:** use a one-off Playwright script in your scratch space with vite on port 5191 to capture frame sequences (5 or more frames, 50 ms apart) of a volley, an elite death, a beam and a crowd at x4. Judge timing, readability and impact, and improve at least twice. Stop vite when you finish.

**Out of scope:** HUD, cards, menus, sound, game rules.
