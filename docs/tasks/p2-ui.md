# Task: HUD, cards and results (Claude)

**You may edit:** `src/ui/game/`, plus a private test page `dev-ui.html` at the repo root

**Contract:** `src/ui/game/index.ts` exports `createGameUi(parent: HTMLElement, actions: UiActions): GameUi` from `src/contracts/view.ts`. Plain TypeScript and CSS, no framework. `parent` is a 9:16 box with the canvas under it. The UI lies on top, and lets touches through everywhere except on its own controls. Build it against `createFakeSim` from `src/dev/fakeSim.ts` over a plain dark background.

**Screens**
- **HUD:** wave "5 of 15" with progress through the wave, base health (always readable, clearly alarming below 30%), the energy bar with the level and how many picks are waiting for the end of the wave, the lock meter near the bottom, and small weapon icons with rank pips and the colour's shape (red triangle, green square, blue circle). The robot stands at the bottom centre from y = 670 to 930 of 960, so keep that clear.
- **Buttons:** speed (x1, x2, x4), Auto-Lock toggle, pause. At least 48 px, away from the bottom centre where the thumb rests.
- **Card picker:** opens when `state.phase` is 'draft'. Three cards stacked so each is easy to read and tap with one thumb, with name, what it does in plain words, rarity, colour shape, and an icon drawn as SVG in code. Rank cards show the weapon, "rank 2 to 3" and that rank's `text` from `src/data/weapons.ts`. If a card leads towards a fusion, show it ("Green rank 3 + blue rank 3 = Cyan"). Reroll, Ban (tap Ban, then a card) and Skip ("Repair 6"), with what is left.
  **No accidental picks:** ignore everything for the first 400 ms, and only accept a press that started after that on the same card it ends on, after every finger has been lifted. Never pick on its own.
- **Pause:** resume, restart (asks once), and the current build: weapons, cards taken with counts, fusions.
- **Results:** won or lost in plain words, wave reached, kills, level, and damage by weapon as simple bars, then "Play again".

**Style:** follow `src/ui/page.css` colours and the robot's look: gunmetal panels, worn bone and ochre, crisp cut corners, saturated colour only for energy. It should feel like a machine's control panel, not a web page. System fonts. Rarity is shown by shape or label too, never by colour alone. Short words. No em dashes.

**Rules:** only touch the page when a value changed. Works at 360x640, 390x844, 412x915 and 768x1024 with no overlap or cut text, with phone safe areas. Everything reachable by keyboard with a visible focus ring. `prefers-reduced-motion` respected.

**Look at it yourself:** screenshot every screen at 360x640 and 412x915 with a one-off Playwright script in your scratch space and vite on port 5192, and improve at least twice. Write DOM-free logic (press guard, card text, fusion hint) as separate functions with unit tests. Stop vite when you finish.

**Out of scope:** battle drawing, sound, game rules, menus outside a run.
