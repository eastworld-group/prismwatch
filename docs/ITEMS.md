# Weapons, armour and merging: how Rusty grows

He starts as a bare, rusty machine with a cork popgun. **Everything he becomes hangs on the weapon in his hands and the items he wears.** There are no paths to choose and no questions to answer: find, merge, wear.

## The rules
1. **Six places**: weapon, backpack, armour, core, helmet, glove.
2. **Seven tiers**: D, C, B, A, S, SS, SSS. **Three of the same place and tier make one of the next.** The item that was tapped goes up and keeps its kind, the two others are used up: copies first, then what is not worn.
3. **"Merge all" is safe.** It never uses up a weapon the player may still want: the best copy of one that is at most one tier below his own, the other weapon of the same set, the best copy of each special weapon, a pair that would make a better special one than he has, or armour that a helper is waiting for. After his own weapon it raises the other one of the set first. Those merges he does by hand, because they are a choice.
4. **Every item is good at one thing.** One word says it, one number grows with every tier. Choosing which words to stack is the strategy.
5. **Both weapons of a set, at the same tier from A on, make its special weapon.** It has both words, brings both guns at once and is about a third stronger. It then goes up like any other.
6. **Tiers open with the campaign** (`TIER_OPENS`): D at once, C after 1 stage won, B after 3, A after 6, S after 11, SS after 17, SSS after 24. Nothing merges into a tier that is still closed. An item from an old save or a lucky chest stays his, but sleeps: it works like the highest open tier and wakes up as stages are won. The same goes for place levels (8, and 3 more a stage), wall guns (4, and 1 more a stage), helpers and Rusty's own form (`src/meta/awake.ts`). So nobody can flatten the first stages.
7. **Rusty grows with his weapon.** The first time he holds one of a new tier he takes that form for good: Scrap, Tin, Iron, Steel, Golden, Blazing, Prism, each with a bonus (`FORMS`). From Steel on he flies. He is called after what he holds: "Golden Volcano Rusty".
8. **Loot boxes** come from milestones, missions, bosses and coins, never from real money. The odds are on screen. A prime box always holds a weapon, and about one weapon in three is the kind he holds (`CHEST_GUN`).
9. **Coins raise the place, not the item.** Levels 1 to 60, an ability at 5, 15, 25, 40 and 55. So nothing is lost when he changes a weapon. **All coins come back**: a place or a wall gun can be set back to level 1 for everything it cost, at any time. Spare items can be sold (`SELL`), but never the last weapon.
10. **Two and four pieces of armour of a set** pay a bonus. Four of them, with any weapon and backpack of tier B or better, build the small flying helper of that set. Nothing is used up. "Wear the best" gives up a set bonus only for a piece two tiers better.
11. **Every stage hunts one set** (`huntOf`): half of the armour that drops there belongs to it. The first find of a run goes to the place that is furthest behind.

## The first hour
Run 1: popgun, one chest, a first piece of armour. After run 2: the first weapon, one of three (`FIRST_GUNS`). Boss after boss then gives up his own weapon, in the tier of the one Rusty holds, until all twelve are found by stage 15 (`GUN_STAGES`).

## Twelve weapons
Every weapon starts small and changes with every tier, so the player sees it grow (`steps` in `src/data/items.ts`).

| Set | Weapon | Good at | Tier D | Tier A | Tier SSS |
| --- | --- | --- | --- | --- | --- |
| Rook | Siege Rocket | **Blast** | 1 small rocket | 1 giant rocket | 3 giant rockets |
| Rook | Boulder Thrower | **Bosses** | 1 pebble | 1 huge rock | 3 giant rocks |
| Juno | Lance Laser | **Heat** | 1 beam | 1 beam through 4 more machines | 3 beams through 8 more |
| Juno | Flame Jet | **Burn** | 1 short flame | 1 long flame | 3 very long flames |
| Nix | Blade Thrower | **Speed** | 1 blade | 2 blades | 5 blades |
| Nix | Void Caster | **Pull** | 1 small black hole | 1 wide black hole | 3 wide black holes |
| Hive | Swarm Launcher | **Power Shot** | 2 missiles | 5 missiles | 12 missiles, 2 of them giants |
| Hive | Lightning Coil | **Chain** | 1 bolt, 2 jumps | 1 bolt, 6 jumps | 3 bolts, 10 jumps each |
| Isla | Prism Splitter | **Target** | 2 beams | 5 beams | 9 beams |
| Isla | Frost Lamp | **Slow** | 1 cold beam | 4 cold beams | 8 cold beams |
| Bram | Great Saw | **Width** | 1 small saw | 1 big saw | 2 huge saws |
| Bram | Wall Hammer | **Walls** | Wall guns +30% | Wall guns +100% | Wall guns +200% |

**The swarm** leaves one by one, fans out, and every missile takes a machine of its own that does not have enough coming yet. The giants close each volley. **Ricochets** (cards Bounce and Pinball, and a power-up) jump on to the next machine, or off the side of the field and back to a lone boss. **Power-ups** fall from couriers and small bosses, and Rusty catches them himself: Overdrive, Ricochet, Freeze and Missile rain. Numbers: `src/data/boosts.ts`.

## Six special weapons
| Special weapon | From | Good at |
| --- | --- | --- |
| **Volcano** | Rocket + Boulder | Blast + Bosses |
| **Comet** | Laser + Fire | Heat + Burn |
| **Doomcaller** | Blade + Gravity | Speed + Pull |
| **Stormcaller** | Swarm + Lightning | Power Shot + Chain |
| **Aurora** | Prism + Frost | Target + Slow |
| **Stronghold** | Saw + Fortress | Width + Walls |

## Armour
| Set | Armour | Core | Helmet | Glove |
| --- | --- | --- | --- | --- |
| Rook | **Second life**: survive one deadly hit a run with 10 health → survive one deadly hit a run with 140 health | **Pulse**: a pulse hits everything every 10 s → a pulse hits everything every 5 s | **Size**: power shots are 10% wider → power shots are 100% wider | **Bosses**: +10% damage to bosses → +150% damage to bosses |
| Juno | **Push**: city hits throw machines back, every 13 s → city hits throw machines back, every 4 s | **Opening**: every wave opens with 3 missiles → every wave opens with 24 missiles | **Rush**: golden shots speed up weapons 12% for 1.5 s → golden shots speed up weapons 100% for 3 s | **Luck**: 1 more reroll → 4 more rerolls, 1 more card to choose from, 2 more at the start |
| Nix | **Rage**: below 20% city health, +20% damage → below 50% city health, +150% damage | **Energy**: every 40 kills give 5 energy → every 10 kills give 10 energy | **Critical**: every 20th shot hits 4 times as hard → every 6th shot hits 10 times as hard | **Finish**: finishes machines below 3% health → finishes machines below 25% health |
| Hive | **Revenge**: city hits fire 4 missiles, every 8 s → city hits fire 28 missiles, every 3 s | **Drones**: every 25th kill sends out a drone → every 5th kill sends out a drone | **Fan**: power shots fire 2 more to the sides, at 8% → power shots fire 2 more to the sides, at 80% | **Repair**: the first hit of a wave repairs 2 → the first hit of a wave repairs 28 |
| Isla | **Shield**: every wave starts with a shield, 3% of city health → 22% of city health | **Stun**: every 70 kills stun everything for 0.75 s → every 20 kills stun everything for 2 s | **Freeze**: power shots freeze what they hit for 0.3 s → power shots freeze what they hit for 2.5 s | **Shatter**: slowed machines take 5% more damage → slowed machines take 70% more damage |
| Bram | **Walls**: wall guns are 8% stronger → wall guns are 100% stronger | **Missiles**: 2 missiles at the gun’s target every 6 s → 14 missiles at the gun’s target every 3 s | **Pierce**: the gun’s target loses its armour and takes 2% more damage → the gun’s target loses its armour and takes 30% more damage | **Bombs**: every bomb shot down repairs 2 → every bomb shot down repairs 16 |

## Backpacks
Each brings a second gun that grows with its tier: Rook a Siege Rocket, Juno a Scorch Jet, Nix a Gravity Charge, Hive an Arc Coil, Isla a Cryo Beam, Bram a Rail Driver. If Rusty holds that gun already, the backpack brings another one, and everything the backpack does is for that one. From tier S on, a weapon brings a third gun.

## How he looks
- The set of the weapon decides the shape of everything he wears, the tier of each item how far that part has grown. So he always looks like one robot. With bare hands every piece keeps the style of its own set.
- D and C are bolted onto the small machine. From B on, an item replaces the whole part.
- He stays Rusty: the same goggles, the red scarf, his red glove, his fire in every core.

## Equal strength
`EVEN` and `PACK_POWER` in `src/data/items.ts` hold the strength of every weapon and backpack, measured with `tools/bots/even.ts` on the stages where each tier is worn. The choice is about taste and about what fits together, not about the one right weapon.

Where: types in `src/contracts/{ids,content,save,meta,view}.ts`, numbers in `src/data/items.ts` and `economy.ts`, rules in `src/meta` (`items.ts`, `guns.ts`), drawings in `src/art`, screens in `src/ui/menu`.
