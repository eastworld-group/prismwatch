# Task: battle screen and sound. Paths: `src/ui/game/**`, `src/audio/**`

1. **Room for the sky.** The player says it is too tight. One slim strip on top: wave (15 small ticks, visitors and boss marked), city health, energy with picks owed, coins, pause. At the bottom only small things in the corners: weapon icons with ranks left (small, one row, no empty slots for Rusty), Auto-aim, speed and the skill button right. The Lock meter is gone. Skill button about 64 px, absent when `state.skill` is null. The middle 60% of the width at the bottom stays free for the robot and the thumb. The UI must let touches through to the canvas everywhere else.
2. **Tips**: "Slide to turn the gun" until the player has turned it, "It fires by itself" after that, a tip for boss marks ("Point at the marks"), one for picks. Learned tips never return.
3. **Cards**: as today, but smaller type for tags and clearer numbers. In a visitor draft: who came ("The mechanic", "The dealer") with a small drawn portrait and one line of talk, no reroll or ban, prices (lost health) in red. 
4. All words: see the common file. `lockMode` and everything about the meter goes away. Auto button: "Auto-aim on/off".
5. **Sound**: remove what focus events drove. New: a dull "pop" for the popgun, a falling whistle for a warhead in the last third of its way (at most 2 at once, quiet), a heavy thud when one hits the city, a bright crack when one dies high up; UI sounds `merge`, `crate`, `evolve`. Keep within the loudness limits the tests check.

`src/ui/game/{dom,presses,icons}.ts` are also used by the menus, written by another worker at the same time: keep every name they export. Add an icon for `popgun`. Check with Playwright screenshots at 390 x 844 and 393 x 700 and look at them. A fake state is fine for that.
