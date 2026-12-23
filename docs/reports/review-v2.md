# Second version, cross-review

## A Claude agent reviewed Codex's battle and progress rules
5 findings, all fixed. None could lose progress: 235,000 random progress actions and about 200 random runs found nothing lost, negative or paid twice.
1. Auto-aim stuck to enemies too low at the side to be hit. It now leaves them.
2. A card could make a worn Thumper weaker. It is no longer offered with one.
3. A mission could ask for a fusion before any path could make one.
4. "Slide to turn the gun" showed while Auto-aim was on.
5. A piercing slug hit the next enemy in the same tick at any distance. It now carries on 160 units.

## Codex reviewed Claude's menus, input, session and picture code
12 findings, all fixed.
1. Choosing a path within a second of level 5 could freeze the whole menu.
2. "Merge all" worked while it was still invisible.
3. Results could open older crates, or none and then fail.
4. A double tap on Merge merged twice, across two tiers.
5. A double tap on Buy bought the next suggestion too.
6. A slide cut off by a card choice made the next aim jump.
7. Opening one crate of several left no way back without opening the rest.
8. The end of a quick flick was ignored, or taken for a tap.
9. A boss warning lost up to 5 of its 120 ticks at x4.
10. Large text could be cut off when choosing a path.
11. The patrol button stayed off after coins had come in.
12. Home named an Ascension level that Endless does not use.

Every fix in both lists has a test, except the double tap on Merge (it uses the same guard as Buy, which has one), the patrol button and the Ascension label.

## Found while checking the fixes
The first fix for Auto-aim divided by zero when an enemy stood right on the gun, which stopped a run. Simulated players found it. It is fixed and has a test.

## Rejected
Nothing.

## Not reviewed by a second model
The fixes above, sound, the drawings, and balance (measured with simulated players only).
