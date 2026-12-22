# Task: draw five more robots and make all six grow

**You own:** `src/art/**`. The test page and `tools/sheet.mjs` may be extended.

Read `src/contracts/art.ts`, `src/art/robots/rook.ts`, `src/art/art.test.ts`, `src/render/game/robot.ts` (how parts move) and the robot table in `docs/GDD.md`. The player chose Rook's look, so match it: chunky plates, gunmetal and worn bone with one accent, glowing energy, strong silhouette, flat shading with crisp edges.

1. `src/art/registry.ts` exports `getRobotArt(id: RobotId, tier: 0 | 1 | 2 | 3): CharacterArt`. Each file in `robots/` exports a function `(tier) => CharacterArt`. Keep a `robotArt` list for the sheet and tests. Update `src/render/game/index.ts` only as far as needed to compile (one line), and say so.
2. **Six robots:** Rook (as he is at tier 0, do not change him), Juno, Bram, Hive, Isla, Nix. Personality in `src/data/robots.ts`. Each needs its own silhouette, proportions, head, accent colour and launcher idea. Someone must name each from its black silhouette alone. Later robots look more powerful, and Nix is the most striking.
3. **Same sockets for all:** muzzle at (173, 22), racks at the same three points as Rook, feet on the same line, inside 200x240, because the sim fires from fixed points.
4. **Growth:** tier 1 adds layered armour, tier 2 bigger launchers and glowing seams, tier 3 is a hero version with crown, wings, halo or reactor, whatever suits it. Each step must be obvious at 140 px tall, from the silhouette too. Tier 3 should make the player want it.
5. All art is original SVG in code. Nothing that resembles a known franchise robot.

**Check by looking:** render sheets (all robots by all tiers, in colour, in silhouette, and at 140 px) with `tools/sheet.mjs`, look at them, and improve at least 3 rounds. Leave the final sheet at `docs/art/robots.png` (under 1 MB). Tests: extend `art.test.ts` to every robot and tier.
