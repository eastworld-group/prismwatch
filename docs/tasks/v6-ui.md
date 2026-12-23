# Task: the crossroads, cards that count more than once, and boss traits on screen

Read `AGENTS.md`. The player plays on an iPhone with one thumb: calm screens, few words, big targets. The battle is hands-free, so nothing may ask for aim or timing.

What is new in the run (already in the sim): every wave ends in **one** stop. Usually one choice of cards, where the picked card counts `draft.worth` times (1 to 3): the energy of a good wave makes the card bigger, not the number of menus. After waves 3, 7 and 11 the stop is a **crossroads** (`draft.visitor === 'crossroads'`): two roads, first the calm one, then the hard one that pays. See `src/data/roads.ts`, `RoadDef`, `SimState.road`, `src/data/lateBosses.ts` (`BOSS_TRAITS`).

**Edit only:** `src/ui/game/**` (not `renders/*.webp`), `src/ui/menu/stage.ts`, `src/ui/menu/guide.ts`, `src/ui/menu/logic.ts`, their tests and their CSS.

1. **Crossroads**: heading "Pick a road", two large cards filling the space of three. Each: a picture area (`renderOf` where there is one, `renderName(card)` = `road-<id>`; until then a good SVG in `pictures.ts`), the name big, one line what waits there, one line with the prize set apart ("At the end" and the prize). Calm in a cool colour with the word "Calm", hard in a warm one with the word "Hard": never by colour alone. How many waves: "Next 4 waves" from `STRETCHES`. No reroll, ban or skip there.
2. **Worth**: when `worth` is above 1, the heading says "Pick a card" and a clear "Counts ×2" / "Counts ×3" badge beside it, and each card shows what it becomes: `changesOf` must compare with the rank or number after `worth` times (ranks stop at the last one), and the family dots mark as many next dots as it would fill, with "Unlocks X" when `worth` reaches it. A card that fits only once gives "+20% damage" for each time left over: say so in a few words on that card ("+20% damage" or "+40% damage"). Skip repairs `worth` times.
3. **HUD**: the wave track shows a fork at waves 3, 7 and 11, and while a road is taken a small chip with its icon and name. It must fit 320 px wide. The energy text says how much the next card counts ("Next card ×2"), at most ×3, instead of "2 picks".
4. **Map** (`src/ui/menu/stage.ts`): under the boss name one line per trait with its name and text, small. The picture of the place stays calm: nothing else is added.
5. `spare-*` cards must look right wherever cards are listed.
6. The guide in the menu: fix what is no longer true, and add one short entry about roads.

Tests for the logic parts. You cannot start a browser; the lead looks at it on a phone-sized screen. Run `npx vitest run src/ui --maxWorkers=2`, `npx tsc --noEmit -p .`, `npx eslint src/ui --max-warnings 0`. Report what you built and what the lead should look at. Do not commit.
