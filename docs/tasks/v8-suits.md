# Task: steam Rusty in the game, six suits

Read `docs/design/steam/STYLE.md` (round 2 at the end) and `src/art/steam/contract.ts`. Everything is TypeScript, strict, deterministic, no `Math.random`.

| Artist | Files |
|---|---|
| Base | `src/art/steam/kit.ts`, `base.ts`, `suits/juno.ts`, `suits/isla.ts`, later `src/art/registry.ts`, `validate.ts`, `art.test.ts` |
| Missile | `suits/rook.ts`, `suits/hive.ts`, `mounts.ts` |
| Blade | `suits/nix.ts`, `suits/bram.ts` |

- `kit.ts`: ramps, line widths and helpers of the Laser sheet (`facet`, `hub`, `band`, `tube`, `stud`, `vents`...), and `trim(tier)`: 0 rust, 1 tin, 2 copper, 3 brass with enamel, 4 brass, 5 bright gold, 6 hot orange gold, 7 ivory gold.
- `base.ts`: skeleton (fixed bones, `hinge`, checks), himself, and
  `figure({ suit, tiers, build, flying }): string`, the inner SVG at 600 x 720, and
  `layers(...)`: the same as separate parts with joints for `registry.ts`. `suit` may be null: all scrap.
- Each suit file exports `const <set>: Suit`.
- `kit.ts` and `base.ts` are copied from the Base artist's folder into the others whenever they change. Only the Base artist edits them. Until they arrive, start with outlines and shapes inside your suit file; helpers have the names used in `docs/design/steam/laser/draw.mjs`.

A service draws after every change: `shots/<set>.png` (scrap, tiers 1 to 7, both final builds, then black shapes, then battle size) and `shots/<set>-items.png` (six slots, seven tiers, as icons). Errors land in `shots/suits.txt`. You cannot start a browser yourself.

Work in this order: giant feature and black outline of tier 7, both builds; then tier 2 and 4 on the way there; then paint; then accessories. A whole figure stays under 110,000 bytes, an icon under 24,000.
Judge like a buyer: is this the character on the box? Five rounds at least. Do not commit or install. Report what is weakest.
