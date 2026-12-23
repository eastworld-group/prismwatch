# Items: how Rusty grows

The goals: a merging system with six places and tiers from D to SSS. Rusty is upgraded piece by piece and never swaps into another robot by surprise. Every purchase shows on him. A complete set earns a new character. Few things on a screen.

1. **There is one robot, Rusty.** He never turns into another. He wears six items: weapon, backpack, armour, core, helmet, glove. **Every item shows on him.**
2. **Three alike make one better**: any 3 items of one slot and tier become 1 of the next. D, C, B, A, S, SS, SSS. The one the player starts from decides the set.
3. **Six sets**: Rook, Juno, Nix, Hive, Isla, Bram. The weapon's set decides how Rusty fights (main gun, skill, Power Shot), the backpack brings a second weapon. 3 and 6 pieces of a set pay a bonus.
4. **Coins raise the place, not the item.** Six places, levels 1 to 60, an ability at 5, 15, 25, 40 and 55. A new item in the place keeps the level.
5. **A full set builds a robot.** Own all six pieces of a set at tier B or better, and they build Rook, Juno and so on: a new character that fights beside Rusty. Nothing is used up. All six at A, S, SS, SSS raise its rank to 2, 3, 4, 5. One partner fights at a time, and each rank of each robot adds 4% to all damage for good.
6. **Every stage hunts one set** (`huntOf`): half of what drops there belongs to it. So the player picks a robot to build and knows where its pieces are.
7. Wall guns stay as they are, bought with coins, from stage 2 on.

Gone: Rusty's five levels, the three paths, forks, weapon levels and traits, side slots. Weapons change through the tier of their item (`perks` in `src/data/items.ts`), so there is nothing to choose in a menu but what to wear.

**The first hour.** Run 1: popgun, one chest at the end. After run 2: choose one of three real weapons. Then merge, wear, raise. After run 6 the first robot to build is shown with its six empty places. It should stand there after about 25 to 40 runs.

Where: types in `src/contracts/{ids,content,save,meta,view}.ts`, numbers in `src/data/items.ts` and `economy.ts`. Rules belong to `src/meta`, drawings to `src/art`, screens to `src/ui/menu`.
