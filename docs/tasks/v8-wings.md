# Task: wings that are machines

The player's verdict on the present wings: weak design, needs to be more technical and more creative. The cause: `wings()` in `src/art/hero/pack.ts` is one gold feather, copied, for all six suits. It says angel, not engineer, and tells nothing about the path. Throw it away completely. No feathers, no bird or angel shapes, no all-gold surfaces.

**Your paths:** as in `v8-hero.md`. Put the wings in their own file, `src/art/hero/wings.ts` (split it if it grows large).

## Every wing is engineered
You can see how it works: a root gearbox bolted to the rocket pack, a load-bearing main spar, a hinge with a hydraulic ram, ribs, skin panels with rivets and one access hatch, a control surface, a working end (nozzle, lamp, rail, blade). Real thickness and a dark underside. Parts overlap in the right order and nothing floats.
Colours: gunmetal and polished steel structure, enamel panels in the suit's colour, brass only for joints, rims and gauges. Tier 7 earns white gold edges and prism light, still on the same machine.

## Six machines, one for each suit, with two layouts for its builds
| Suit | Machine | Build 0 | Build 1 |
|---|---|---|---|
| rook | Bomber wing: thick box spar, missile rails below | Siege: one long swept slab, one heavy rocket on each side | Bombard: short biplane, two decks with struts and wires, a row of bombs |
| hive | Launch frame: open hexagon cells, each cell a tube | Swarm: four narrow dragonfly frames, many small tubes | Queen: two broad frames with docked drones |
| juno | Racing wing: knife-thin, air intakes, burners on the trailing edge | Needle: one long forward-swept blade | Inferno: three swing-wing blades with fire in the gaps |
| isla | Radiator: glass cooling tubes between brass ribs, frost on the edge | Fan: a wide open Deco sunburst | Glacier: stepped upright panels like a skyscraper |
| nix | Rotors: ringed propellers on folding arms | Twin: two rings on each side | Reaper: one large ring with crescent blades |
| bram | Foundry wing: boiler plate, steam pipes, gear teeth | Guillotine: half a giant saw wheel on each side | Foreman: folding armour shutters like a gate, lit windows |

These are starting points. Improve them where you have a stronger idea, but the six must stay six different outlines, and each must show what the suit does.

## Growing: the same machine unfolds
Tier 4: folded on the pack, only spar, gearbox and first panels. Tier 5: half open. Tier 6: fully open, working ends hot. Tier 7: extra segment deployed, all lamps lit, prism edge. A player who looks at tier 4 can guess what is coming.

## Limits
- Same part `wings`, behind everything, same bleed as before. Keep the head, the raised gun and its muzzle, and both rocket flames clear: put the mass to the sides and low, not behind the gun.
- He is about 100 pixels tall in battle: three or four large shapes per wing first, detail second. Asymmetric perspective is fine: the far wing smaller and darker.
- A whole outfit stays within the byte limit. Deterministic, no copied design, no film or brand reference.

## Prove it
Look at `shots/forms.png` and `shots/finals.png` after every round, at full size and as silhouettes. Hard questions: Can I name the suit from the black outline alone? Are builds 0 and 1 different at a glance? Would an engineer believe the hinge? Does anything still look like a feather? At least four rounds. Extend `art.test.ts`: twelve different wing outlines, four tiers each different.
