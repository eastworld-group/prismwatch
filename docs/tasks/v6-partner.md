# Task: a second robot on the wall

Read `AGENTS.md`, `docs/ITEMS.md`, `src/contracts/{view,sim,art}.ts`, the Phaser guides you need, then `src/render/game/{index,scene,rig,dev}.ts`.

A robot that was built from a full set fights beside Rusty. `Outfit.partner` names it (`set`, `rank`) and `getHeroArt(set, rank)` in `src/art/registry.ts` draws it. Its weapon is the last one of `config.loadout` and also in `config.ready`, so the sim already fires it.

**Your paths: `src/render/game/**` and `src/main.ts` if needed.**
- Draw the partner on the wall next to Rusty, about 80% of his height, on the side with more room, clear of the wall guns, the HUD and Rusty's aim. It uses the same rig as he does: breathes, turns to its weapon's target, kicks when it fires, looks hurt when the city is hit, cheers when the run is won.
- **Shots of its weapon leave from its own muzzle or racks**, not from Rusty's. The sim's position stays the truth: only the drawn start of a shot is moved, and it glides to the true path within a few frames, as `scene.ts` may already do for the shoulder weapons.
- `prepare` loads its textures only when it changed. No partner: nothing changes. Same frame rate as before: no new objects while a battle runs.
- `src/render/game/dev.ts` builds outfits from the address with the old `builtOutfit`. Use the new `Outfit` (`?items=r3` like in `tools/outfits.mjs`, `?partner=rook:2`).
- It enters with Rusty at the start of a run.

Tests in the style of `view.test.ts`. Run `npx vitest run src/render --maxWorkers=2`, `npx tsc --noEmit -p . | grep -E "src/render|src/main"`, `npx eslint src/render src/main.ts --max-warnings 0`. You cannot start a browser; give the lead addresses to look at. Other folders do not compile yet: others work on them. Do not commit.
