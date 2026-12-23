# Task: evolution in the menus

Read `AGENTS.md` and `docs/ITEMS.md` (new: Rusty evolves), then `FORMS` in `src/data/items.ts`, `FormInfo` and `evolve` in `src/contracts/meta.ts`, and `src/ui/menu/`. The item menus are done; you add the one thing that was missing. `shots/heroes.png` and `shots/kit.png` show where Rusty is going: he becomes a giant part by part. Another worker draws that now in `src/art`; use `getOutfitArt` with `Outfit.form`.

**Your paths: `src/ui/menu/**`.**

1. **Items page.** Above Rusty his name in his form ("Tin Rusty"). Below him one evolution bar with six small lights, one for each place: lit when that item has the tier, with one line: "Iron Rusty: 4 of 6 items at tier B". A tap on it opens a sheet: a dark outline of the next form (his own outfit drawn with the next form), what is missing, the bonus, and all seven forms as a row of small outlines, those reached in colour. When it is ready the bar and the big button turn gold: "Evolve into Iron Rusty". It comes before every other suggestion of the big button.
2. **The Evolve moment, the best one in the game.** Full screen, dark. Rusty as he was, his six items light up one after the other (0.12 s each) and pull into his chest, his outline shakes and grows, white flash, then the new form lands with weight: dust, screen kick, rays in the colour of the tier, name in big letters, the bonus below. 3 s, a tap skips, reduced motion respected, sound `evolve`. Then before and after stand side by side, small and big, and one button "Nice". Rusty and everything else stays inside of the screen on a 320 pixel wide phone.
3. **A small moment for every real part.** When an item of tier B or better is put on for the first time in a place that had a lower one, the part snaps on: it flies to its place on Rusty, a short flash there, he bounces, one line "New arm: Missile Tube". Under 1 s, never blocks a tap.
4. **Home**: his form as the title ("Iron Rusty"), and the six lights small under it. No numbers more than now.
5. **Results**: when a found item brings him closer to the next form, one line says so ("5 of 6 for Iron Rusty").
6. **Guide**: evolution first. "Get all six items to the next tier. Rusty evolves." The robots page explains the difference in one line: "A full set builds a second robot that fights beside Rusty."
7. While you are there: the Items page must fit 390 x 664 with the new bar, the bag scrolls inside; at most one gold button on a screen; no text smaller than 12 px.

Short, plain words. No engine or browser needed for logic tests: which suggestion wins, text of the bar at 0, 5 and 6 of 6 and at the last form. Run `npx vitest run src/ui/menu --maxWorkers=2 --configLoader native --no-cache`, `npx tsc --noEmit -p . | grep src/ui`, `npx eslint src/ui --max-warnings 0`. List new `data-key` and class names for browser tests. Do not commit.
