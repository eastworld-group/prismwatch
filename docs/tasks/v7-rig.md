# Task: paint Rusty on a real skeleton

The materials, clothes, helmet, weapons and light of version D are liked. The body under them is not: arms of loose sausages, a far arm that grows out of the waist, fists beside the grips, both legs from one point with a bulge between them, knees that break where breeches meet boots, feet that point away from each other, a torso too small for the legs, and a pack that floats beside him.

`docs/design/style-d/rig.mjs` is the new skeleton. It has fixed bone lengths, seven poses, calculated elbows and knees, hands on the grips and one ground. `node docs/design/style-d/rig.mjs <folder>` draws the bare figures. **Look at them first.**

## Rules
1. **Every part is painted from the joints of `skeleton(name)`.** Rewrite how `draw.mjs` places parts. No part has its own free position or angle. The bones, their lengths and the checks in `faults()` are fixed. Poses may be changed by a few points when a weapon needs it, if all checks still hold.
2. **Arms and legs are one continuous form.** Start from `limb()`: one closed sleeve from shoulder to wrist, one trouser leg from hip into the boot. Folds, light and seams lie inside that shape and gather at elbow, knee and crotch. The shoulder cap sits on the shoulder joint and covers the seam to the jacket. Nothing swells between joints.
3. **The torso is a chest and a pelvis**, wide at the shoulders, narrow at the belt, turned a little to the right. The jacket hangs from both shoulders and ends just under the belt. The far shoulder is visible or clearly implied behind the chest. Legs leave the pelvis at two separate hips. No bulge.
4. **Boots continue the shin** at the same angle, bend at the ankle, and both toes point to the right, the near one a little more towards the viewer. Soles lie flat on `GROUND`. A soft contact shadow under each standing foot.
5. **Hands hold.** Draw a grip on every weapon at the palm. Order: back of the hand or fingers behind the grip, the grip, then the fingers around it in front. The wrist follows the forearm. The free hand is a relaxed fist or rests on the belt.
6. **The pack sits on the back**: behind the torso, its top at shoulder height, tilted exactly like the spine, half hidden by the near shoulder. Two straps go over the shoulders and one round the waist, and you can see where they are fastened. Flames follow the axis of the bottles.
7. **Order of layers**: pack, far arm and far hand (behind the weapon or in front of it, as the grip needs), far leg, near leg, torso, head, weapon, near arm. The far side is one step darker and cooler, so that near and far read at once.
8. **Head**: on the neck joint, its size from `BONES.head`, tilted with the pose. The collar hides the neck. No long black neck.
9. Everything stays inside the frame. Launchers may be shorter than the boxes in the bare figures.
10. Build the parts for the game: ids `pack`, `farArm`, `farHand`, `farLeg`, `nearLeg`, `torso`, `head`, `weapon`, `nearArm`, `nearHand`, each one group.

`7-scene.svg` uses the pose of `8-wings` with the gear of picture 3.

## Work in two steps
**First** paint only big flat shapes on the bones, look at the sheet, and correct the body until all seven figures would convince as clothed people without any detail. **Then** bring back the materials. At least three rounds for each step. The sheet `shots/style.png` shows below the figures your painting with the bones laid over it: shoulders, elbows, wrists, hips, knees and ankles must lie inside the right part.

You cannot start a browser. A service draws the sheet some seconds after you write the files. Do not commit, install or deploy. Finish with a short report: what you changed, and which figure is still the weakest.

# Second round: the lead's review
The bodies stand now. The lead changed four poses in `rig.mjs` (1, 2, 3, 6): straight legs, a wide stance, no more crouching. Keep these legs. What is still wrong, most important first:
1. **The pack is the star of the upgrade story, and in 2 and 3 it is almost hidden.** Move it out to the left and up, so that both noses rise above the shoulder line and at least 60% of the near bottle can be seen. It stays strapped on and parallel to the spine. Each step must be clearly bigger: 1 a dented bottle on a rope, 2 two slim steel bottles, 3 two brass ones with the turbine, 4 and 8 the largest.
2. **Hands.** At the moment a fist hangs beside or under the weapon. Draw a visible grip that leaves the weapon and ends in the fist: palm behind it, four fingers across it, thumb on top. Front hand of a launcher: the palm carries the barrel from below, fingers come up on the near side. The popgun has a pistol grip inside the fist, not next to it.
3. **Launcher in 2 and 3** is held at the crotch. Hold it at the ribs: rear grip beside the lower ribs with the elbow back, front hand under the barrel, the furnace in the chest still visible. Change `at` and `angle` in the poses until it does, `faults()` must stay empty.
4. **Arms are too thick**, above all the near upper arm and the elbow. Take away about a fifth, let the forearm taper to the wrist, fewer and larger folds.
5. The near thigh is too smooth and bright beside the busy jacket. Two or three folds from hip and knee are enough. Breeches a little fuller above the knee, that is the costume of the time.
6. In 4 the near fist hangs without a purpose. Give it a job: it holds the strap at the chest, or points to the sky. In 8 as well, but another one.
