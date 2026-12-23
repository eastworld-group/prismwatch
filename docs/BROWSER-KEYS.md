# Prismwatch menu browser test keys

Use quoted attribute selectors such as `[data-key="way-missile"]`. Scope a query to the active panel. Hidden sheets and covered pages may still have nodes in the DOM. Keys are case sensitive and some contain spaces.

## Road and evolution

| Control | `data-key` values |
| --- | --- |
| Open the road from Items | `form-bar` |
| Start a path from Items or Results, or from the sheet | `choose-way` `sheet-way` |
| Choose a path | `way-missile` `way-laser` `way-blade` |
| Start evolution from Items or the sheet | `evolve` `sheet-evolve` |
| Select either picture, confirm, or go back | `choice-0` `choice-1` `choose` `choice-back` |
| Path row | `road-way-0` `road-way-1` `road-way-2` |
| Robot row | `road-robot-0` `road-robot-1` |
| Side path row | `road-side-0` `road-side-1` |
| Final build row | `road-build-0` `road-build-1` |
| Pay for a change or cancel a question | `change` `cancel` |
| Close the comparison | `nice` |

The four rows follow the order in `WAYS` and `road.forks`. Only a dim node opens a paid change. The selected card has `aria-pressed="true"`. The build name depends on the side path.

| What to inspect | Selectors |
| --- | --- |
| Path and fork screens | `.pm-choices` `.pm-ways-list` `.pm-way-card` `.pm-way-ends` `.pm-fork-cards` `.pm-fork-card` |
| Name, lamps and results | `.pm-form-name` `.pm-form-bar` `.pm-form-bar.ready` `.pm-lights` `.pm-lights.ready` `.pm-lights>i.on` `[data-slot]` `.pm-form-progress` |
| Inside the road sheet | `.pm-form-sheet` `.pm-form-preview` `.pm-road` `.pm-road-fork` `.pm-road-label` `.pm-road-row` `.pm-road-choice` `.taken` `.dim` `.ahead` `.pm-road-mark` `[data-way]` `[data-ask]` |
| Reveal and comparison | `.pm-moment[data-size="evolve"]` `.pm-evolution` `.pm-evo-stage` `.pm-evo-items` `.pm-evo-old` `.pm-evo-new` `.pm-dust` `.pm-evolution.compared` |
| Part changes | `.pm-part-note` `.pm-snap-preview` `.pm-snap-on` `.pm-fit-part` |

## Other menu controls

| Control | `data-key` values |
| --- | --- |
| Tabs | `tab-rusty` `tab-home` `tab-rewards` |
| Page links, hidden when a group has only one page | `page-items` `page-robots` `page-wall` `page-home` `page-crates` `page-goals` |
| Home and navigation | `robot` `offer` `play` `new-run` `settings` `done` `sheet` |
| Other questions and reveals | `confirm` `continue` |
| Items and results | `merge-all` `merge` `wear-best` `wear` `wear-it` |
| Worn places | `slot-gun` `slot-pack` `slot-armour` `slot-core` `slot-helmet` `slot-glove` |
| Suggested levels | `raise-gun` `raise-pack` `raise-armour` `raise-core` `raise-helmet` `raise-glove` |
| Levels on the sheet | `level-gun` `level-pack` `level-armour` `level-core` `level-helmet` `level-glove` |
| Robots | `robot-prev` `robot-next` `collect` `goal` `build-hero` `partner` `hunt` |
| Rewards | `open-all` `claim` `patrol` `all` |
| Chests | `crate-salvage` `crate-prime` |
| Chests | `buy-salvage` `buy-prime` |
| Chests | `open-salvage` `open-prime` |
| Wall | `pad-0` `pad-1` `pad-2` `pad-3` `back` `turret` `put` `upgrade` |
| Wall gun details | `turret-missile-rack` `turret-chatter-gun` `turret-cold-lamp` `turret-spark-pole` `turret-repair-crane` `turret-scrap-mortar` |
| Wall purchases | `buy-missile-rack` `buy-chatter-gun` `buy-cold-lamp` `buy-spark-pole` `buy-repair-crane` `buy-scrap-mortar` |
| Stage map | `map` `endless` `asc-up` `asc-down` `chapter-up` `chapter-down` |
| Starter families | `colour-fire` `colour-ice` `colour-shock` `colour-blast` `colour-swarm` `colour-force` `colour-city` |
| Guide | `guide` `chapter-items` `chapter-run` `chapter-guns` `chapter-cards` |
| Settings | `save-text` `reset-word` `pm-set-sound` `pm-set-music` `pm-set-effects` `set-shake` `set-flashes` `set-vibration` |
| Settings choices | `set-Speed-1` `set-Speed-2` `set-Speed-4` `set-Soundtrack-march` `set-Soundtrack-neon` `set-Soundtrack-drone` `set-Text size-normal` `set-Text size-large` `set-Skill button-left` `set-Skill button-right` |

## Stage keys

| Stage | Show details and choose |
| --- | --- |
| 1 | `stage-1` `choose-1` |
| 2 | `stage-2` `choose-2` |
| 3 | `stage-3` `choose-3` |
| 4 | `stage-4` `choose-4` |
| 5 | `stage-5` `choose-5` |
| 6 | `stage-6` `choose-6` |
| 7 | `stage-7` `choose-7` |
| 8 | `stage-8` `choose-8` |
| 9 | `stage-9` `choose-9` |
| 10 | `stage-10` `choose-10` |
| 11 | `stage-11` `choose-11` |
| 12 | `stage-12` `choose-12` |
| 13 | `stage-13` `choose-13` |
| 14 | `stage-14` `choose-14` |
| 15 | `stage-15` `choose-15` |
| 16 | `stage-16` `choose-16` |
| 17 | `stage-17` `choose-17` |
| 18 | `stage-18` `choose-18` |
| 19 | `stage-19` `choose-19` |
| 20 | `stage-20` `choose-20` |
| 21 | `stage-21` `choose-21` |
| 22 | `stage-22` `choose-22` |
| 23 | `stage-23` `choose-23` |
| 24 | `stage-24` `choose-24` |
| 25 | `stage-25` `choose-25` |
| 26 | `stage-26` `choose-26` |
| 27 | `stage-27` `choose-27` |
| 28 | `stage-28` `choose-28` |
| 29 | `stage-29` `choose-29` |
| 30 | `stage-30` `choose-30` |

## Bag keys

A tile exists only for spare copies. The number at the end is the tier, from D through SSS. Weapon and backpack keys follow the current robot.

### rook

| Place | Tile keys |
| --- | --- |
| gun | `item-rook-gun:1` `item-rook-gun:2` `item-rook-gun:3` `item-rook-gun:4` `item-rook-gun:5` `item-rook-gun:6` `item-rook-gun:7` |
| pack | `item-rook-pack:1` `item-rook-pack:2` `item-rook-pack:3` `item-rook-pack:4` `item-rook-pack:5` `item-rook-pack:6` `item-rook-pack:7` |
| armour | `item-rook-armour:1` `item-rook-armour:2` `item-rook-armour:3` `item-rook-armour:4` `item-rook-armour:5` `item-rook-armour:6` `item-rook-armour:7` |
| core | `item-rook-core:1` `item-rook-core:2` `item-rook-core:3` `item-rook-core:4` `item-rook-core:5` `item-rook-core:6` `item-rook-core:7` |
| helmet | `item-rook-helmet:1` `item-rook-helmet:2` `item-rook-helmet:3` `item-rook-helmet:4` `item-rook-helmet:5` `item-rook-helmet:6` `item-rook-helmet:7` |
| glove | `item-rook-glove:1` `item-rook-glove:2` `item-rook-glove:3` `item-rook-glove:4` `item-rook-glove:5` `item-rook-glove:6` `item-rook-glove:7` |

### juno

| Place | Tile keys |
| --- | --- |
| gun | `item-juno-gun:1` `item-juno-gun:2` `item-juno-gun:3` `item-juno-gun:4` `item-juno-gun:5` `item-juno-gun:6` `item-juno-gun:7` |
| pack | `item-juno-pack:1` `item-juno-pack:2` `item-juno-pack:3` `item-juno-pack:4` `item-juno-pack:5` `item-juno-pack:6` `item-juno-pack:7` |
| armour | `item-juno-armour:1` `item-juno-armour:2` `item-juno-armour:3` `item-juno-armour:4` `item-juno-armour:5` `item-juno-armour:6` `item-juno-armour:7` |
| core | `item-juno-core:1` `item-juno-core:2` `item-juno-core:3` `item-juno-core:4` `item-juno-core:5` `item-juno-core:6` `item-juno-core:7` |
| helmet | `item-juno-helmet:1` `item-juno-helmet:2` `item-juno-helmet:3` `item-juno-helmet:4` `item-juno-helmet:5` `item-juno-helmet:6` `item-juno-helmet:7` |
| glove | `item-juno-glove:1` `item-juno-glove:2` `item-juno-glove:3` `item-juno-glove:4` `item-juno-glove:5` `item-juno-glove:6` `item-juno-glove:7` |

### nix

| Place | Tile keys |
| --- | --- |
| gun | `item-nix-gun:1` `item-nix-gun:2` `item-nix-gun:3` `item-nix-gun:4` `item-nix-gun:5` `item-nix-gun:6` `item-nix-gun:7` |
| pack | `item-nix-pack:1` `item-nix-pack:2` `item-nix-pack:3` `item-nix-pack:4` `item-nix-pack:5` `item-nix-pack:6` `item-nix-pack:7` |
| armour | `item-nix-armour:1` `item-nix-armour:2` `item-nix-armour:3` `item-nix-armour:4` `item-nix-armour:5` `item-nix-armour:6` `item-nix-armour:7` |
| core | `item-nix-core:1` `item-nix-core:2` `item-nix-core:3` `item-nix-core:4` `item-nix-core:5` `item-nix-core:6` `item-nix-core:7` |
| helmet | `item-nix-helmet:1` `item-nix-helmet:2` `item-nix-helmet:3` `item-nix-helmet:4` `item-nix-helmet:5` `item-nix-helmet:6` `item-nix-helmet:7` |
| glove | `item-nix-glove:1` `item-nix-glove:2` `item-nix-glove:3` `item-nix-glove:4` `item-nix-glove:5` `item-nix-glove:6` `item-nix-glove:7` |

### hive

| Place | Tile keys |
| --- | --- |
| gun | `item-hive-gun:1` `item-hive-gun:2` `item-hive-gun:3` `item-hive-gun:4` `item-hive-gun:5` `item-hive-gun:6` `item-hive-gun:7` |
| pack | `item-hive-pack:1` `item-hive-pack:2` `item-hive-pack:3` `item-hive-pack:4` `item-hive-pack:5` `item-hive-pack:6` `item-hive-pack:7` |
| armour | `item-hive-armour:1` `item-hive-armour:2` `item-hive-armour:3` `item-hive-armour:4` `item-hive-armour:5` `item-hive-armour:6` `item-hive-armour:7` |
| core | `item-hive-core:1` `item-hive-core:2` `item-hive-core:3` `item-hive-core:4` `item-hive-core:5` `item-hive-core:6` `item-hive-core:7` |
| helmet | `item-hive-helmet:1` `item-hive-helmet:2` `item-hive-helmet:3` `item-hive-helmet:4` `item-hive-helmet:5` `item-hive-helmet:6` `item-hive-helmet:7` |
| glove | `item-hive-glove:1` `item-hive-glove:2` `item-hive-glove:3` `item-hive-glove:4` `item-hive-glove:5` `item-hive-glove:6` `item-hive-glove:7` |

### isla

| Place | Tile keys |
| --- | --- |
| gun | `item-isla-gun:1` `item-isla-gun:2` `item-isla-gun:3` `item-isla-gun:4` `item-isla-gun:5` `item-isla-gun:6` `item-isla-gun:7` |
| pack | `item-isla-pack:1` `item-isla-pack:2` `item-isla-pack:3` `item-isla-pack:4` `item-isla-pack:5` `item-isla-pack:6` `item-isla-pack:7` |
| armour | `item-isla-armour:1` `item-isla-armour:2` `item-isla-armour:3` `item-isla-armour:4` `item-isla-armour:5` `item-isla-armour:6` `item-isla-armour:7` |
| core | `item-isla-core:1` `item-isla-core:2` `item-isla-core:3` `item-isla-core:4` `item-isla-core:5` `item-isla-core:6` `item-isla-core:7` |
| helmet | `item-isla-helmet:1` `item-isla-helmet:2` `item-isla-helmet:3` `item-isla-helmet:4` `item-isla-helmet:5` `item-isla-helmet:6` `item-isla-helmet:7` |
| glove | `item-isla-glove:1` `item-isla-glove:2` `item-isla-glove:3` `item-isla-glove:4` `item-isla-glove:5` `item-isla-glove:6` `item-isla-glove:7` |

### bram

| Place | Tile keys |
| --- | --- |
| gun | `item-bram-gun:1` `item-bram-gun:2` `item-bram-gun:3` `item-bram-gun:4` `item-bram-gun:5` `item-bram-gun:6` `item-bram-gun:7` |
| pack | `item-bram-pack:1` `item-bram-pack:2` `item-bram-pack:3` `item-bram-pack:4` `item-bram-pack:5` `item-bram-pack:6` `item-bram-pack:7` |
| armour | `item-bram-armour:1` `item-bram-armour:2` `item-bram-armour:3` `item-bram-armour:4` `item-bram-armour:5` `item-bram-armour:6` `item-bram-armour:7` |
| core | `item-bram-core:1` `item-bram-core:2` `item-bram-core:3` `item-bram-core:4` `item-bram-core:5` `item-bram-core:6` `item-bram-core:7` |
| helmet | `item-bram-helmet:1` `item-bram-helmet:2` `item-bram-helmet:3` `item-bram-helmet:4` `item-bram-helmet:5` `item-bram-helmet:6` `item-bram-helmet:7` |
| glove | `item-bram-glove:1` `item-bram-glove:2` `item-bram-glove:3` `item-bram-glove:4` `item-bram-glove:5` `item-bram-glove:6` `item-bram-glove:7` |
