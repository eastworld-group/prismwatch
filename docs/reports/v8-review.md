# Review of version 8

Codex read the new rules, a Claude subagent read Codex's drawings.

## Rules and effects
| Finding | Result |
|---|---|
| A boulder thrown at something beside Rusty rolled from side to side for ever | Fixed: it always climbs. With a test |
| A machine destroyed by a boulder was thrown back before it burst | Fixed, with a test |
| Bursts during a boulder's hits looked for neighbours in old places | Fixed: pushes come after all hits |
| No road could reach the pair Cutting torch any more | Fixed: Nix carries the Rail Driver as third weapon. A test walks every road for every pair |
| An old mission for the Rail Driver could get stuck | Fixed: it goes on with the Gravity Charge, at the same share. With a test |
| Two flames were drawn as one, and too narrow | Fixed: every cone at its true angle |
| Cards that widen the saw did not show | Fixed: the picture uses the numbers of the rules |
| Several giant rockets or black holes flew exactly on top of each other | Fixed: they leave the gun at an angle. With a test |
| A wingmate's rocket could be drawn as the giant one | Fixed |
| Rank texts named totals that were wrong for some types | Fixed: they say what is added |
| The backpack of Nix was still a Rail Quiver, Fortress promised double | Fixed |
| The state hash left out which machines Ambush had already hit | Fixed |
| The power number could fall when Rusty took the suit of his only wingmate | Fixed |
| Small objects are created in every frame while beams burn | **Not changed.** Older than this version, a few short-lived objects, and the speed test passes |

## Drawings
| Finding | Result |
|---|---|
| His hand came off the gun when he aimed to the side | Fixed: the fingers belong to the gun, and the arm reaches exactly to them |
| Weapons picked in the run were mostly hidden behind him | Fixed: six places taken from each suit's own shoulders, belt and pack. Smaller, so the suit stays the main thing |
| The side weapon was drawn twice in battle | Fixed, with a test |
| Menu and battle showed different drawings of the same weapon | Fixed: one set of drawings, the old one is gone |
| The icon of a worn weapon always showed the first type | Fixed, with a test |
| A new core flew to his hip | Fixed: it flies to the fire in his chest |
| The art checker missed broken path numbers and doubled attributes | Fixed, with a test. Edges are measured in a browser by `tools/outfits.mjs` |
| Without a backpack he would hover with a cold engine | **Not changed.** He starts to fly by evolving, and that takes a backpack |
