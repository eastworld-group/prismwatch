# Prismwatch — Part D design critique

**Verdict:** The colour-mixing system is promising. The biggest risk is that the player spends most of the run watching automatic combat, interrupted by increasingly frequent menus, while the one skill intended to distinguish good play has little measurable impact.

## Top 10 problems, ranked by severity

### 1. Critical — Focus may be decoration

Focus uptime is `4 ÷ (4 + 8) = 33.3%`. Its average damage gain under continuous, evenly distributed fire is `30% × ⅓ = 10%`, assuming perfect beam coverage. Auto-Focus delivers 7%. Manual aiming earns just 3 percentage points more under those conditions.

Phase 2 also permits a 98% sensible-bot win rate, leaving just 2 points for Focus to improve. “Clearly better” is undefined.

**Fix:** Test 1,000 matched seeds on a difficulty where the sensible bot wins 60–70%. Require manual Focus to add 10 percentage points. Give focused enemies turret targeting priority.

### 2. Critical — Enemy scaling consumes almost all damage headroom

Stage 1, assuming multiplicative upgrades:

- Wave 1 HP = `14 × 7 = 98`
- Wave 15 HP = `70 × 7 × 1.12¹⁴ × 1.35 = 3,233`
- Enemy workload grows **33×**.
- Eighteen damage cards give `1.15¹⁸ = 12.38×`.

Starting damage handles 280 HP per wave. Even with all 18 cards, capacity reaches only 3,465 HP. With 17 cards entering wave 15, it's 3,013. Armour, missed shots and defensive picks make this worse.

**Fix:** Start at 10% HP growth per wave. Final workload falls to 2,512 HP. Retest with realistic targeting losses.

### 3. Critical — The upgrade economy contradicts itself

A second 14 DPS turret doubles starting damage. That's equivalent to `log(2) ÷ log(1.15) ≈ 5` ordinary damage cards. Why choose anything else early?

Conversely, Frost Lens and Ward Pylon cannot reasonably share that damage assumption.

**Fix:** Model construction, rank upgrades and utility separately. Target a 25–35% effective damage gain for early construction and 12–18% for ordinary upgrades.

### 4. High — The signature fusion mechanic is optional by accident

With three turrets per colour and five distinct selections, a monochrome loadout is impossible. However, a 3-red/2-green loadout permanently excludes Cyan and Magenta. Ranking only red turrets can prevent **every fusion**. Eligible fusions can also fail to appear through draft luck.

Phase 2's red/red/blue roster tests only Magenta, assuming fusion is implemented at all.

**Fix:** Require two colours in the first three built turrets and guarantee a fusion offer within two picks of eligibility. Test all three mixes in Phase 2.

### 5. High — Too few cards for the promised builds

Five rank-5 turrets require `5 × 5 − 1 = 24` cards, assuming one starting rank. Three generic fusions bring that to 27, against 18 available picks. Even reaching rank 3 everywhere costs 14, leaving four choices for everything else.

Specialisation is desirable, but the advertised abundance is misleading.

**Fix:** Reduce turrets to four ranks, with behavioural changes at ranks 2 and 4. Make fusions eligible at rank 2.

### 6. High — The five-minute promise excludes the menus

The arithmetic mostly works:

- `15 × 20 = 300 seconds` of combat.
- Total Light = `15 × 10 + 4 × 120 = 630`.
- Starting at level 1, eighteen upgrades cost `18 × 5 + 3 × 171 = 603`. Nineteen cost 665.
- Level 19 is correct. `300 ÷ 18 = 16.7 seconds` per pick.

At three seconds per decision, actual duration reaches 5:54. The final pick requires 43 Light from wave 15 and may arrive after the boss dies.

**Fix:** Advertise six-minute runs and award the final pick before wave 15.

### 7. High — x4 turns combat into menu navigation

At x4, combat lasts 75 seconds. Eighteen pauses mean one every **4.17 seconds**. Three-second decisions consume 42% of elapsed playtime.

**Fix:** At x4, bank upgrades in pairs and resolve them in nine draft breaks, preserving sequential card generation.

### 8. High — One thumb has incompatible jobs

Holding Focus, steering, activating Keeper skills and selecting cards compete for one finger. A 400 ms input lock cannot prevent a held finger releasing over a card later.

**Fix:** Tap to activate four seconds of Focus, drag in the bottom 25% to aim, freeze its timer during drafts and require a fresh touch after release to select cards.

### 9. High — Auto-Focus makes manual x4 irrational

At x4, Focus lasts one real second, recharges in two and boss warnings last 250 ms. Automatic targeting becomes especially attractive precisely when manual intervention should matter.

**Fix:** Keep Auto-Focus available, but temporarily slow to x1 during manual aiming and guarantee one real second of boss warning.

### 10. High — Content scope overwhelms balance testing

Nine turrets produce `C(9,5) = 126` loadouts. Six Keepers and `C(24,3) = 2,024` relic combinations yield **1,530,144 configurations** before cards, upgrades or stages. Twenty thousand bot runs barely sample this space.

**Fix:** Ship initially with two Keepers, six turrets, 30 cards, three fusions, five enemies, one boss and three stages.

## Cut or postpone

- Nine special fusion pairs, relics, Ascension and endless mode.
- Keeper levels, outfits and separate active skills until Focus proves itself.
- Twenty permanent turret levels and the 40-node tree. Keep one 12-node progression tree.
- Character design duels beyond Wick until the combat loop passes phone testing.

## Three things that must stay

1. **Player-selected loadouts and restricted drafts.** They give players ownership over randomness.
2. **Colour mixing with redundant shape coding.** This is the game's strongest identity and accessibility feature.
3. **A playable grey-box gate before content production.** The human wanting another run is the most important acceptance criterion in the entire plan.
