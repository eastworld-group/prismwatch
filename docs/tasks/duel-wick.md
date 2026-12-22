# Task: design duel, Wick

Two artists draw Wick from this same brief. Do not look for, read or mention the other version.

## Goal
Draw **Wick**, the first playable Keeper of Prismwatch, as layered SVG parts in TypeScript.

A shattered moon is falling on the last lighthouse. Keepers run its lamp and hold back the dark with coloured light. Wick is a **stubborn old lamplighter**: short, planted, impossible to move, warm underneath. His active skill is Flare, a full-width burst of light. He should look like he has done this every night for fifty years and is not going to stop now.

Style: paper-cut silhouettes in a near-black teal night. Flat layered shapes with crisp edges and a few cut-paper highlights. Light is the only strong colour: his flame or lamp is warm amber, everything else stays dark, muted teal, slate or bone. Not cute-mascot, not realistic. Original: nothing that resembles a character from an existing game, film or book.

## File you may create (only this one)
`src/art/keepers/wick.<claude|codex>.ts` (use your own name), with a default export of type `CharacterArt`.

## Read first
`src/contracts/art.ts`, `src/art/validate.ts`, `src/art/svg.ts`

## Contract
- `id`: `wick-claude` or `wick-codex`. `name`: `Wick`.
- Canvas 200 x 240, feet near y = 228, facing the viewer or three-quarter.
- Required parts: glow, body, armBack, head, armFront, prop. `back` is optional.
- Each part becomes its own texture and rotates around its `pivot`, so put pivots on real joints (neck, shoulder, hand) and draw shapes past the joint so no gap opens when a part turns about 15 degrees.
- Gradient ids start with your `id` and are defined inside the part that uses them.
- No text, images, scripts, styles, filters from outside the part, or `<use>`. Under 24,000 bytes in total.
- The background is `#07161a`. The darkest body shapes must still separate from it, so use a lighter cut edge or rim light.

## What wins
1. **Silhouette.** In solid black at 64 px tall you can say who this is and what he does. Big clear shapes, one strong prop, negative space between body and prop.
2. Personality in the pose and face at 480 px.
3. Parts that will animate well: idle, cast, hurt, win, lose.

## Checks
- `npx tsc --noEmit`, `npx eslint src/art --max-warnings 0`, `npx vitest run src/art`
- `node tools/sheet.mjs src/art/keepers/<your file>` renders `shots/<id>.png`. If you can view images, look at it and improve at least twice. If the browser cannot start in your sandbox, say so and check your coordinates carefully instead.

## Out of scope
Animation code, any other file, committing, installing packages.

## Report
The silhouette idea in one sentence, check results, and what you could not verify.
