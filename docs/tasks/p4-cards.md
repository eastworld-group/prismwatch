# Task: 80+ run cards, special pairs, cores and smarter offers

**You own:** `src/data/cards.ts`, `src/data/pairs.ts` (new, optional), `src/sim/draft/**`, `tools/bots/**`. Data tests go in `src/sim/draft/`.

1. **At least 85 cards** including the build and rank card of all 9 weapons and 3 fusions. Start from section 6 of `docs/reports/progression-codex.md`; use every hook in `HOOKS` and the weapon stats in `p3-common.md` through `kind: 'weapon'` and `'all'`. At least 50 change behaviour. Each weapon has at least 4 cards of its own. Texts under 60 characters, plain words, true numbers. A card is never dead: `needs` must be right.
2. **Nine pair cards** (legendary, guaranteed like fusions when both weapons reach rank 3, at most one pair offered per draft): two named weapons do something neither does alone. For example rockets pulled into one gravity well, or lightning that starts from every laser target. They must work through existing weapon stats and hooks.
3. **Cores:** when `state.cores` is above 0, a draft holds only rare or better cards and uses up one core.
4. **Offers:** `flats.offers` adds cards per choice, 5 at most. `flats.rerolls` and `flats.bans` are already applied at the start, never below 0. With 5 weapons and many cards, luck must not hide the build: of each draft at least one card builds or ranks a weapon while any is possible, at least one other fits a weapon the player owns, and a rank that completes a fusion is 2.5 times as likely.
5. **Bots:** `--stage N|all`, `--loadout random|default`, `--save fresh|mid|max` (permanent upgrades through `src/meta`: `runConfig` on a made-up save), `--endless`. The sensible bot knows all cards by simple rules (role and rarity), aims at boss marks, uses the skill when 8 or more enemies are near or a boss is up. The random bot does none of that. Report win rate per loadout weapon, per card and per boss, and any crash, stuck run or invalid number. 1,000 runs of one stage in about a minute on 8 threads.
6. **New-player simulation** (`npm run bots -- --career 40`): 40 sensible players start with an empty save, play the newest open stage, spend Scrap sensibly, for 60 runs. Report runs per stage, longest losing streak, Scrap over time, and the run at which each thing unlocks. Goal: no streak over 5, stage 10 won between runs 25 and 45.

Do not tune enemy or weapon numbers. Report what looks off, with evidence.

**Done when** types, lint and your tests pass, 1,000 runs finish without a failed run, and `docs/reports/bots-latest.md` and `docs/reports/career-latest.md` are written.
