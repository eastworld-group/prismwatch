# Items and evolution: how Rusty grows

The goals: a merging system with six places and tiers from D to SSS, and a Rusty who **evolves, piece by piece, into the coolest robot in the game**. Never by surprise: every step is seen coming, earned, and started by the player. Few things on a screen.

1. **Six places, six body parts**: weapon (the arm that shoots), backpack, armour (body and legs), core (the light in the chest), helmet (head), glove (the other arm). An item is a real part of a robot, and Rusty wears it where it belongs.
2. **Three alike make one better**: any 3 items of one slot and tier become 1 of the next. D, C, B, A, S, SS, SSS. The one the player starts from decides the set.
3. **From add-on to machine.** D and C are bolted onto small Rusty. From **B on, an item replaces the whole part** with that of a big robot, and gets grander with every tier. So the bucket robot turns into a giant one part after the other.
4. **Rusty evolves** when all six items reach the next tier, whatever their sets: Scrap, Tin (C), Iron (B), Steel (A), Golden (S), Blazing (SS), Prism (SSS). One button, one big moment, a bonus for good (`FORMS`).
5. **He stays Rusty**: his two round lamp eyes look out of every head, his red glove hangs on every body, his fire burns in every core.
6. **Six sets**: Rook, Juno, Nix, Hive, Isla, Bram. The weapon's set decides how Rusty fights, the backpack brings a second weapon. 3 and 6 pieces of a set pay a bonus. Any mix works and looks good.
7. **Coins raise the place, not the item.** Levels 1 to 60, an ability at 5, 15, 25, 40 and 55.
8. **A full set builds a friend.** All six pieces of one set at tier B or better build Rook, Juno and so on: a second robot that fights beside Rusty. Nothing is used up. Better sets raise its rank. This opens later (run 15).
9. **Every stage hunts one set** (`huntOf`): half of what drops there belongs to it.
10. Wall guns are bought with coins, from stage 2 on.

**The first hour.** Run 1: popgun, one chest. After run 2: choose one of three real weapons. Then merge, wear, raise, and evolve for the first time (Tin). Around run 30 every part is real: Iron Rusty.

Where: types in `src/contracts/{ids,content,save,meta,view}.ts`, numbers in `src/data/items.ts` and `economy.ts`. Rules belong to `src/meta`, drawings to `src/art`, screens to `src/ui/menu`.
