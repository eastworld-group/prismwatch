# Adding things

Almost everything is data. Change a file in `src/data/`, then run `npm run check`. The tests catch broken references, text that is too long and icons that repeat. Run `npm run bots -- --players 30` after any change to strength.

| To add | Edit | Also needed |
|---|---|---|
| A card | `src/data/cards.ts` | Nothing. See the example below |
| A weapon pair | `src/data/pairs.ts` | Nothing |
| A weapon trait | `src/data/traits.ts` | Nothing |
| A module | `src/data/modules.ts` | Nothing |
| A base upgrade | `src/data/tree.ts` | Nothing |
| An order or achievement | `src/data/economy.ts` | `src/meta/counts.ts` if it counts something new |
| A stage | `src/data/stages.ts` | A number in `TUNING.stageHp`, and `StageId` in `src/contracts/ids.ts` |
| A boss | `src/data/bosses.ts` | `BossId`, and a drawing in `src/render/game/drawBosses.ts` |
| An enemy | `src/data/enemies.ts` | `EnemyId`, its behaviour in `src/sim/foes/enemies.ts`, and a drawing in `src/render/game/drawEnemies.ts` |
| A robot | `src/data/robots.ts` | `RobotId` and `SkillId`, the skill in `src/sim/combat/skills.ts`, a drawing in `src/art/robots/`, and its place in `ROBOT_UNLOCK` |
| A weapon | `src/data/weapons.ts` | `WeaponId`, its traits, an icon in `src/ui/game/icons.ts`, a drawing in `src/render/game/shots.ts` or `beams.ts`, and its place in `WEAPON_UNLOCK` |

## What an effect can do

`stat` changes a share (`amount: 0.1` is +10%). `flat` adds a whole number. `weapon` changes the numbers of one weapon: `add` first, then `mul`. `behaviour` switches on a hook from `HOOKS` in `src/contracts/content.ts`. `all` holds several effects.

A new number on a weapon, such as `burnDps`, works on every weapon at once, because all weapons share the same impact code. A new *hook* needs code in `src/sim/combat/`.
