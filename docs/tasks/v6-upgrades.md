# Task: one calm Upgrades screen, and Rusty stays Rusty

Read `AGENTS.md`. The player plays with one thumb on an iPhone. They said:
- "Upgrade path is fun but too many confusing parts."
- "I really wanna feel like you're upgrading Rusty progressively, not randomly evolving. Not randomly transform like a Pokémon. So it feels rewarding."

`shots/menu.png` shows the menu today: four tabs, 45 squares in three columns, six parts with levels, dots, goals and bars. **Everything you can buy stays, with the same prices and effects. What is shown at once becomes far less.** The meta rules (`src/meta/`), the data and the save stay as they are.

**Edit only `src/ui/menu/**` and its CSS and tests.** The robot drawings are being redone by somebody else: one visible piece for each purchase, always the same Rusty (`docs/tasks/v6-robots.md`, table). Do not touch `art.ts`, and in `guide.ts` and `logic.ts` leave the lines that use `lookTier` alone.

## 1. One screen in place of four tabs
From top to bottom, all visible without scrolling on 390 x 664:
1. **Rusty, big and alive**, as he is now (about 40% of the height). The next piece is shown on him as a faint outline or beside him in a small frame with a plus.
2. **The next piece**, one large gold button: its name, one line what it does ("Shoulder plates. Barrage fires 6 more missiles"), its price. While there are not enough coins it fills up like now.
3. A thin line of small dots for the road of this kit (done, next, later), with the icon of only the next three. A tap opens the whole road as a sheet: one column, one kit, words beside the pictures.
4. **"Best buys"**: exactly three rows, chosen by how much power a coin brings (`info.powerAfter`, as `bestBuy` in `logic.ts` does; it covers parts, weapons and wall guns), never the next piece itself. A row has a picture, a name, one change ("Damage +20% to +30%") and its price button. Nothing else: no level, dots, bars or goals. After buying, the row changes in place without jumping.
5. A quiet button **"All upgrades"**: a second page with one list under three headings (Robot, Weapons, Wall), the same simple rows, unlocked things only, and at the end one line "2 more open later". A tap on the row's words opens the sheet that exists today, with levels, abilities, traits, gear and the choice of gun for a place on the wall. Everything the four tabs could do must still be possible from here.
6. The other two kits: one quiet line at the end of the road sheet, "Try the laser kit", with its price or "Switch".

The bottom bar stays: Upgrades, Home, Rewards. Badges only when something there is worth doing now.

## 2. Gear without homework
When crates are opened, equal pieces merge and the best is worn at once (actions `merge-all`, `wear-best` exist). The opening screen says it in one line. "Better gear waits" disappears. Whoever wants another piece can still choose it in the sheet.

## 3. Rusty stays Rusty
- He is called **Rusty** everywhere: home title, moments, buttons, labels. Kits are called "Rook kit", "Hive kit" and so on, only where the choice between two kits matters.
- Remove the transformation: no shaking to pieces, no white light, no "Hello, Rook". **Every purchase on the road has the same warm, short moment**: Rusty as he was, big in the middle; the new piece flies in, lands with sparks and a hop; its name and one line; one button "Nice". Also for levels 2, 4 and the other `power` steps, which showed nothing until now. At most 1.6 s until the button works, faster on a tap, reduced motion respected. Level 20 gets rays and gold, and still him.
- The reveal is cut off on an iPhone today: in the player's screenshot the robot stands too far right and his gun is outside the screen (921 x 2000, Safari). The likely cause is `.pm-after` as a grid whose column grows with the drawing. Make it impossible: fixed columns `minmax(0, 1fr)`, `max-width: 100%`, centred.
- The choice at level 6 is headed "Which kit for Rusty?". Each card shows Rusty with that kit, its gun and one line.

Write short, plain words. Delete what is no longer used (CSS too). Tests for the logic parts. You cannot start a browser; the lead looks at it at phone size. Run `npx vitest run src/ui src/meta --maxWorkers=2`, `npx tsc --noEmit -p .`, `npx eslint src/ui --max-warnings 0`. `tests/shots/*.spec.ts` click through the menu: list which selectors you changed. Do not commit.
