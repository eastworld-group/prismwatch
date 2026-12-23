# The new rig (everyone on characters reads this)

Read `AGENTS.md`, `docs/research/characters-v3.md`, then `src/contracts/art.ts`, `src/art/kit.ts`, `src/art/mounts.ts`, `src/art/registry.ts` and one robot. The user's rule: **what you buy is what you see.** At battle size a robot is only about 45 x 70 points, so shape and colour count more than detail.

## Parts
`wings, glow, back, legs, body, armBack, head, armFront, prop`. Suggested z: wings -1, back 0, legs 1.5 or below the body, the rest as today. No two parts share a z. The same names, pivots and z at every tier of a robot.
- `legs`: everything below the hips (feet, wheels, skirt, insect legs, castle gate, rift). Its pivot is the hip, about y 150 to 165. The body overlaps it, so it may move 4 units or turn 4 degrees without a gap.
- `wings`: on tiers 0 to 3 it holds a small thing that hints at the end (a folded stub, a small halo, an exhaust). It must not be empty. On tier 4 it is the great shape, and sets `bleed: 45`, so it may use x -45 to 245 and y -45 to 285. Keep y above 232 clear: that is the ground. Its pivot is its centre of motion.
- `mounts`: `left` and `right` on the part `back`, `hipLeft` and `hipRight` on `legs` or `body`. A carried weapon is drawn by `mountArt` around its foot at 0 0, pointing up, in a box from -18 -60 to 18 4. The mouth of `left` must land within 12 units of (30, 16), where the sim launches: at scale 1 its foot is near (32, 72). `right` stands between head and gun, or behind the head, foot near (132, 80), scale about 0.85. Hips: scale about 0.6, turned outwards 15 to 30 degrees. A mount is clearly visible, never hidden by the head or the arm.
- `badge`: 22 x 22 at scale 1, somewhere calm: belt, hip plate or chest strap. Never on the heart.
- `motion`: base, wings, weight. See `src/contracts/art.ts`.
- `sockets` stay as they are. The muzzle (173, 22) is where the main gun ends.

## Everyone
- Keep the head, the heart and the shoulders where they are: the gear is fitted to them.
- `node tools/sheet.mjs src/art/robots/<file>.ts` and `... joints`, and `node tools/outfits.mjs` (see its top) draw what you made. **Look at the pictures** and improve at least three times. Also look at 70 pixels high.
- `npx vitest run src/art`, `npx eslint src/art --max-warnings 0`, `npx tsc --noEmit`. Tests about robots of other artists may still fail.
- Under 40,000 bytes for a robot, all tiers.
- Do not commit, push or install. Report under 200 words: what changed, what you checked, what is not perfect, where the pictures are.
