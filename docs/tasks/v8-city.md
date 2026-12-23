# Task: the city of the rocket age

Rusty becomes a 1930s rocket flyer (see `docs/design/style-d/7-scene.svg` in this folder: that is the approved look). The world behind him still is a dark modern city. Turn it into the same Art Deco world.

**Your paths:** `src/render/game/skies.ts`, `src/render/game/city.ts`, new files `src/render/game/deco*.ts`, `src/art/turrets.ts`, `src/art/turrets.test.ts`, and in `src/ui/menu/home.ts` only the constants `WALL` and `PAD`. Nothing else.

## What to build
1. **Battle and menu sky** (`paintCity(look, ratio)`, one function for both; keep its signature and every exported name): stepped towers with spires, domes, vertical window bands, elevated rail lines, searchlights, an airship or two, a warm sunset layer of haze. Each `look` keeps its own mood and time of day and gets one landmark of its own. The first ones are the most seen.
2. The middle and the upper two thirds stay calm: falling bombs and enemies must be easier to see than the city. Low contrast behind them, detail and light only near the ground. Keep `BUILT`, `WALL`, `PAINT_TOP`, `LIGHTS_TOP`, the threat colours and how wave 5 and 10 change the sky.
3. **Home** (`WALL`, `PAD` in `home.ts`): a rocket hangar with a Deco portal opening to the city, brass ribs, a launch pad with a stepped ring. Calm, few lines, the middle stays free for the hero. Colours must fit the present dark teal menus with sand-gold buttons.
4. **Wall guns** (`src/art/turrets.ts`): same shapes and pivots, new materials: brass, blue steel, rivets, three speed ribs. Keep all exports and sizes.

Canvas code only, no image files, deterministic (`rnd` is passed in), no new packages, no copied artwork. Painting one sky at ratio 2 must not take longer than now by more than half.

## How to look at it
A service draws after every change: `shots/skies.png` (all looks at the size of a phone, with a bomb and an enemy laid over them), `shots/home.png` (home screen of the running game), `shots/battle.png` (a running battle). Errors land in `shots/city.txt`. You cannot start a browser yourself.
Run `npx tsc --noEmit -p .`, `npx eslint src --max-warnings 0`, `npx vitest run src/render src/art/turrets.test.ts --maxWorkers=2`.
At least four rounds of looking, at full size, as a hard critic. Do not commit, install or deploy. Report: what is done, what is weakest, checks you ran with their results.
