# Stage stars and part abilities

## What changed

Campaign wins now earn up to three stars. Each goal persists independently across runs. A new star pays 60 coins at stage 1 and 33 more per stage, reaching 357 at stage 10. I used the existing stage multiplier and kept the payout independent of Ascension. Completing the set pays one Prime crate, including when the last missing goal is the bomb goal. Endless has no stars.

Save repair gives old wins their first star without paying it, removes duplicates and invalid goal numbers, and discards entries for unwon stages. Star income is itemized in the coin total.

The map shows labeled stars. Tapping a stage reveals its goals and payout, with a separate choice button for open stages. Home keeps its existing stage line. Results show one row of goals and animate only new stars when motion is allowed. On screens up to 700 px tall, campaign Results put the full breakdown behind **Run details**.

All six parts have new names and unlock abilities at levels 5, 15 and 25. Power Shot levels and all five gear tiers now boost Power Shot damage. Existing gear perks remain. I used matching gear values for unspecified combat parameters and gave each ability an extra 5 Power for upgrade suggestions.

Parts show the next ability, progress, owned dots, a distinct accent and a highlight one level before an unlock. Focus reveals owned abilities. Tapping opens the gear sheet with all three abilities. Buying an ability from the list, sheet or a suggested upgrade shows the level-up celebration and ability text.

## Final checks

I ran the following checks in parallel.

- `npx tsc --noEmit -p .` passed.
- `npx eslint src --max-warnings 0` passed with no warnings.
- `npx vitest run src/meta src/data src/ui/menu --configLoader native --no-cache` passed all 103 tests in 5 files. I disabled the filesystem module cache because this checkout shares node_modules.
- Vite production bundling with `write: false` passed, transforming 172 modules and producing 4 outputs in memory.
- A Node smoke check with simulated DOM and canvas objects passed for part purchases and feedback, stage labels, expansion, locking and selection, the Results row, the details toggle and Endless.
- Calculated Parts text contrast passed the 4.5 to 1 target. The six accent colors ranged from 7.54 to 10.39 on normal rows and 5.29 to 7.29 on pressed rows.
- `git diff --check` passed.

## Limits and contracts

The sandbox denied Vite permission to listen on port 5210 on both loopback addresses. Playwright Chromium was denied a macOS service registration, WebKit aborted and Firefox was absent. The fallback local preview bundled, but browser access was unavailable. I removed the temporary preview and caches. I could not inspect 390 × 844 screenshots or confirm the 360 × 640 layout, motion, touch or screen-reader behavior on a device.

I did not run the full suite, game UI tests, bots, speed tests, live combat or offline packaging. The existing contracts covered all required fields. No contract edits or other out-of-scope changes are needed for this task.
