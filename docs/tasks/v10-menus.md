# Task: menus for version 10, "the weapon is everything"

Paths, robot forks, evolution questions and side paths are gone. Rusty starts as a bare rusty machine with a cork popgun. After run 2 he chooses his first real weapon. From then on everything is: find items, merge them, wear them. A weapon decides how he fights and how he looks, and its tier (D C B A S SS SSS) makes him grow by itself.

Read first: `src/contracts/{ids,content,meta,save,view}.ts`, `src/data/items.ts`, `src/meta/{items,guns,actions,info}.ts`. They are done and belong to the lead. `git diff v9-lively -- src/contracts` shows what changed. The rules already work; the menus do not compile yet. That is this task.

## You may edit
`src/ui/menu/**`, `src/ui/game/**` (only what knows of paths or builds), `tests/shots/**`. Nothing else. Say in the report if something else is needed.

## What the player sees
Calm screens, few words, one clear button. Keep the look (brass plates, dark teal, tier colours, the living Rusty). A phone of 375 x 667 must fit without cut text. The player holds the phone in one hand and does not like reading.

1. **First weapon** (feature `gun` open, `save.guns` empty): replaces the path question. Three cards from `FIRST_GUNS`: picture, type ("Rocket"), focus word ("BLAST") and one line. Tap one, then "Take it". Action `first-gun`.
2. **Items screen**: six places round the living Rusty as now, bag below. Under the name (`info.form.name`) one short line: "Grows at weapon tier B" from `info.form.needs`, nothing at the top. No evolution bar, no evolve button.
   - Every tile in the bag is an `ItemKey`. Weapons are normal items now: each has its own name, picture and tier.
   - A tile carries the tier letter as now. The focus word is shown on the sheet and, if it fits calmly, under the six worn places.
   - A small "merge" mark on tiles for which `info.bag[].merges` is true.
   - The big button under Rusty keeps suggesting ONE next step, in this order: first weapon, special weapon ready, `merge-all` when `info.merges > 0`, wear better, merge the worn weapon by hand when `mergeOf(worn gun)` is possible ("Upgrade Siege Rocket to B"), raise the cheapest useful place, otherwise what to do next.
3. **Item sheet**: big picture, name, tier, then the focus large: word and its text at this tier, and small below it the next tier ("At B: Blasts are 15% wider"). Then the perks list for weapons and packs. Buttons: Wear, Merge. Raising the place stays.
   - **Merge by hand**: the item that was opened is the one that goes up and keeps its kind. Show what it uses up (`mergeOf(item).uses`, real pictures) and what comes out. If one of the used-up items is worn, or is the player's only copy of a weapon, say so in one short line in warning colour. With too few items: "2 of 3 at tier C", and which place.
4. **Weapon rack** (opens from the gun place, `ctx.weapons()`): the twelve weapons and six special ones from `info.guns`, two columns grouped by set, special one across the bottom of its group. Each shows picture, type, focus word, and the best tier he owns; not found: silhouette and "Boss of stage 7" (`stage`), or "from chests". Tap: its sheet with a Wear button for the best copy. `found` but `best` null: "Merged away. Find it in chests."
5. **Special weapon**: in the rack, a set's special tile shows the recipe: both parents with the tiers he owns (`info.specials[].have`), "Both at tier A or better". When `ready`: a glowing "Merge" that asks once ("Uses up both weapons") and then plays the big moment. Action `fuse`.
6. **Moments** (`moment.ts`, reuse what exists, all skippable with a tap, none longer than about 2.5 s):
   - a merge: three pictures become one, tier letter flips;
   - a weapon merge that raises `save.form`: Rusty before and after, new name, one line from `FORMS[form - 1].text`;
   - a special weapon: both parents fly together, flash in the set's colours, the new weapon large, then Rusty holding it.
   The old evolution choice screens go. Delete dead code and dead CSS rather than leaving it.
7. **Loot boxes** (`crates.ts`, `opening.ts`): the box opens and its items come out one by one, best last; a weapon gets a bigger card with type and focus word, "NEW" if it was not in `save.guns` before. In the shop, each box shows its odds by tier in one tidy row (`info.crateOdds`), and the prime box says "One weapon inside". Weapon odds in one line: `CHEST_GUN.held` percent of weapons are the one he holds. There is no real money anywhere; never suggest it.
8. **Results**: a boss weapon (`rewards.gun`) keeps its big card, with its type and focus word, and "Try it" that wears it. It is also in `rewards.items`; do not show it twice.
9. **Helpers screen** (`robots.ts`): `partner` may be any built helper. No more "never the robot Rusty is".
10. **Guide**: replace the road page by "Weapons": tiers D to SSS, three of the same place and tier make one better, both weapons of a set from tier A on make a special one, armour does one thing each. Keep it to what fits on one phone screen.
11. Battle HUD, choices and pictures (`src/ui/game`): fix whatever refers to `way`, `side` or `build`. Crossroads and plans inside a run stay as they are.

`road.ts` and `evolution.ts` may be deleted or renamed (`rack.ts`). Item pictures: `getItemArt(key, id)` now takes the full key, weapons included. Special weapons have drawings only from tier A on; `info.guns` never needs a lower one.

## Tests
- Adapt `src/ui/**/*.test.ts` and add tests for the suggestion order, the merge warning and the special recipe.
- Adapt `tests/shots/*.spec.ts` to the new flow. Saves in the tests are written straight to storage: the version is 5 and the keys are `prismwatch.v5.a` / `.b`. Do not weaken a check to make it pass; replace checks of removed screens with checks of the new ones.

## Before you finish
`npx tsc --noEmit -p .` has no errors in your paths (errors in `src/meta/*.test.ts`, `src/art/art.test.ts`, `src/data/data.test.ts` are the lead's). `npx eslint src/ui tests --max-warnings 0`. `npx vitest run src/ui --maxWorkers=3`. If a browser can start in your sandbox, make pictures at 375 x 667 of: first weapon, items screen at tier D and at tier S, item sheet with merge, rack, special recipe ready, box opening, guide, in `shots/`; look at them and fix what is cut, crowded or unclear. If it cannot, say so.

Do not commit. Report: files, decisions, checks really run with their results, open points.
