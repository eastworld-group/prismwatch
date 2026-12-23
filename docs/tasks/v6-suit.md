# Task: Rusty evolves, part by part, into the big robots

Read `AGENTS.md`, `docs/ITEMS.md`, `src/art/registry.ts`, `src/art/items/index.ts`, `src/art/robots/{core,rook,juno}.ts`, `src/art/kit.ts`. Look at the pictures:
- `shots/heroes.png`: the six big robots at rank 1 to 5. **These are the goal. They are loved. Keep their drawings.**
- `shots/ladder.png`: today's Rusty from D to SSS. Rejected: "this doesn't feel like I'm evolving into a cooler robot". He stays a small bucket with add-ons.
- `shots/kit.png`: a raw test, made by `shots/kit-prototype.mts`. Top row: Rusty with real parts of Rook, one after the other. Bottom: free mixes. **This is the new way.** All big robots share sockets and nearly the same joints, so the parts can be swapped.

## Build it
| Place | Tier D, C | Tier B and better: the part of the big robot of that set |
|---|---|---|
| weapon | small weapon in his arm (as today) | `prop`, `armFront`, `glow`. From tier A the rebuilt shape: `DrawRobot` takes `rebuild`, 1 for rook, juno, nix and 2 for hive, isla, bram |
| glove | small glove | `armBack` |
| backpack | small pack | `back`, always with its weapon on it |
| armour | plates on his tin body | `body` and `legs`. He grows to full size |
| core | ring round his furnace | the light in the chest: a drawing of its own that sits on the chest of **any** body, small or big |
| helmet | small hat on the bucket | `head`, with Rusty's eyes |

- **Look by tier**: B look 0, A look 1, S look 2, SS look 3, SSS look 4 of the big robot. Look 4 is drawn smaller there to make room for its wings: use its parts at the same size as the others.
- **`wings` come from the evolution** (`Outfit.form`), in the set of the backpack: none up to form 3, then grander: form 4 and 5 like looks 1 and 2, form 6 like look 3, form 7 the great shape of look 4 (castle, wings of flame, blade fan, dragonfly wings, waves, gear ring). They may reach 30 units outside of the canvas.
- The form also shows on what is Rusty's own: brighter eyes and fire, a straighter back, brows from worried to brave (form 1 to 3) to fierce (from 4), a gold rim on his keepsake glove from form 5.
- **He stays Rusty.** Two round amber lamp eyes with pupils look out of every big head, in place of its slits or visor light: narrowed and fierce, not sad. The face must still look as cool as the original: keep the shape of the helmet. The red patched glove hangs on every big body, as today. The partner (`getHeroArt`) keeps its own eyes, so both can be told apart.
- **Joints**: a part moves with its joint. Hang arms, head and back on the joints of the body that is worn, whatever set they come from. No gaps at shoulders and neck, no part floating, muzzle always at `SOCKETS`. A small tin body with one giant arm is charming: scale small parts up by up to 1.25 on a big body, and big ones down to 0.85 on the small body if it looks better. Make small Rusty a little taller if that helps the mix.
- Tier colours stay on the small items and in the menus. The big parts keep their own colours.
- `getItemArt`: from tier B on the real part alone, filling the box. Every item must be told apart at 44 pixels: B, A, S, SS and SSS of one item should look different (the looks differ: turn and crop so that it shows).
- `outfitKey` includes the form where it shows. Delete what is no longer used (tiers 3 to 7 of the small items, `wings` of the small sets).

Keep file sizes in bounds (`validate.ts`), gradient ids unique when two sets are mixed, and `getOutfitArt` fast: it runs at every change in the menu. Tests: every pair of sets mixed, at tiers B to SSS and mixed with small and empty places, is valid; joints and sockets are kept; keys unique; eyes are Rusty's in every head; every tier of every item differs from the one before.

**Your paths: `src/art/**` without `turrets.ts`, and `tools/outfits.mjs`** (add `@form` to an outfit, like `r3@4`).

## Seeing your work
You cannot start a browser. A service outside watches `src/art`: some seconds after a save it draws `shots/art/grow.png` (one set, from bare to a full set at B part by part, then A to SSS with the forms), `shots/art/sets.png` (all six sets full at B, S and SSS), `shots/art/mix.png` (12 wild mixes, two of them in turned poses), `shots/art/icons.png` (36 items at B, S and SSS), or a `.txt` with the error. **Look at them, be a hard critic, at least five rounds.** Ask: does every single new part make him cooler? Would you show the last one to a friend? Do the mixes look designed? Is it still Rusty? If a picture is not new after 2 minutes, go on and say so.

Finish with `npx vitest run src/art --maxWorkers=2 --configLoader native --no-cache`, `npx tsc --noEmit -p . | grep src/art`, `npx eslint src/art --max-warnings 0`. Do not commit. Report what is still weak.
