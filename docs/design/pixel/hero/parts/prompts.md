# Plain outfit trial

Run `python3 compose.py` with Pillow 10.1 or newer to rebuild [the comparison](trial.png). Only the original-painting columns read from `../plain/`.

## Registration

All coordinates are integer pixels starting at the top left. The standing helmet-to-sole height is 100 pixels. The common foot anchor is (64, 118) in the 128 × 128 body canvas. Crown means the top of the helmet, excluding the scarf and hands. Keep the body and foreground at the same origin. Place the weapon at the body's grip minus the weapon's grip. Every angle is painted into the PNG, so `turn` is zero. Allow overhang outside the body canvas.

For a new two-handed weapon, use the same four `plain-hands` foregrounds to check both contacts. The rear glove fixes the grip and the other glove must catch the fore-end. The side and raised poses have different foreshortening. The blade's release grip is a departure point just past the open fingers. Its muzzle marks the ring center. The hammer's muzzle marks the striking head.

## ImageGen prompts

Built-in ImageGen edits, transparent output. The four-frame references used the plain paintings in two rows, side and side-fire above up and up-fire. The six-frame reference used the ring above the hammer, ordered side, wind and up-fire. The final parts are pixel-grid reductions of these edits. Foreground pixels come from the corresponding bodies.

### Body sheets

Precise object edit. Return the same entire reference sprite sheet, same layout, same grid positions, same poses, as a transparent PNG. Remove ONLY the carried weapons from ALL frames, including handles, straps on weapons, trigger and stock. Completely reconstruct any hidden bits of arms, torso, clothing, helmet and gloves. Nothing remains of the held items, not even a stick. Keep red gloves exactly where they are, with fingers curled into small clenched fists as if still gripping an invisible rod, preserve wrist angles. Preserve the original open hands where originally open. Keep the silver rocket backpack strapped to his back, grey round helmet with three speed grooves and closed dark mask covering all skin, red scarf, cream sleeves, brown waistcoat, tan trousers, laceup brown boots. No exposed face, no wings or knight. Match every foot and head and scarf precisely. Keep compact true 16-bit sprite art, upper left light, hard stepped shading, dark closed contour, same resolution. No base shadows, no floor, no labels.

Append one of the following instructions to the body prompt for the matching sheet.

- 2 by 2 frames. Remove the scoped long rifle, keep wide separation of the two gripping hands, each at the exact reference location.

- 2 by 2 frames. Remove the huge shoulder cannon. Keep one raised fist to the left in the top two frames and two fists close together at left in the bottom two.

- Three columns, two rows, six frames. Top remove the curved blades, keep the open raised hand in the last frame. Bottom remove all three big hammers including their long handles, preserve positions of both fists.

### Rocket, laser and ray sheets

Precise object edit for a modular 16-bit pixel art sprite sheet. Extract ONLY the weapon, redraw all previously occluded parts including grips, in a precise 2 by 2 grid on transparent background. Absolutely no people or body parts, no red gloves, scarf, boots, backpack or ground. One complete isolated weapon centered in each quadrant, with ample transparent gaps. Dark closed pixel outlines, chunky square pixel clusters, few hard shade steps per material, upper left light, no gradients, no text, no shadows, no effects outside the objects. Top left aim diagonally towards upper LEFT (21 degrees ABOVE horizontal pointing LEFT, muzzle left, handle towards right and down). Top right EXACT SAME sprite firing, identical angle and dimensions but inside of muzzle lit. Bottom left same weapon aiming almost straight up (only 12 degrees LEFT from vertical, muzzle top, grip near bottom). Bottom right duplicate bottom left with the lit muzzle. Show the muzzle ellipse. Match the original silhouette, light and materials.

Append one of the following instructions. The ray sheet also used the laser poses as the second reference.

- Extract this heavy short patched steampunk iron tube with large rusty rim, orange rectangular furnace grate and small carry handle. Show a narrow straight rope-bound vertical handgrip dangling below the FRONT half of the tube just as in reference, brass end cap. Both firing frames have bright yellow-white molten orange inside the muzzle.

- Extract this long slim scoped lens rifle with teal glass, brass rope ties, steel barrel and wooden stock with trigger guard. Keep the stock, forward wood handguard, scope and small curved trigger exactly as is. Firing frames with brilliant cyan-white lens.

- Adapt the FIRST image's mint green three ring ray gun to have the length and narrow wooden fore-end of the rifle in SECOND image, aligning both holding positions of SECOND. Long ray carbine with 3 prominent mint-green coils around dark metal barrel towards the muzzle, weathered wood and steel housing, short slim rope-bound brown pistol grip below rear, trigger loop. No scope. Lit neon green-white coils and tip in firing frames.

### Swarm sheet

Original 16-bit pixel art fantasy arcade inventory sheet, 2x2 on transparent. Edit this supplied sprite sheet to isolate the cartoon steampunk swarm launcher as four small floating icons. Mirror the direction so it points left. Preserve the whimsical chunky octagonal cluster of seven round ports, oversized brass bindings, patches on the long riveted grey housing and little brown grip. No pilot, no scarf, no gloves, no background or text. Top left: side view pointing a little up to the LEFT, ports at left, wooden grip on the lower right. Top right: same sprite with golden yellow lights in the seven ports. Bottom left: pointing almost straight up, tilted 12 degrees to the left of vertical. Bottom right: same with golden yellow lights in the seven ports. Keep separate and fully visible with ample margins. Simple bold stepped highlights, dark pixel outlines.

Use that sheet for the upright correction.

Edit this original pixel-art inventory sheet for a whimsical 1920s steampunk arcade game. Keep ONLY TWO versions of the same seven-port swarm launcher in one horizontal row, side by side. Both must point almost STRAIGHT UP, tipped just a tiny bit left (12 degrees off vertical), much steeper than the bottom row in reference. Long nearly vertical slim metal housing with a rust patch and brass cord. At the top show the oval foreshortened opening seen at a shallow angle. Short narrow brown handle at bottom. On left seven dark ports, on right seven golden amber lights. Same upright sprite twice. No pilot, labels or extra items. Crisp chunky 16-bit pixel clusters, dark closed outlines, flat shade steps. Transparent backdrop.

### Blade and hammer sheet

Precise object extraction. Transparent sprite sheet. Keep ONLY the six carried objects from these poses, perfectly complete with handles. No people, no clothes, no gloves, no text, no shadows. Three columns two rows, 6 isolated objects, one per grid cell with clear transparent gaps. TOP LEFT the exact steel and worn copper crescent of inward pointing propeller blades with straight narrow vertical rope-wrapped grip at left. TOP MIDDLE same ring of blades with grip slanting down-right at upper left, as in reference. TOP RIGHT same ring blade just airborne with the grip across the bottom horizontally. BOTTOM LEFT complete enormous double iron sledgehammer, head resting at bottom and long slim nearly vertical rope wrapped wooden shaft extending upwards from the hammer head just as reference. BOTTOM MIDDLE same hammer but near horizontal with head to RIGHT and shaft going left, BOTTOM RIGHT hammer upward diagonal with hot orange core, head upper LEFT and shaft down to lower RIGHT. Maintain same object shapes and angles and restore the hidden grips. All handles same narrow thickness. Authentic 16-bit chunky pixel art, dark closed outline, few crisp shade steps, highlights from top left. No particles.
