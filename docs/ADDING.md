# Adding things

Almost everything is data. Change a file in `src/data/`, then run `npm run check`. The tests catch broken references, text that is too long and icons that repeat. Run `npm run bots -- --players 30` after any change to strength.

| To add | Edit | Also needed |
|---|---|---|
| A card | `src/data/cards.ts` | Its word and family in `src/data/words.ts`. A new word needs a picture in `src/ui/game/pictures.ts`. Then run `node tools/cards/render.mjs`, which gives all pictures depth and light (a test fails without it) |
| A family power | `src/data/families.ts` | A hook, if it does something new |
| A weapon pair | `src/data/pairs.ts` | Nothing |
| A weapon trait | `src/data/traits.ts` | Nothing |
| An item | `src/data/items.ts` (`SET_DEFS`, `ARMOUR`) | A drawing in `src/art/steam/suits/`, which draws the piece on him and its icon |
| A special weapon, a type of weapon | `src/data/items.ts` (`SET_DEFS` with `builds`, `GUN_FOCUS`, `EVEN`) | A drawing in `src/art/steam/suits/`. `node tools/outfits.mjs --check-finals` checks that all 18 differ. Measure its strength with `tools/bots/even.ts` |
| A visitor's deal | `src/data/cards.ts` | Nothing |
| A plan | `src/data/plans.ts` | Nothing. A family plan comes with its family |
| A guest | `TUNING.guests` in `src/data/tuning.ts` | Its offers in `src/sim/draft/index.ts`, and a sign in `src/ui/game/icons.ts` |
| A mission or achievement | `src/data/economy.ts` | `src/meta/counts.ts` if it counts something new |
| A stage | `src/data/stages.ts`, with a trophy, and its chapter | A number in `TUNING.stageHp` and in `TUNING.bossHp` |
| A twist | `src/data/twists.ts` | `TwistId`, and a rule in `stageRules` that the sim reads |
| A boss | `src/data/bosses.ts` | `BossId`, and a drawing in `src/render/game/drawBosses.ts` |
| A wall gun | `src/data/turrets.ts` | `TurretId`, how it fires in `src/sim/combat/turrets.ts`, and a drawing in `src/art/turrets.ts` |
| An enemy | `src/data/enemies.ts` | `EnemyId`, its behaviour in `src/sim/foes/enemies.ts`, and a drawing in `src/render/game/drawEnemies.ts` |
| A suit | `src/data/robots.ts` and a set in `src/data/items.ts` | `RobotId`, `SetId` and `SkillId`, the skill in `src/sim/combat/skills.ts`, a look in `src/art/steam/suits/`, and a row in `EVEN` measured with simulated runs |
| A weapon | `src/data/weapons.ts` | `WeaponId`, its traits, an icon in `src/ui/game/icons.ts`, a drawing in `src/render/game/shots.ts` or `beams.ts`, its mount in `src/art/steam/mounts.ts`, and a set in `src/data/items.ts` that carries it |

## What an effect can do

`stat` changes a share (`amount: 0.1` is +10%). `flat` adds a whole number. `weapon` changes the numbers of one weapon: `add` first, then `mul`. `behaviour` switches on a hook from `HOOKS` in `src/contracts/content.ts`. `all` holds several effects.

A new number on a weapon, such as `burnDps`, works on every weapon at once, because all weapons share the same impact code. A new *hook* needs code in `src/sim/combat/`.

A new field in the save needs a default in `newSave()` and a line in `clean()`, both in `src/meta/validate.ts`. Saves without it stay valid.
