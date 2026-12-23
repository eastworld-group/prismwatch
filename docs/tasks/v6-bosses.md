# Task: draw five bosses

You are the artist. Your lead named five boss ids. Each has one file: `src/render/game/foundry/<id>.ts`, now a placeholder disc. **Edit only your five files.** Read `AGENTS.md` first (its rules hold).

## What is there
- `src/data/lateBosses.ts`: name, character text, traits, attacks with the places of their marks, `radius`. Marks sit on the body part that attacks: draw something there that makes the attack believable. In the second half marks swap sides, so pieces tied to a mark use `p.flip`.
- `foundry/kit.ts`: `bossArt(tint, pieces, draw)`. `src/render/game/canvas.ts` and `shell.ts`: drawing helpers (`shell`, `both`, `whole`, `rivets`, `hazard`, `cracks`, `eye`, `gear`...). `rig.ts`: `Rig` (`put`, `light`, `line`, `hang`), `Pose`, `is`, `either`, `wear`.
- **The bar to reach** is `drawBosses.ts`, `drawLateBosses.ts`, `rigs.ts`, `lateRigs.ts`: read at least Rivetmaw, Spindle Nest and The Hollow Crown, pieces and rigs. `r.atlas.glow`, `.flare`, `.soft`, `.solid`, `.ring`, `.flame`, `.swirl`, `.star`, `.disc` are shared pictures you can use.

## What each boss needs
- A silhouette nobody confuses with another boss, readable at half size. About `radius` units to each side (190 to 300 wide in all, 170 to 260 high). The field is 540 wide. It looks down at the player: a menacing machine, never cute.
- 6 to 11 pieces: a healthy and a torn-open main body (`either`), cracks (`wear`), moving parts, a face or a core. Layered plates lit from the upper left, dark outline, rivets, worn edges, 2 to 3 tones per material plus one accent in its own colour. No flat discs, no plain rectangles as a body.
- It lives: idle motion, a clear wind-up for each of its attacks by id (`is(p, 'id')`), a recoil on `p.strike`, a changed second half. Its trait shows in its form (a shell that can shut has doors, one that sinks hangs from chains, one that learns has many eyes or needles).
- `draw` runs every frame: no allocation in bulk, no `Math.random`. At most 90 sprites and lines together.
- All pieces of one boss must fit its slot: `packPieces(art, 1.6, 2048, 620)` in `kit.ts` must not be null. Check it with a small script.
- Original designs only. Nothing copied from any game.

## Seeing your work
You cannot start a browser. A service outside watches your files: a few seconds after you save `<id>.ts`, it writes `shots/bosses/<id>.png` (first half, second half with an attack, small version) or `shots/bosses/<id>.txt` with the error. **Look at the picture with your image viewer, be a hard critic, and improve each boss at least twice.** If a picture does not change within 60 seconds, go on and say so.

## Finish
Run `npx tsc --noEmit -p .` and `npx eslint src/render/game/foundry --max-warnings 0`. Report per boss: what it is, what you improved after looking, what is still weak. Do not commit.
