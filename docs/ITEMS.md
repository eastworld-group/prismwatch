# Paths, items and evolution: how Rusty grows

The goal: one small bucket robot who grows into one of **24 final forms**. The player picks the way, merges items to walk it, and sees every step coming. Few things on a screen.

## The road: 1, 3, 6, 12, 24
| Step | When | Choice | Forms so far |
|---|---|---|---:|
| Scrap | start | none. A popgun and a bucket | 1 |
| Path | after run 2 | **Missile, Laser or Blade**, with the first real weapon | 3 |
| Tin | all six items at C | **The robot**: Rook or Hive, Juno or Isla, Nix or Bram | 6 |
| Iron | all at B | **A side path**: a small weapon of one of the two other paths | 12 |
| Steel | all at A | none, a bonus and a grander look | 12 |
| Golden | all at S | **The final build**: two for each robot. The form gets its own name | **24** |
| Blazing, Prism | all at SS, SSS | none, the greatest looks and bonuses | 24 |

- Always one question, always two answers (three at the start), each with a picture and one line. Every answer changes how he fights **and** how he looks.
- **Never by surprise**: a bar shows how many of the six items are ready, the player presses the button, and the next forms are visible from the first day as dark outlines.
- **No regrets**: any choice can be changed later for coins (`changeCost`). Items, levels and form stay.
- Every step of the road pays a bonus for good (`FORMS`).

## The items
1. **Six places, six body parts**: weapon (the arm that shoots), backpack, armour (body and legs), core (the light in the chest), helmet (head), glove (the other arm).
2. **Three alike make one better**: D, C, B, A, S, SS, SSS. One button merges everything.
3. **The road decides the shape, the tier decides how far a part has grown.** D and C are bolted onto small Rusty. From **B on, an item replaces the whole part** with that of his big robot, and gets grander with every tier. So he always looks like one robot, and every merge shows.
4. **Weapon and backpack always belong to his robot.** They are his main gun and his second weapon.
5. **Armour, core, helmet and glove come in six sets**, each with its own ability. 2 and 4 pieces of a set pay a bonus.
6. **Coins raise the place, not the item.** Levels 1 to 60, an ability at 5, 15, 25, 40 and 55.
7. **Four pieces of gear of another robot build that robot** (with any weapon and backpack, tier B or better). It fights beside Rusty. Nothing is used up. Merging makes gear of the robot that the player collects: at first the other one of the path.
8. **Every stage hunts one set** (`huntOf`): half of the gear that drops there belongs to it. The first find of a run always goes to the place that is furthest behind.
9. **He stays Rusty**: his two round lamp eyes look out of every head, his red glove hangs on every body, his fire burns in every core.

**The first hour.** Run 1: popgun, one chest. After run 2: the path. Then merge, raise, and evolve for the first time (Tin). Then one part after the other becomes real, until he is Iron.

## Why like this
Studied before building it: class trees that split every few milestones, towers where one path goes deep and a second only shallow, evolution trees that show the next form as a dark outline with its needs, and advice on skill trees: two clear answers at a time, no filler steps, each branch its own way to play, and a cheap way back.

Where: types in `src/contracts/{ids,content,save,meta,view}.ts`, numbers in `src/data/items.ts` and `economy.ts`. Rules belong to `src/meta` (`road.ts`, `items.ts`), drawings to `src/art`, screens to `src/ui/menu`.
