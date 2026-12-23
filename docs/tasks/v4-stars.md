# Task: three stars a stage, and parts that do something

Read `AGENTS.md`, `docs/GDD.md`, then `src/contracts/{save,meta,content,sim}.ts`. The contracts already hold every new field. Do not change them.

You may edit only: `src/meta/**`, `src/data/economy.ts`, `src/data/gear.ts`, `src/data/data.test.ts`, `src/ui/menu/**`, `src/styles` files the menu already owns, and this task's report `docs/reports/v4-stars.md`. No commits, no installs, no deploy.

## Why
The player says all upgrades feel the same ("+10%", "+3%") and that nothing pulls them back to a stage they have won.
The player does not want to use their hands: the robot aims, fires the Power Shot and uses its skill by itself, and upgrades decide the fight. Every third Power Shot is golden by itself. So never write text that asks for aiming or timing.
Few things on a screen, big clear words, no clutter.

## 1. Stars
- `STAR_GOALS` in `src/data/economy.ts`, in this order: `Win`, `Let no bomb through`, `Win with half the city standing`. The last two also need a win. They read `RunResult.won`, `bombs.landed === 0`, and `hp >= maxHp / 2`.
- Any run can add any star. They are kept in `Save.stars[stage]`. Endless earns none.
- Each star pays once: coins that grow with the stage (`ECONOMY.star`, about one good upgrade), and the third star of a stage also pays one prime crate (use the existing `Rewards.crates` with a `why`).
- A stage won in an older save counts its first star as owned, without paying it again. `clean()` must repair bad data: unknown numbers, repeats, stages that were never won.
- `Rewards.stars` and `MetaInfo.stages[].stars` as described in the contract. Coins must appear in `Rewards.parts` so they add up.
- Stage map (the sheet behind the stage line on Home): three small stars for each stage, filled or empty, with a text label for screen readers. Tapping a stage shows its three goals next to the stars.
- Results: one row of three stars with their goals. A fresh one pops in with a short animation (respect reduced motion). Keep it to one row, it must not make the page scroll on 360x640.
- Home: nothing new, except the stage line may show the three stars if it stays on one line at 320 px.

## 2. Parts
The slot ids stay. Names say what they do. Update `PARTS`:

| slot | name | stat | each level | level 5 | level 15 | level 25 |
|---|---|---|---|---|---|---|
| barrel | Firepower | Damage | +10% damage (as now) | Finishes machines below 6% health | What the gun points at loses its armour | Every 12th shot hits 6 times as hard |
| loader | Trigger | Fire rate | +3% (as now) | Every wave opens with 6 missiles | 4 missiles at what the gun points at, every 6 s | A golden Power Shot makes weapons 40% faster for 2 s |
| plating | City wall | City health | +8 (as now) | The first hit of a wave repairs 6 | A hit on the city throws machines back, every 10 s | Survive one deadly hit a run |
| generator | Energy core | Energy | as now | Every 30 kills give 6 energy | A pulse hits everything every 8 s | 1 more card to choose from |
| optics | Power Shot | Power Shot damage | +8% `power-damage` instead of lock bonus | Power Shots are 20% wider | Power Shots go off again for 35% | A golden shot gives 60% of the charge back |
| toolkit | Repair crew | Repair | +1 (as now) | Every bomb shot down repairs 4 | 1 more reroll each run | A hit on the city fires 10 missiles, every 6 s |

- All of these use hooks, stats and flats that exist (`execute`, `armour-break`, `tenth-shot`, `opening-salvo`, `reserve-rack`, `power-rush`, `emergency-weld`, `repulse`, `spare-heart`, `salvage`, `pressure-valve`, `power-size`, `power-echo`, `power-chain`, `bomb-heal`, `counterweight`). See the cards in `src/data/cards.ts` for the parameter names. `optics` gear tiers also give `power-damage` now: 8, 18, 35, 60, 100%. Its perks stay.
- `src/meta/config.ts` adds every mark reached to `effects`. A level bought up to a mark must raise `power` more than a plain one, so the suggestions prefer it.
- Parts page: each row shows a picture, the name, now to after, the button, and one line: the next ability and at which level ("Level 5: Finishes machines below 6% health"), with a thin bar of the levels towards it. When the next level is the mark, the line lights up. Abilities already owned show as filled dots, and their texts appear when the row is tapped or focused. Six rows must stay calm to read.
- Each part gets its own colour accent, so the six are told apart at a glance. Check contrast (4.5:1 for text).
- The purchase of a mark gets the stronger existing feedback (the one used for level-up), with the ability in words.

## Checks
Update and add tests for all of this, including an old save without `stars`, prices adding up, and marks reaching the run config. Run `npx tsc --noEmit -p .`, `npx eslint src --max-warnings 0`, `npx vitest run src/meta src/data src/ui/menu`. Failing tests in `src/ui/game` and `tools/bots` are known and are being fixed by someone else: leave them. If you can, take pictures of the Parts page and the map with `npx vite --port 5210 --strictPort` and Playwright at 390x844 and look at them. Stop only programs you started.

Report in `docs/reports/v4-stars.md`: what changed, what you checked and its result, what you did not check, and anything in the contracts that got in the way.
