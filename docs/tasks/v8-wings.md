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

## After the first round: twelve good ideas, not yet wings
- **Root and height.** Both wings grow from one yoke across his shoulder blades. The near wing now starts at the hip and reads as a tool on his belt. Spars leave from behind the shoulders, y 85 to 105, go outward and up on the left, outward and slightly up on the right, passing behind the arm and below the gun.
- **Size.** Form 7 spans nearly the whole width with bleed 45 (the limit is now 45). Form 6: 36, form 5: 24, form 4 folded inside the canvas. At form 7 the wings are the largest thing in the picture and he still reads first, because they are darker behind him.
- **One pair.** Left and right are the same machine seen in perspective, balanced around his spine.
- **Glory.** The last form needs its moment: lit working ends, prism edge, one shape that rises above his head on the left side.

## Upgrades you can see during a run
Weapons picked in a run get bolted onto him and grow. Export from `registry.ts`:
`getMountArt(weapon: WeaponId, rank: 1 | 2 | 3 | 4 | 5): { svg: string; box: 60 }`, a 60 x 60 drawing, foot of the bracket at (30, 54), pointing up. All twelve weapons, each clear at 14 pixels. Every rank adds a visible piece: 1 bare device on a bracket, 2 second barrel or coil, 3 enamel casing and gauge, 4 brass and a larger head, 5 lit and hot. Same engineering style as the wings.
And `MOUNT_SPOTS`: six places in art coordinates with a small turn, in filling order, that stay clear of face, gun and flames in both poses (left bottle top, right bottle top, near shoulder, far shoulder, belt left, belt right). Weapons already in the outfit take the first places.
Test: valid svg, five different drawings for each weapon, no two weapons alike.
