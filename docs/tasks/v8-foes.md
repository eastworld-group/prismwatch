# Task: enemies and bosses of the rocket age

The game becomes a 1930s rocket serial: Rusty is a rocket flyer over an Art Deco city (`docs/design/style-d/7-scene.svg`, `docs/research/rocket-age.md`). His enemies still look like modern space drones. Make them the flying machines of that era's villains.

**Your paths:** `src/render/game/drawEnemies.ts`, `drawBosses.ts`, `drawLateBosses.ts`, `foundry/**`, `rigs.ts`, `lateRigs.ts`, and in `atlas.ts` only drawings of enemies, bombs and rockets. Tests beside them if they need it. Nothing else.

## Rules that protect the game
- The outline tells the player what an enemy does. Keep each basic silhouette, size, `RADIUS`, reach, facing (down), eyes or lamps, and the threat colours. You may refine outlines (fins, prongs, tail) as long as all ten stay different at 20 pixels.
- Bosses keep size, the places of weak points, muzzles, moving pieces and every exported name. Attacks and warnings must stay where they are.
- No Phaser objects per enemy, everything stays in the atlas, no more texture space than now plus 5%. Canvas code only, deterministic, no copied artwork, no hero, brand or national emblem.
- Enemies must stand out from sunset, night and coloured skies: dark body, bright edge light, one glowing lamp.

## The look
- Bombs: riveted finned bombs with a painted nose ring. Darts: racing torpedoes. Scouts: small rocket ships with swept fins. Swarmers: claw bugs with a propeller. Hulk: armoured airship gondola. Warden: ram with a dish shield. Splitter: twin-hull ship. Mender: repair autogyro. Weaver: ray-fin glider. Bomber: flying wing with bomb.
- Materials: gunmetal and oxblood enamel, dull brass, three speed ribs, rivets, portholes, stepped plates. The villains are colder and darker than Rusty: he owns warm gold and leather.
- Bosses: same machines, now built like Deco engines and buildings: stepped brows, vertical ribs, brass rims, round gauges, furnace windows. Begin with the shared kit (`foundry/kit.ts`, helpers and palettes) so that all thirty change together, then polish the first ten one by one.

## How to look at it
A service draws after every change: `shots/foes.png` (all enemies, sizes and states), `shots/crowd.png` (a full battle), `shots/bosses1.png`, `shots/bosses2.png`, `shots/bosses3.png` (all thirty). Errors land in `shots/foes.txt`. You cannot start a browser yourself.
Run `npx tsc --noEmit -p .`, `npx eslint src --max-warnings 0`, `npx vitest run src/render --maxWorkers=2`.
At least four rounds of looking at full size as a hard critic. Do not commit, install or deploy. Report: what is done, what is weakest, checks you ran with their results.

**Set aside.** The boss fights and enemies are liked as they are. Bosses and enemies keep their present look; only the hero is reworked. The first attempts are on the branch `codex/v8-foes` and are not merged.
