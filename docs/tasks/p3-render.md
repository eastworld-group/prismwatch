# Task: draw everything new in the battle

**You own:** `src/render/**`, `dev-render.html`, and the `#stage` rules in `src/ui/page.css`. Read the code you or an earlier worker wrote there first; keep its approach (one atlas, batched quads, nothing created during play).

1. **Fill the phone.** `#stage` becomes as wide as the screen up to 9:16 and as tall as the screen up to 9:20. The 540x960 field sits at the bottom of it. The extra height on top is more sky, so the HUD there no longer covers the fight. Enemies are visible as they fly through it. Input maps to field units as before. Respect safe areas. Export the field's place as CSS variables `--field-top` and `--field-h` on `#stage` for the menus.
2. **Robots:** implement `prepare(robot, robotLevel, look)`. Art comes from `src/art/registry.ts`: `getRobotArt(id, tier)`, tier 0 to 3 for levels 1, 4, 7, 10. Another worker is drawing them with the same sockets as Rook. Until then the registry falls back to Rook. Five sky and city looks: night, dusk, ice, furnace, void.
3. **Weapons:** flame cone, rail line with recoil and afterglow, lightning (jagged, flickers between 2 shapes), gravity charge with a swirling pull patch, barrier arc over the city that cracks as it weakens and bursts. Draw `ground` patches: fire, frost, pull, mine. Drones and bolts have their own shapes. Bolts are clearly hostile: outlined dark with a hot core.
4. **Enemies:** warden with a visible shield, splitter with a seam, mender with a tether to what it heals (nearest hurt enemy is close enough), weaver, bomber that glows before it fires. All tellable by silhouette alone at phone size.
5. **Six bosses**, big (radius 80 to 100), each a different silhouette, drawn in code, with moving parts and damage states, and a changed look in the second half. Start from the silhouette ideas in `docs/reports/progression-codex.md` section 5. Boss health bar at the top of the field with its name.
6. **Warnings:** one language for every boss. Marks are rings that fill clockwise as they are lit, pulse, and carry a "hold here" bracket. A ring around the boss counts down. Drawn above every weapon effect. Stopping an attack is a big moment: shatter, stagger, "STOPPED". An unstopped one is too.
7. **Skills:** all 6, each filling the screen for a moment without hiding warnings. **Core drop**, **boss entrance** (name card, 1.2 s, does not pause), **boss death** (the biggest explosion in the game, slow for the eye, not the sim).
8. **Juice pass:** more particles when builds go wild, kill streak glow on the city, muzzle flashes per weapon. Read `settings` through a new optional export `setViewSettings({ shake, flashes, effects })`; `effects` fades weapon light, never enemies or warnings.

**Budget:** 60 frames a second with 400 enemies and 600 projectiles at 4 times CPU slowdown in Chromium. Under 6 full-screen light layers at once.

**Check yourself by looking:** extend `dev-render.html` with scenes for each weapon, enemy, boss (each attack, first and second half), skill and look. Capture at 540x960 and 390x844, look at the pictures, improve at least twice. Report honestly what still looks weak.
