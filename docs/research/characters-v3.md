# Character audit, version 3

Asked for by the player before anything else: "go thorough on the character design first, the rig, the upgrade stuff". Looked at: every robot at every look, silhouettes, three poses each, full gear, and real battle size on a phone (about 45 x 70 points).

## What is good and stays
- Rusty. Sad, funny, and visibly better after each of his three looks.
- Six robots that cannot be confused when new: castle knight, racer, builder, insect, ice mage, horned invader. One colour each.
- Joints turn without gaps.

## What is wrong
| # | Finding | Why it matters | Fix |
|---|---|---|---|
| 1 | The gun does not show the path. Both Blade robots have no blade, Juno (laser) holds a machine gun, Rook's missile gun glows like a laser | The player cannot see what they chose | Every main gun is redrawn as the weapon it fires, and changes shape at purchase 16 |
| 2 | Buying a weapon changes nothing on the robot. All six carry the same kind of rack from the start | "I just click, I do not know what I am clicking" | Four mounts: second and third weapon on the shoulders, side weapons on the hips. An empty mount is empty |
| 3 | The six final machines fill the whole frame. As silhouettes they are blocks, and no bigger than the robot at purchase 6 | The end of the road should be an "oh wow" | A `wings` layer that may leave the frame, a calmer body, and a home screen that shows a final machine larger |
| 4 | Legendary gear puts the same gold plates over face, chest and shoulders of all six | At the end every robot looks the same | Gear becomes trim: bands, edges and stones in the tier's colour. Never over the face or the heart |
| 5 | One way of moving for all. Wheels, skirts, insect legs and wings are painted onto the body | A castle and a mage breathe alike | `legs` and `wings` are parts of their own, and each robot has a `Motion` |

## The language, from now on
| What the player sees | What it says |
|---|---|
| Body shape | How far down the path |
| Gun in the hand | The main weapon, and how it was rebuilt |
| Shoulders and hips | Every other weapon carried |
| Badge on the chest strap | What the robot is for (purchase 18) |
| Colour of the trim | How good the gear is |
| Wings beyond the frame | The final machine, and nothing else |
