# Version 12: the design guide

One guide, no old layers. When a picture or a plan disagrees with this page, the page wins. Everything is our own design: references teach quality, nothing is copied and no game, film, artist or character is named in prompts, files or commits.

## The game in five lines
1. A portrait, one-thumb missile defence for the browser. Rusty stands on the roof and fights by himself; hands-free play must be able to win. Tapping, sliding and holding on a boss is fun on top.
2. The player's game is the plan: which weapon, which gear, which cards. Every item has ONE clear buff.
3. Rusty starts bare and poor. Everything he becomes comes from gear, step by step, always the same Rusty.
4. Slow, visible growth over a long campaign: no strong tier early, always a next step in sight. Never pay to win, no daily chores.
5. Calm screens, few things at once, readable on a phone at x2 and x4.

**The concept is settled (decided by the player).** Version 12 changes the look, the bosses, the chapters and the items above SSS. The core loop, the cards, merging and the controls of version 11 stay.

## The look
**16-bit sprites on a small stage with depth.** Sprites are real pixel art. Only the stage around them is modern: planes at different distances, soft far background, warm lamp light, a little steam. The stage never covers or softens a sprite.

`hero/BAR.png` is the bar, called perfect by the player: beginner, golden Rusty and full rocket outfit. Every new sprite is laid beside it and must look as if the same hand made it on the same day.

| Rule for every sprite: hero, boss, machine, helper, item | |
|---|---|
| Made with | the image generator, then reduced to a true pixel grid. Never drawn with code |
| Pixels | square, clearly visible, the same size on everything in one scene |
| Colours | 24 to 48 in a sprite, three to five hard steps per material, shadows cooler |
| Outline | dark, coloured, closed |
| Light | one, from the upper left |
| Shape | known at once as a black silhouette; few large details |
| Never | glow, blur, bloom, soft gradient, haze or particles inside the sprite; vector look; tiny gears everywhere |

The game adds light, steam and sparks itself, sparingly.

## The age
**1920s steampunk.** Barnstorming flyers, mail pilots, polar airships, circus acts, foundries, early radio, ocean liners, locomotives, jazz halls. Riveted boilers, gauges, valves, copper pipe, wood, leather, headlamps. Early Art Deco steps and sunbursts, mostly on high tiers. Tobacco brown, oxblood, bottle green, navy, cream, brass, copper, gunmetal, scarf red.
No knights, no fantasy, no magic, no chrome fins of the 1950s.

## Chosen
`hero/RUSTY.png` is Rusty, approved by the player. Every outfit, tier, icon and movement starts from it.

**Never changes:** red scarf, one red glove, height, body, stance family, head size, pixel size, and no face.
**Helmet** is gear and may change. Always a closed metal mask, two dark slanted lenses under a strong brow, three speed lines on the shell. Free: shell shape, metal, colour, lens colour, grille, ear pieces, add-ons. Never a tall fin or crest, teardrop eye holes or a row of upright mouth slits (those belong to a known film hero).
**Changes with gear:** jacket or coat, trousers, boots, belt, pack, second glove, pose, weapon. A big weapon is as large as he is and is really held; its weight shows.

## The body plan
About 4.5 heads tall, helmet included. The figure is about 100 real pixels high. Shoulders about 1.7 heads wide, compact torso, belt just below the middle, legs about 42%, wide firm stance, small feet, simple strong hands. Three-quarter view. Not human proportions, not a child, no visible joints: clothes run across them.

Sizes: 128 pixel frame for menus, 64 for battle, 32 for icons, each cleaned up for its size. Movement is drawn frame by frame (idle 4, fire 3, hurt 1, cheer 4); a sprite is never rotated or stretched.

## Outfits
| Set | Who | Helmet | Weapon |
|---|---|---|---|
| Rook | siege gunner of a steam railway, greatcoat, chimneys | riveted copper, fire behind the grille | boiler rocket launcher |
| Juno | sharpshooter, long split coat, spats | slim brass and teal, telescope lens | lens rifle |
| Nix | circus flyer, jersey, sash, puttees | ivory and gold, circus stripe, violet lenses | ring of propeller blades |
| Hive | radio sergeant, fleece collar, cartridge belts | olive steel, headphones, aerial | seven-barrel swarm launcher |
| Isla | polar airship explorer, quilted coat | white and silver, ice-blue lenses | prism lantern |
| Bram | foundry smith, apron, steam gauntlet | dark iron, welding plate, orange lenses | gear saw |

Each piece (helmet, armour, glove, core, pack, weapon) must be known alone as an icon and again on him.

## Tiers
D tin and patches, C clean tin and leather, B iron and copper, **A golden Rusty**, S engraved gold, SS red-hot seams and steel, SSS dark enamel and prism glass. Each step improves two or three things the eye finds at once. Never a sudden new person.

**Above SSS:**
- **Legendary**: weapons with a name of their own and one power no other weapon has. Rare drops of the chapter bosses, never for sale.
- **Stars**: only merging copies makes them stronger, one star at a time, up to five. Each star is visible on the weapon.
- **Mythic**: a legendary weapon with five stars. It changes the look of the whole outfit in his own style, and is the rarest thing in the game.
- Pity rule: a chapter boss without a legendary drop raises the chance next time, and the game shows it openly.

## Bosses are real 16-bit sprites
Sixteen characters, listed in `chapters/CHAPTERS.md`. The first boss sheets (`bosses/sheet*.png`, `bosses/dragon.png`, `boss.png`) are idea sketches: the characters stay, the look does not. The rules in the table above count twice here.
- One powerful compact mass with a face, a posture and one surprising idea. Animal body language is welcome in a machine. The player asked for variety: monsters, a dragon, a flying saucer, a spaceship. In our world a saucer is riveted brass and a spaceship has funnels and portholes, as people of the 1920s dreamed them.
- Built of three to five big parts that can move and be hit alone.
- Weak spots are lamps or valves of the machine itself: bright pixels with a dark ring.

## Size of the bosses
Not super big. On a 540 wide field: last boss of a stage 260 to 300 wide with arms, small boss 150 to 180, only the two chapter bosses up to 340. They stay in the upper third with open sky around them. No screen-filling close-ups. Marks at least 90 apart and 56 wide.

## Machines and helpers
**Machines** (the ordinary enemies): 24 to 60 pixels, one idea each, known by silhouette at x4. Every chapter brings its own family, with its own colours and movement.
**Helpers**: small, cute, floating robots. Never a second Rusty, no animal ears or tails.

## Worlds
Five chapters. Each has one sky colour, one landmark and one kind of light. The middle of the picture stays dark and quiet, because missiles must read there. Pixel surfaces near, soft shapes far.
