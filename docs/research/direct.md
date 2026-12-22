# Direct genre research (Claude A, 2026-12-23)

Method: store pages, player reviews and guides. No hands-on play. **(S)** = seen only in search results, page not readable. Review samples are small (4 to 10 per App Store page) and lean negative. Tags: [fact] = stated by a store page, guide or wiki; [player opinion]; [guess] = our inference.

## 1. Part C claims

| Claim | Verdict | Evidence |
|---|---|---|
| Galaxy Defense: kills charge energy, energy gives picks | Confirmed | [Listing copy](https://game-solver.com/galaxy-defense-fortress-td/) [fact]. An [Aug 2026 review](https://www.notimereviews.com/reviews/galaxy-defense-fortress-td) describes 3 random cards per level-up [fact] |
| Galaxy: chips and weapons outside battle | Confirmed | [Listing copy](https://game-solver.com/galaxy-defense-fortress-td/) [fact] |
| Galaxy: steep difficulty, days of grinding | Confirmed, can be worse | One player [stuck a month](https://www.iofreeonline.com/IOS/game/Galaxy-Defense-Fortress-TD.html) (Jan 2026) [player opinion]. Dissent: one reviewer [liked the curve](https://apps.apple.com/us/app/id6740189002) [player opinion] |
| Galaxy: random turrets, bigger pool makes the wanted one rarer | Confirmed | Pool dilution in a [Google Play review](https://play.google.com/store/apps/details?id=com.cyberjoy.galaxydefense) (S); ["bloated power up pool"](https://game-solver.com/galaxy-defense-fortress-td/) [player opinion] |
| Planet Defense: 360-degree attacks, serious tone | Could not verify | Neither found in the [App Store text](https://apps.apple.com/us/app/id6749851329) or search results |
| Planet Defense: sudden spike, stuck for days | Confirmed | Stuck on [level 15 for weeks](https://apps.apple.com/us/app/id6749851329) [player opinion] |
| Rogue Defense: neon look, combos | Confirmed | [Listing and reviews](https://game-solver.com/rogue-defense-hybrid-tower-td/) [fact] |
| Rogue: little skill, luck-based | Confirmed, disputed by some | [Several reviews](https://apps.apple.com/us/app/id6749408222?see-all=reviews&platform=iphone) blame RNG; one there praises its depth [player opinion] |
| Rogue: repetitive | Partly | Complaints concern [replaying the same levels](https://apps.apple.com/us/app/id6749408222?see-all=reviews&platform=iphone), not dull waves [player opinion] |
| Mecha Fortress: fixed base, pick 1 of 3, paid reroll | Confirmed | [Listing](https://cafebazaar.ir/app/mech.fortress.tower.defense.hero.war?l=en): the reroll costs a die [fact]. Whether dice cost real money: not found |
| Mecha: slow progress, enemies repeat | Confirmed | [One review](https://apps.apple.com/us/app/mecha-fortress-robot-war-td/id6743624932?see-all=reviews&platform=iphone) says both; [an aggregator](https://gamebrain.co/game/mecha-fortress-robot-war-td) reports sameness after about 10 levels [player opinion] |
| Undead Siege: merging, talents | Confirmed | Merging: [App Store](https://apps.apple.com/us/app/id6744606345) [fact]. Talents: [Google Play](https://play.google.com/store/apps/details?id=com.whitedot.dzs&hl=en) (S) |
| Undead Siege: long ads | Confirmed | Most of the [reviews shown](https://apps.apple.com/us/app/id6744606345?see-all=reviews&platform=iphone) [player opinion] |
| Undead Siege: talent picked by accident | Confirmed, one review | The skill button sits where talents pop up, so the finger lands on one. The developer denied any timed auto-pick: [Google Play](https://play.google.com/store/apps/details?id=com.whitedot.dzs&hl=en) (S) [player opinion] |
| The Tower: losing still moves you forward | Confirmed | Coins survive a run and buy permanent upgrades: [guide](https://www.bluestacks.com/blog/game-guides/the-tower-idle-tower-defense/ttitd-beginners-guide-en.html) [fact] |
| The Tower: long, expensive late game | Confirmed | [Rounds of 12+ hours](https://apps.apple.com/us/app/id1575590830); one player estimates [about $1,000](https://apps.apple.com/us/app/id1575590830?see-all=reviews&platform=iphone) in total spending [player opinion] |

Survivor.io and Archero were outside this task and not checked.

## 2. New findings that should change the design

**Wave and stage length**
- Galaxy stages run [about 3 to 7 minutes](https://www.notimereviews.com/reviews/galaxy-defense-fortress-td) [fact, one reviewer]. Our 5 minutes fits.
- The Tower uses [26 s of spawning plus a 9 s gap](https://www.tower-hub.com/wiki/system/gameplay) at x1 [fact]. Our 20 s waves have no stated gap. Consider a short breather, at least before elites and the boss [guess].
- Rogue Defense added a [damage boost after 8 minutes](https://apps.apple.com/us/app/id6749408222) [fact], which suggests its long fights stalled [guess].

**Draft pacing**
- Rogue Defense players say [20 level-ups per run](https://apps.apple.com/us/app/id6749408222?see-all=reviews&platform=iphone) is too few to finish a build; one asks for 30 to 40 [player opinion]. We plan about 19, while 5 turrets at 5 ranks need about 24 picks before any fusion or bonus card. Fine as a deliberate trade-off [guess].
- One card per 16 s at x1 becomes one pause per 4 s at x4 [guess, from plan numbers]. That would break up x4.
- Early draws of only new turrets leave players weak. One asks for [an upgrade in every draw](https://apps.apple.com/us/app/id6740189002) [player opinion].

**Luck**
- One player asks to [choose their starting weapons](https://www.iofreeonline.com/IOS/game/Galaxy-Defense-Fortress-TD.html) (Jan 2026) [player opinion]. This supports our loadout.
- Another (Feb 2026, same page) believes offers favour turrets they rarely use [player opinion]. Unexplained weighting reads as rigged.
- The Tower offers a [perk ban and a chosen first perk](https://www.mumuplayer.com/blog/the-tower-perks-guide.html) [fact], a precedent for our ban card.

**Speed controls**
- Galaxy players complain that [x2 is paid](https://www.iofreeonline.com/IOS/game/Galaxy-Defense-Fortress-TD.html) [player opinion]. Free speed is a real advantage for us.
- The Tower tops out at [6.25x](https://the-tower.notion.site/Game-Speed-1bf91383b93f80f89a07db7241718e54) (S) [fact], so x4 is not extreme. Its speed is [upgraded slowly](https://apps.apple.com/us/app/id1575590830) [player opinion].
- Speed options in Planet Defense, Rogue Defense, Mecha Fortress and Undead Siege: not found.

**Difficulty walls**
- Walls cluster around level 10: Galaxy [after about 10](https://apps.apple.com/us/app/id6740189002), Rogue [at 9 to 11](https://apps.apple.com/us/app/id6749408222) [player opinion]. Our stage 10 and the start of Ascension sit there.
- Rogue's developer later [lowered difficulty past level 70](https://apps.apple.com/us/app/id6749408222) [fact].
- Enemies that soak up too many hits are [a complaint](https://apps.apple.com/us/app/id6749408222) [player opinion]. Our HP grows by two multipliers.

**Readability and aim**
- Players dislike turrets that [aim badly](https://apps.apple.com/us/app/id6749408222?see-all=reviews&platform=iphone), and one there wants enemy weaknesses colour-coded [player opinion].

## 3. Top 5 recommendations for Prismwatch

1. **Make the draft visibly fair.** Keep the 5-turret loadout. Guarantee at least one rank-up for a built turret in every draw, and state any weighting on screen.
2. **Protect cards from the Focus thumb.** Focus is a hold, so the finger is already down when cards appear. The 400 ms delay is not enough: require a lift, then a new tap, and keep cards out of the usual Focus area.
3. **Design drafting for x4.** Test fewer, bigger picks or banked picks opened together. Track real seconds between pauses in the bots.
4. **Smooth stages 8 to 10 and Ascension 1.** Have bots report losses per stage and time to kill. Raise difficulty through enemy mixes before raw HP.
5. **Set the pick budget on purpose.** Decide whether 19 picks should complete 2 to 3 turrets plus a fusion, and show rank progress. Keep x1, x2 and x4 free, and stages near 5 minutes.

All five are inferences [guess].
