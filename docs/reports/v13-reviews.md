# Version 13: second reviews

Code written by one model is read by the other. Findings that were not taken carry a reason.

## Sound (written by Codex, read by Claude)
Taken: muted rewards, false alarm on the last boss, pumping music, thinner shooting. The known weapon voices are back, sample for sample.

## Stages, bosses, machines, wave shapes (written by Claude, read by Codex)
Ten findings, all reproduced. No battle that locks was found.

| # | Finding | Decision |
|---|---|---|
| 1 | Healing cancels the quarter phase | fix |
| 2 | A countdown hits between the last warning and the finale | fix |
| 3 | Every new last boss starts with ordinary machines | fix |
| 4 | Ordered marks fill all at once by gun | fix |
| 5 | The silent start wastes the Opening Salvo | fix |
| 6 | A Jumper Plug removes another plug's shield | fix |
| 7 | Endless nests can hold bosses that must not be small | fix |
| 8 | Ascension opens after stage 50, the documents said 30 | not taken: stage 50 is the new end of the campaign, and whoever had it keeps it. The documents were wrong |
| 9 | The hash leaves out whether a nest has come | fix |
| 10 | A new move list every tick of a warning | fix |

## Tiers, chests, legendary powers, the seventh set (written by Claude, read by Codex)
Nineteen findings.

| # | Finding | Decision |
|---|---|---|
| 1 | An older open tab can overwrite a new save | fix: new save version, the old one is imported once |
| 2 | Legendary and Mythic merges open after stages 35 and 45, but there are 30 stages | solved by the merge: there are 50 |
| 3 | Buying and selling Prime chests earns coins | fix, with a test for every chest level |
| 4 | The magnet helmet of the seventh set does nothing | fix |
| 5 | Pieces of a rock can be critical twice | fix |
| 6 | New machines inherit lost armour | fix |
| 7 | Dance and ice wall can leave machines standing | fix |
| 8 | Many rings fill the effect layer | fix |
| 9 | Feather sleeps for three waves | fix |
| 10 | Chest guarantees reset in two ways | fix |
| 11 | Craters lose eruptions | fix |
| 12 | Dance collisions depend on order | fix |
| 13 | Two sources of bounces add up wrongly | fix |
| 14 | A crown can stay in empty space | fix |
| 15 | A useless last card | fix |
| 16 | Old ids pile up in endless runs | fix |
| 17 | Ring width on the sheet too small | fix |
| 18 | The rack names the wrong weapon | fix |
| 19 | Long tier name in a small socket | fix |

## Quirks and full sets (written by Codex, read by Claude)
Twelve findings, eight of them reproduced.

| # | Finding | Decision |
|---|---|---|
| 1 | Two full sets fire on the last tick of a wave, often at nobody | fix: wait until somebody is there, start in the middle |
| 2, 3 | Queen's Order and Second Wind multiply to 55 times damage, and every missile counts as the last one | fix: a mark of its own, only Rusty's missiles |
| 4 | A destroyed machine still hits the city | fix |
| 5 | Tiny blasts use up Big Talk and Payback, Brickwork repairs without end | fix: only real blasts, one repair a tick |
| 6 | A snowball grows without limit | fix: ten steps |
| 7 | A second Trapdoor swallows the first | fix |
| 8 | Steady Aim does not need a steady aim | fix: the same target for half a second |
| 9 | Three texts leave out the main effect | fix |
| 10 | Odd Socks shows before a quirk is awake | fix |
| 11 | Dominoes reaches above the screen | fix |
| 12 | Walking Castle and Toolbox are strong against one target | fix: shells spread, then balance |

## The pixel look (written by Claude, read by Codex)
Fifteen findings, all accepted. L: fixed in `v12-legends`, E: fixed in `v12-engine`.

| # | Finding | Who |
|---|---|---|
| 1 | The aiming guide shows another line than the shots take | L |
| 2 | From half health on, marks turn before the picture does | L |
| 3 | A Legendary or Mythic chest has no real button to go on | E |
| 4 | Flashes off still shows a white screen at such a chest | E |
| 5 | A slow world download holds up the battle | E |
| 6 | Swipes that begin on a picture do not scroll | L |
| 7 | A world that fails to load leaves the wrong or no background | E |
| 8 | After the first visit, worlds and bosses are missing offline | L |
| 9 | A wrong answer from the server stays in the picture store | L |
| 10 | Worlds and boss sheets are never let go, about 107 MiB | E |
| 11 | A stopped attack can still show the attack pose | L |
| 12 | Cosmo's helper fires from Rusty's place | L |
| 13 | Other weapons empty the throwing hand | E |
| 14 | "Legendary" does not fit its button | L |
| 15 | Work for things nobody sees: hidden Rusty (E), pictures cut anew each frame, pieces off the screen (L) | both |
