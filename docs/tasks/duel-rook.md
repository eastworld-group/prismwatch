# Task: design duel, Rook

Two artists draw Rook from this same brief. Do not look for, read or mention the other version.

## Goal
Draw **Rook**, the first playable robot, as layered SVG parts in TypeScript.

The sky is full of hostile machines and the last city has one defender left: you. Rook is a **stubborn old siege robot**: heavy, planted, patched up many times, and very well armed. He stands at the bottom of a phone screen and fires missiles and lasers **upward** at swarms coming down. His active skill is Barrage, missiles across the full width of the sky. He should look powerful enough that a player wants to upgrade him, and worn enough that you like him.

Style: crisp flat layered shapes with hard cut edges, big readable masses, a few panel lines and rivets, a strong rim light. Night palette: gunmetal, slate and muted teal, with worn bone or ochre armour panels. Saturated colour only where there is energy: eye, reactor, laser emitter, missile tips (red `#ff5a47`, green `#6fe08a`, blue `#5ab8ff`, amber `#ffc873`). Not cute-mascot, not realistic. **Original**: nothing that resembles a robot from an existing game, film, show or toy line. No single round glass eye on a bucket head, no humanoid car-robot face, no walking cockpit.

## File you may create (only this one)
`src/art/robots/rook.<claude|codex>.ts` (use your own name), with a default export of type `CharacterArt`.

## Read first
`src/contracts/art.ts`, `src/art/validate.ts`, `src/art/svg.ts`, `src/render/artTextures.ts`

## Contract
- `id`: `rook-claude` or `rook-codex`. `name`: `Rook`.
- Canvas 200 x 240, feet near y = 228, seen from the front or three-quarter front. Leave a few units of margin: anything outside the canvas is cut off.
- Required parts: glow, body, armBack, head, armFront, prop. `back` is wanted here: the missile racks on his back or shoulders.
- `prop` is his main weapon, a heavy laser cannon held or mounted on the front arm, pointing up or up and to one side. `glow` is the light of that weapon only: in the game it moves with `prop`. Draw eye and reactor light inside `head` and `body`.
- Each part becomes its own texture and rotates around its `pivot`, so put pivots on real joints (neck, shoulder, grip; the body pivots at the feet) and draw shapes past the joint so no gap opens at about 15 degrees.
- Gradient ids start with your `id` and are defined inside the part that uses them.
- No text, images, scripts, styles, filters, or `<use>`. Under 24,000 bytes in total.
- The background is `#07161a`. The darkest shapes must still separate from it, so use lighter cut edges or rim light.

## What wins
1. **Silhouette.** In solid black at 64 px tall it is clearly a heavy robot with missiles and a big gun. Clear gaps between weapon, head and body.
2. Personality in the pose and face at 480 px: old, stubborn, on your side.
3. It looks like it can be upgraded: launchers and armour that could clearly get bigger.
4. Parts that will animate well: idle, fire, hurt, win, lose.

## Checks
- `npx tsc --noEmit`, `npx eslint src/art --max-warnings 0`, `npx vitest run src/art`
- `node tools/sheet.mjs src/art/robots/<your file>` renders `shots/<id>.png`. If you can view images, look at it and improve at least twice. If the browser cannot start in your sandbox, say so and use another way to preview, or check coordinates carefully.

## Out of scope
Animation code, any other file, committing, installing packages.

## Report
The silhouette idea in one sentence, check results, and what you could not verify.
