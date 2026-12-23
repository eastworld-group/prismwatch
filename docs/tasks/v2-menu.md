# Task: home and all menus. Paths: `src/ui/menu/**`

The look stays (industrial plates, bone and amber on deep teal). What changes is that **home is your robot**. Mobile first: 390 x 844 and 393 x 700 without scrolling on home; also 540 x 960. Thumb targets at least 44 px. Read `src/contracts/meta.ts`: `meta.info` has every price, text and limit, so write no rule twice. `src/meta` is being rewritten in parallel: test against a small fake `Meta` in your tests and a dev page.

1. **Home** (middle tab, named Robot). Coins and settings on top. The robot big in the middle on a workshop pad (`getOutfitArt(info.outfit)`, breathing as today), name, level, and **Power** as one big number that counts up. **Three part slots on each side**: icon, level, tier colour with pips, price, a glow when it can be bought. A tap opens a sheet: what it improves, now and after one level ("+20%" to "+30%"), Upgrade button (stays open, repeated taps are quick), pieces for that slot to wear, Merge. Under the robot one wide button for the robot's own level with the next road step ("Level 4 of 5. At 5: choose a path"). At the bottom the stage with its boss, best wave and four crate milestones on a line, and a big **Play**.
   Every purchase: the number jumps, the robot flashes and hops, the part pops, Power counts up.
2. **Path choice** (Rusty reaches 5): a full-screen moment. Three cards with the robot, its job in one line and its main gun. Tapping one shows its whole road and a clear confirm. Say that it can be changed later and every coin comes back. Then an evolution moment: Rusty shakes, white light, the new robot lands.
3. **Paths** tab: the three paths, the road of 10 steps as a vertical line with reached, next and future steps all visible, the two robots to swap between (outline until owned), open another path, refund.
4. **Weapons** tab: only the weapons of the robot in use and its side slots (closed ones say at which level they open). Level, traits as today.
5. **Crates** tab: crates owned and how to get more, odds on screen, "Epic within N". Opening: a shaking crate, tap, pieces fly out one by one with tier colours, a stronger moment for Rare and up, then where each went. Open all. Below, the gear bag by slot with Merge and Merge all.
6. **Goals** tab: missions, achievements, patrol with a claim button.
7. **Results**: coins counted up, gear and crates found, how far, how near the next milestone, and the best thing to buy now with one tap. Buttons: Upgrade (home) and Play again. After a loss the tone is "look what you can afford now", never punishment.
8. Tabs that are not open yet are hidden; a new one arrives with a short line, as today. Badges show what can be bought, quietly.
9. Settings: Auto-aim and Aim speed (0.5 to 2) in, the old lock options out.

Icons for parts, crates, gear and coins go in your own `src/ui/menu/gearIcons.ts` (code-drawn SVG). `src/ui/game/{dom,presses,icons}.ts` belong to another worker; use them, do not edit them. Animations respect reduced motion. Check with Playwright screenshots and look at them.
