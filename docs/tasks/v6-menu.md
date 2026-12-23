# Task: the menus for items

Read `AGENTS.md`, `docs/ITEMS.md`, `src/contracts/{ids,content,meta,save,view}.ts`, `src/data/items.ts`. `shots/menu.png` shows the menus before: four tabs, 45 squares, six rows with dots, goals and bars. Far too many parts. The new idea is an equipment screen: Rusty in the middle, three places left, three right, the bag below. Our own look: keep the dark teal and gold style, fonts, sounds and `parts.ts` helpers. One thumb, one clear next step.

**Your paths: `src/ui/menu/**`** with CSS and tests. Delete what is no longer used (paths, road, weapons, choice, partList, partSheet, growth...). `src/meta` and `src/art` are being rewritten at the same time by others, against the same contracts: use only `MetaInfo`, `MetaAction`, and from `src/art/registry.ts` `getOutfitArt`, `getHeroArt`, `getItemArt`, `outfitKey` with the signatures there. `TIER_LOOK` (colours of the tiers) will come from `src/art/kit.ts`; until then define the seven colours as CSS variables `--tier-1` to `--tier-7`: grey, green, blue, violet, gold, red-orange, white with a rainbow edge.

## Bottom bar: Rusty · Home · Rewards. Under "Rusty" three pages: **Items, Robots, Wall**. Robots and Wall appear when their feature opens.

### Items (must fit 390 x 664 without scrolling, the bag scrolls inside)
1. Rusty alive in the middle, three places on each side: item picture on its tier colour, tier letter, level. A small arrow when the bag has something better.
2. Under him one line: power, and the set bonus in words when there is one ("Rook 3 of 6: every blast is 25% wider").
3. **One big gold button for the best thing to do now**, and only one: "Choose a weapon", "Merge 4" (`merge-all`), "Wear 2 better items" (`wear-best`), or the best level for its price: "Armour to level 6, 32 coins, City health +40 to +48". Pick a level by power per coin (`info.powerAfter`). When nothing can be done it says what comes next and how much is missing.
4. The bag: a grid, five in a row, count in the corner, best first. New ones have a dot until seen.

A tap on a place or an item opens **one sheet**: picture, name, tier, one bonus line. Then what it does: every perk with its tier letter, those not reached yet greyed, so the next tier is something to look forward to. Then the place: level, now to after, one button to raise it, the next ability. Buttons: Wear, Merge (with the three pictures that go in and the one that comes out; the set to keep can be picked). Nothing else.

**Merging is the best moment of the menu**: three fly together, flash in the new tier colour, the new item lands large with its name and what is new. "Merge all" shows the results as a quick row, best last and biggest. Under 1.5 s, quicker on a tap, reduced motion respected.

### Robots
One robot at a time, large, swipe or arrows for the six: a dark outline with its name until it is built. Around it its six pieces, each with the best tier owned against the tier needed, full or empty at a glance. One line where to find them ("Stage 7 drops Rook pieces", the highest open stage that hunts it, with a button that goes there). Buttons: "Build Rook" when ready, "Collect this set" (`goal`), "Fight beside Rusty" (`partner`). Its rank as stars, and what the next rank brings.
**Building is the biggest moment of the game**: the six pieces fly in one after the other, snap together in the dark, light, and the new robot steps out next to Rusty. "Rook joins Rusty." 3 s, a tap skips.

### Wall
As today (`wall.ts`), simple rows.

### Home, results, chests, guide
- Home: Rusty with his partner a little behind him, stage, Play, one suggestion (`info.next`). The title is always "Rusty". The map shows what set a stage drops, with its picture.
- First weapon: a full screen with three cards, each Rusty with that weapon, its name and one line. "You can find the others later."
- Results: coins, then the items found, turned over one after the other in their tier colours, the boss's last and largest. When a better item came: a button "Wear it".
- Chests hold items now: the odds of the seven tiers are listed.
- The guide explains items in five short lines with pictures: wear, merge, sets, levels, robots. Remove paths, traits and forks. Nothing in the game may still say path, gear, part, fork or evolve.

A moment or drawing must never leave the screen: fixed columns `minmax(0, 1fr)`, `max-width: 100%`, centred. Known bug: in Safari on a phone a robot was cut off at the right side, because the grid column of `.pm-after` grows with the drawing.

Write short, plain words. Tests for the logic (which button is shown, what a sheet lists, order of the bag). You cannot start a browser; the lead looks at everything at phone size. Because meta is rewritten at the same time, test with hand-made `MetaInfo` objects. Run `npx vitest run src/ui/menu --maxWorkers=2`, `npx tsc --noEmit -p . | grep src/ui`, `npx eslint src/ui --max-warnings 0`. List the `data-key` and class names that a browser test can use, for: opening a page, choosing the first weapon, merge all, wear best, raising a place, opening an item, building a robot, choosing the partner. Do not commit.
