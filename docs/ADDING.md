# Adding things

Almost everything is data. Change a file in `src/data/`, then run `npm run check`. The tests catch broken references, text that is too long and icons that repeat. Run `npm run bots -- --players 30` after any change to strength.

| To add | Edit | Also needed |
|---|---|---|
| A card | `src/data/cards.ts` | Its word and family in `src/data/words.ts`. A new word needs a picture in `src/ui/game/pictures.ts`. Then run `node tools/cards/render.mjs`, which gives all pictures depth and light (a test fails without it) |
| A family power | `src/data/families.ts` | A hook, if it does something new |
| A weapon pair | `src/data/pairs.ts` | Nothing |
| A weapon trait | `src/data/traits.ts` | Nothing |
| A piece of gear | `src/data/gear.ts` | An icon in `src/ui/menu/gearIcons.ts` |
| A step on a path | `src/data/paths.ts` | Nothing. It is what the player sees; `PATH_AT` says when things open |
| A visitor's deal | `src/data/cards.ts` | Nothing |
| A mission or achievement | `src/data/economy.ts` | `src/meta/counts.ts` if it counts something new |
| A stage | `src/data/stages.ts`, with a trophy, and its chapter | A number in `TUNING.stageHp` |
| A twist | `src/data/twists.ts` | `TwistId`, and a rule in `stageRules` that the sim reads |
| A boss | `src/data/bosses.ts` | `BossId`, and a drawing in `src/render/game/drawBosses.ts` |
| A wall gun | `src/data/turrets.ts` | `TurretId`, how it fires in `src/sim/combat/turrets.ts`, and a drawing in `src/art/turrets.ts` |
| An enemy | `src/data/enemies.ts` | `EnemyId`, its behaviour in `src/sim/foes/enemies.ts`, and a drawing in `src/render/game/drawEnemies.ts` |
| A robot | `src/data/robots.ts` | `RobotId` and `SkillId`, the skill in `src/sim/combat/skills.ts`, a drawing in `src/art/robots/`, its place in `src/data/paths.ts`, and where gear sits on it in `src/art/gear.ts` |
| A weapon | `src/data/weapons.ts` | `WeaponId`, its traits, an icon in `src/ui/game/icons.ts`, a drawing in `src/render/game/shots.ts` or `beams.ts`, and its place in `src/data/paths.ts` |

## What an effect can do

`stat` changes a share (`amount: 0.1` is +10%). `flat` adds a whole number. `weapon` changes the numbers of one weapon: `add` first, then `mul`. `behaviour` switches on a hook from `HOOKS` in `src/contracts/content.ts`. `all` holds several effects.

A new number on a weapon, such as `burnDps`, works on every weapon at once, because all weapons share the same impact code. A new *hook* needs code in `src/sim/combat/`.

A new field in the save needs a default in `newSave()` and a line in `clean()`, both in `src/meta/validate.ts`. Saves without it stay valid.
