# Task: home, upgrades, results and everything around the battle

**You own:** `src/ui/**` except `page.css`, plus `dev-ui.html`. Read `src/ui/game` first: keep its look (plates with cut corners, gunmetal, worn bone, ochre, colour only for energy), its press guard and its helpers. Contracts: `src/contracts/meta.ts`, `view.ts`, `save.ts`. The rules are finished in `src/meta/index.ts`: use a real `createMeta` with an in-memory box, and never repeat a rule or price in the UI.

**The feeling:** the player should always see one thing they can almost afford, and starting a run takes one tap. Growth must be visible. Never nag, never guilt.

1. **Battle HUD** (`src/ui/game`): skill button (big, right thumb, cooldown ring, key `Space`), barrier on the base bar, cores ("Core" mark on the next pick), all 9 weapons and 5 slots, boss-friendly layout. `#stage` can now be taller than 9:16: the HUD sits in the extra sky on top (`--field-top` gives its height, may be 0). Up to 5 cards in a choice, still readable. Left-handed and large text settings. Remove `showResult` from here. Add "Leave" to the pause menu, with a confirm.
2. **`src/ui/menu/index.ts`** exports `createMenu(parent, meta, actions): Menu`.
   - **Home:** the chosen robot, large and alive (breathing, art from `src/art/registry.ts`), stage picker with name, boss and best wave, one big Play. Scrap at the top. Tabs only for open features, with a small badge when something is affordable.
   - **Robots:** all six, locked ones as silhouettes with how to get them. Level up with a preview of the next look, passive, skill and its 3 upgrades. The moment a look changes (levels 4, 7, 10) is a celebration.
   - **Weapons:** loadout slots, reachable fusions, each weapon's level, next gain, and A or B for each trait, both readable before choosing.
   - **Base:** 5 branches of 8, clear path, refund.
   - **Modules:** the offer (pick 1 of 3), collection, 3 slots.
   - **Goals:** orders with progress, achievements, mastery.
   - **Settings:** every setting, export and import as text with copy and paste, reset with a typed confirm, credits line.
   - **Results:** won or lost in one word, Scrap counting up by part, unlocks one at a time (big for a robot, small for an order; a tap skips ahead), damage by weapon, next goal bar, then **Play again** as the main button (next stage after a first win) and Upgrade with a badge.
3. **First run:** no menu. The very first launch goes straight into battle (the lead wires that). Teach by doing, one short line at a time in the HUD: "Hold the sky to aim" until done once, "Pick a card", and at the first boss "Hold on the ring to stop the attack". Store in `save.seen`.
4. **Locked things** never show as empty tabs. A newly opened feature gets one line of explanation the first time.
5. Accessible: real buttons and headings, focus visible, reduced motion, 48 px targets, contrast 4.5:1, nothing by colour alone.

**Check by looking:** extend `dev-ui.html` with every screen for a new, a middle and a complete save. Capture at 360x640, 390x844, 412x915 and 768x1024; no overlap or cut text; look at them and improve at least twice. Test touch flows in WebKit with taps.
