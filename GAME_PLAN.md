# GAME_PLAN: Prismwatch (working title)

A portrait, one-thumb roguelite defense game that runs in the browser, played from a GitHub Pages link. A personal game: no store, no ads, no purchases. Built by Claude Code (lead) and Codex (second engineer) in 5 phases.

---

## Part A. For you, the human

### Setup, once

In a terminal:

```bash
npm install -g @openai/codex
codex login
git clone <your repo URL>
cd <your repo folder>
```

Put this file in that folder as `GAME_PLAN.md`, then run `claude`.

On GitHub, open the repo's **Settings > Pages** and set the source to **GitHub Actions**. On a free GitHub plan the repo must be public for Pages to work. Your game link will be `https://<username>.github.io/<repo>/`.

Optional: OpenAI's plugin adds `/codex:` commands you can type yourself. This plan works without it.

```
/plugin marketplace add openai/codex-plugin-cc
/plugin install codex@openai-codex
/reload-plugins
/codex:setup
```

### Run it, one phase at a time

Paste this into Claude Code:

> Read GAME_PLAN.md completely. You are the lead described in Part B. You may push to this repo and deploy to its GitHub Pages. Run Phase 1 only. When its gate passes, stop, show me the evidence, and wait for me.

When you are happy, start the next one:

> Phase 1 approved. Read GAME_PLAN.md and docs/STATUS.md, then run Phase 2 only. You may push and deploy. Stop at its gate.

Start a fresh Claude Code session for each phase. `docs/STATUS.md` carries the memory across.

### Your job between phases

Open the link on your phone and play. Phase 2 is the big one: if the grey-box version is not fun, say so and repeat Phase 2. Art and content will not rescue it.

This uses both your Claude and your Codex usage. If you run low, tell the lead "max 2 workers at a time".

---

## Part B. Rules for the lead (Claude Code)

### Your role

You own the plan, the shared contracts, every merge and the final quality. Workers do scoped tasks. You read their diffs and run the checks yourself, because a worker saying "done" is not evidence.

### The swarm

| Worker | How to start it | Best used for |
|---|---|---|
| Claude subagents | Agent tool, with `isolation: worktree` | Characters, game feel, UI, visual work |
| Codex writer | `codex exec` in its own worktree (below) | Game logic, upgrades, simulation, tests, performance, and rival character designs |
| Codex reviewer | `codex exec review` or a read-only `codex exec` | Reviewing Claude's work |

Run at most 4 workers at once. More of them costs merge time and gains little.

**Starting a Codex writer.** Write the task to a file first, then:

```bash
git worktree add .worktrees/<task> -b codex/<task>
codex exec -C .worktrees/<task> -s workspace-write -o docs/reports/<task>.md - < docs/tasks/<task>.md
```

Run it in the background and carry on with other work.

**Starting a Codex review of a branch.** Run it from inside the worktree being reviewed:

```bash
codex exec review --base main -o <repo-root>/docs/reports/review-<task>.md
```

`--base` cannot be combined with a custom prompt. For a focused critique, use a read-only run instead:

```bash
codex exec -s read-only -o docs/reports/critique-<topic>.md "Read docs/GDD.md. Argue why this will not be fun. Rank the top 5 problems and give a concrete fix for each." < /dev/null
```

Keep the `< /dev/null`. Without it, `codex exec` can sit waiting for more input when it runs from a script.

Do not try to run `/codex:review` or `/codex:adversarial-review` yourself. Those commands are set so that only the human can type them.

**Swarm rules**

1. **One owner per file.** Every task file lists the paths that worker may edit. Two workers never share a path in the same round.
2. **Contracts first.** You write and commit the shared types in `src/contracts/` before starting parallel work. Workers propose contract changes in their report. Only you make them.
3. **Cross-review.** Codex reviews what Claude wrote. A Claude subagent reviews what Codex wrote. Fix real bugs, and record rejected findings with a one-line reason.
4. **Only the lead commits Codex work.** Codex leaves its changes uncommitted. You read the diff, run the checks, commit and merge.
5. **Install packages before you start workers.** Codex's sandbox has no network by default. Worktrees inside the repo find the root `node_modules` on their own.
6. **Exclude `.worktrees/` and `.claude/worktrees/`** from git, TypeScript, ESLint, Vitest and Vite. Otherwise every check runs against stale copies.
7. **Two failed attempts, then switch.** If a worker fails a task twice, give it to the other model with the failure notes. If that fails too, stop and ask the human.
8. **If Codex is unavailable** (not logged in, out of usage), say so, carry on with Claude subagents and note it in STATUS.md. Never report a Codex review that did not run.

**Every task file has these parts:** goal, files it may edit, files to read first, contract it must satisfy, acceptance checks with exact commands, things that are out of scope.

### Definition of done, every phase

- `npm run check` passes (types, lint, unit tests, build).
- You opened the game in Playwright at 540x960, took screenshots and looked at them.
- Cross-review is finished and its serious findings are fixed.
- `docs/STATUS.md` says what works, what does not, what was decided and what is next.
- Everything is merged to `main`, tagged `phase-N`, and worktrees are removed.
- It is live on GitHub Pages, and you opened the live link and checked that it loads.

Then stop. Do not start the next phase.

### Originality rules

The genre is fair game. Other games' expression is not. Use no names, art, sounds, icons, text, screen layouts or level data from Galaxy Defense or any other game. Do not download or unpack another game's files. Everything visual is drawn by our own code or made by us, and any third-party font or sound goes in `CREDITS.md` with its licence. This matters even for a personal game, because the repo and link are public.

---

## Part C. What the research says

Gathered December 2026 from store pages, player reviews, guides and industry articles. Nobody played the games hands-on for this. Phase 1 checks it again.

| Game | What works | What players complain about | What we do |
|---|---|---|---|
| Galaxy Defense: Fortress TD | Kills charge energy, energy gives upgrade picks. Chips and weapons outside battle | Steep difficulty, days of grinding, random turrets, a bigger pool makes the one you want rarer | Player picks a 5-turret loadout. Only those appear in the draft |
| Planet Defense: Space TD | 360-degree attacks, serious tone | Sudden difficulty spike, stuck for days | Bots test every stage |
| Rogue Defense | Neon look, combos | Little skill needed, luck-based, repetitive | One active skill that matters: Focus |
| Mecha Fortress | Fixed base, pick 1 of 3 cards, paid reroll | Slow progress, enemies repeat | Each enemy asks a different question |
| Undead Siege | Unit merging, talents | Long ads, a talent picked by accident because of button placement | No ads. Cards need a deliberate tap and never auto-pick |
| The Tower | Losing still moves you forward through permanent upgrades | Long, expensive late game | Losing always pays out. Finite, honest progression |
| Survivor.io and Archero | First run starts at once with simple controls. Systems unlock over days | Many layered systems later on | First battle within 10 seconds. One new system at a time |

**The gap we aim for:** the same satisfying chaos, but your choices and your thumb decide the run instead of luck or money.

---

## Part D. The game

### Pitch

A shattered moon is falling on the last lighthouse. You run its lamp. Build turrets of coloured light, mix their colours, and hold back the dark.

### The core loop

1. Pick a Keeper (your character) and 5 of your unlocked turrets. The first turret is already built when the run starts.
2. Enemies fall from the top in waves. Turrets fire on their own.
3. Kills give Light. A full bar pauses the game and offers 3 cards.
4. **Focus:** hold your thumb on the screen to swing the lamp beam. Enemies in it take 30% more damage from everything. It lasts 4 seconds, then needs 8 to recharge.
5. Win or lose, you earn Glass to spend on permanent upgrades.

A stage is 15 waves of 20 seconds, about 5 minutes. 

### Speed: x1, x2, x4

- One button cycles x1, x2, x4. All three are free from the start, and the game remembers the choice.
- Speed runs more fixed steps per frame. It never makes the step bigger, so a run plays out the same at any speed.
- **Auto-Focus** is a toggle that aims the lamp at the toughest enemy, at 70% of the manual bonus. It makes x4 comfortable to watch.
- At x4, merge damage numbers, cap sounds per frame and turn off hit-stop, or it becomes noise.

### What makes it ours: colour mixing

Every turret is red, green or blue. When two turrets of different colours both reach rank 3, a **Fusion** card can appear.

| Mix | Result | Effect |
|---|---|---|
| Red + Green | Yellow | Kills explode |
| Green + Blue | Cyan | Hits pierce and slow |
| Red + Blue | Magenta | Hits chain to nearby enemies |

Colours also have their own shape (triangle, square, circle), so the game never depends on colour vision.

### Keepers: 6 playable characters

| Keeper | Personality | Passive | Active skill |
|---|---|---|---|
| Wick | Stubborn old lamplighter | Focus lasts longer | Flare: a full-width burst of light |
| Juno | Reckless red-light engineer | Red turrets ramp up faster | Overload: turrets fire at double speed |
| Moss | Quiet moth keeper | Extra drones | Swarm: 40 moths hunt everything |
| Isla | Calm tide reader | Slows last longer | Low Tide: freezes the field |
| Bram | Huge, gentle wall builder | Tougher lighthouse | Bulwark: a barrier that reflects shots |
| Nix | A shard that changed sides | Fusions come more often | Eclipse: every hit counts as all 3 colours |

Each Keeper has 10 levels, 3 skill upgrades and 3 colour outfits. All of it is earned by playing. Wick is unlocked first, and the others unlock through stages and small challenges.

### How characters are made

Claude and Codex make all character art as code: layered SVG parts (head, body, arms, prop, glow) turned into textures at load. Parts move separately, which gives real animation without image files.

1. **Design duel.** For each Keeper and boss, Claude and Codex each draw their own version from the same brief, without seeing the other's.
2. The lead renders both on one sheet at game size and large, in colour and as a black silhouette.
3. The human picks, or says "you choose". The winner may borrow the best part of the loser.
4. Animate the winner: idle, cast, hurt, win, lose. Enemies need move, hurt and death. Bosses also need one warning pose per attack.

A design fails if you cannot name it from its silhouette at 64 pixels.

### Turrets (9)

| Colour | Turret | Job |
|---|---|---|
| Red | Ember Lance | Constant beam, one target, damage ramps up |
| Red | Flare Mortar | Slow, big splash |
| Red | Cinder Fan | Short-range cone, burns |
| Green | Needle Rail | Shot that pierces a line |
| Green | Moth Drones | Seekers that hunt weak enemies |
| Green | Thorn Arc | Jumps between close enemies |
| Blue | Frost Lens | Slowing beam, little damage |
| Blue | Gravity Well | Pulls enemies into a clump |
| Blue | Ward Pylon | Barrier that absorbs hits, then bursts |

Each has 5 ranks. Ranks 3 and 5 change how it behaves, not just its numbers.

### Enemies (8, plus 3 bosses)

| Enemy | The question it asks |
|---|---|
| Shard | Baseline |
| Splinter | Can you handle a fast swarm? |
| Slab | Armour cuts every hit. Do you have big hits? |
| Veil | Shield must break first. Can you Focus it? |
| Cleaver | Splits in two on death. Do you have splash? |
| Mender | Heals neighbours. Can you pick it out? |
| Drifter | Zigzags. Do you have seekers or slows? |
| Lobber | Stops partway down and shoots. Do you have range? |

Elites arrive at waves 5 and 10 and the boss at wave 15. Bosses signal every attack at least 1 second ahead.

### Cards

- 3 choices, 1 free reroll per run, 1 ban per run.
- If a turret slot is free, at least one card offers a new turret.
- The player is never offered 3 cards that do nothing for the current build.

### Upgrades: go big

This is a personal game, so be generous. Variety and silly power are the point.

| Layer | Amount | Examples |
|---|---|---|
| Run cards | 80 or more | Common to Legendary. Turret ranks, colour bonuses, "every 10th shot is huge" |
| Fusions | 3 colour rules, plus 9 special pairs | Gravity Well + Flare Mortar = Collapsing Star |
| Relics | 24, equip 3 | "Below 30% health, all damage doubles" |
| Keeper upgrades | 10 levels and 3 skill upgrades each | Low Tide also shatters frozen enemies |
| Turret levels | 20 per turret, with a new trait at 5, 10, 15 and 20 | Needle Rail bounces off walls |
| Upgrade tree | 40 nodes | Damage, health, rerolls, a 4th card choice, starting Light |
| Ascension | 10 levels after stage 10 | Harder rules, better rewards |

Rules:

- At least half of the cards change behaviour. The rest may be plain numbers.
- Build at least 8 "broken" combos on purpose, and let the player find them.
- Legendary cards and fusions get their own short moment: slow motion, a chord and a screen of light.
- Protect the frame rate with hard caps on projectiles and particles. Past the cap, turn extra shots into extra damage.

### Starting numbers

These come from a small Monte Carlo model, not from play. They are a starting point for the Phase 2 bots to correct.

| Value | Start |
|---|---|
| Wave budget | 10 + 4 x wave, in points |
| Enemy HP | 7 per point x 1.12^(wave - 1) x 1.18^(stage - 1) |
| Elite and boss waves | total HP x 1.35 |
| Light earned | 1 per point killed |
| Light for the next level | 5 + 3 x level |
| Turret damage | 14 per second at rank 1 |
| Upgrade card | about +15% to total damage |

With no permanent upgrades the model gives:

| Stage | Good picks win | Random picks win |
|---|---|---|
| 1 | 99% | 35% |
| 3 | 80% | 4% |
| 5 | 5% | 0% |

So early stages forgive, choices matter, and permanent upgrades start to matter around stage 4. A good run ends near level 19, one card about every 16 seconds.

### Look and sound

Near-black teal night, paper-cut silhouettes, and light as the only strong colour. Damage reads as light and danger reads as the absence of it. Additive glow, short trails, small hit-stops, light camera shake with an off switch. Sound is generated or licensed: soft bells for red, green and blue, and a chord when they fuse.

### Not in version 1

Ads, purchases, energy timers, loot boxes, accounts, servers, multiplayer, app stores.

### Tech

- **Phaser 4, TypeScript (strict), Vite.** Phaser ships guides for coding agents in `node_modules/phaser/skills/`. Every worker reads the relevant ones first, because older Phaser 3 habits will be wrong. Pin the exact version.
- **GitHub Pages** through a GitHub Actions workflow. Set Vite's `base` to `/<repo>/`, or every asset fails to load on the live link.
- **Installable web app:** manifest, icon and offline support, so it opens full screen from the phone's home screen. New versions must replace the cached one on the next launch.
- **Saves** live in the browser, with export and import as a text code. Clearing browser data would otherwise wipe everything.
- **Vitest** for logic, **Playwright** for screens.
- **The key rule:** `src/sim/` is pure TypeScript. No Phaser, no DOM, no `Math.random`, no clock. It uses a fixed 60 Hz step and a seeded random generator. The renderer only draws what the sim reports. This is what lets bots play thousands of runs without a screen.
- All balance values live in `src/data/`, never inside logic.

```
src/contracts/   shared types, lead only
src/sim/         pure game logic
src/data/        turrets, enemies, waves, cards, stages
src/render/      Phaser scenes and effects
src/ui/          menus, HUD, cards
src/meta/        progression and saves
src/art/         characters, enemies and turrets as code
src/audio/
tools/bots/      headless players and balance reports
docs/            GDD.md, STATUS.md, tasks/, reports/
```

---

## Part E. The five phases

### Phase 1. Audit, design lock, foundation

**Goal:** a design both models have attacked, and a repo where parallel work is safe.

**Step 1, audit in parallel**

| Worker | Task | Output |
|---|---|---|
| Claude A | Re-check Part C on the web: Galaxy Defense, its sister games, The Tower. Find newer reviews | `docs/research/direct.md` |
| Claude B | Study 5 more games you choose, at least 2 released in 2026. First session, card systems, retention | `docs/research/wider.md` |
| Codex 1 (read-only) | Attack Part D: where is it boring, unclear, unbalanced or too big? | `docs/reports/critique-design.md` |
| Codex 2 (read-only) | Attack the tech plan: x4 speed on a mid-range phone browser, sim and render split, SVG characters, risks | `docs/reports/critique-tech.md` |

Every research claim needs a link. Mark what is a fact, a player opinion or a guess. Never invent numbers.

**Step 2, lead only:** write `docs/GDD.md`. List each change from Part D and why. Settle disagreements yourself and record both sides in a few lines.

**Step 3, lead only:** build the foundation. If the repo already has files in it, look first and ask before changing or deleting any.

- `AGENTS.md` with project rules (Codex reads it). `CLAUDE.md` containing `@AGENTS.md` plus lead-only rules.
- `.claude/settings.json` with `"worktree": {"baseRef": "head"}`, and allow rules for npm, git worktree and `codex exec` so the human is not asked every time.
- The GitHub Pages workflow, which deploys only when checks pass.
- Vite, TypeScript, ESLint, Vitest and Playwright set up, with the exclusions from swarm rule 6. A lint rule that blocks Phaser imports in `src/sim/`.
- `npm run dev`, `check`, `bots`, `shots`.
- All of `src/contracts/`: sim state, commands, events, content definitions, save format.

**Step 4, swarm test:** run the first design duel. A Claude subagent and Codex each draw Wick. Take both through review and merge, and show them side by side on the live page.

**Gate**

- [ ] `npm run check` passes and the live link opens on the human's phone
- [ ] The swarm test merged cleanly from both models, and the human picked a Wick
- [ ] The human has read a one-page GDD summary and said yes

### Phase 2. Make it fun with grey boxes

**Goal:** one stage, 3 turrets (Ember Lance, Flare Mortar, Frost Lens), 3 enemies (Shard, Splinter, Slab), cards, Focus and x1/x2/x4 speed. Plain shapes only, apart from Wick.

| Worker | Owns | Task |
|---|---|---|
| Codex 1 | `src/sim/core`, `src/sim/combat` | Fixed step, seeded random, pooled entities, targeting, damage, Focus |
| Codex 2 | `src/sim/draft`, `tools/bots` | Light, levels, card rules, and three bots: random, sensible, and one that also uses Focus |
| Claude A | `src/render` | Draw the sim, hit flashes, numbers, camera, touch input for Focus |
| Claude B | `src/ui` | HUD, card picker, pause, x1/x2/x4 button, Auto-Focus toggle, results screen |

After merging, spend a full round on feel. Screenshots of a key moment are not enough: record short sequences of frames and check timing, readability and impact.

**Gate**

- [ ] The same seed and inputs give exactly the same result at x1, x2 and x4
- [ ] 1,000 bot runs finish. Stage 1 wins: sensible bot 85 to 98%, random bot 25 to 50%
- [ ] The Focus bot does clearly better than the sensible bot. If not, Focus is decoration, so redesign it
- [ ] The sim steps 400 enemies and 600 projectiles in under 0.5 ms per step on average on the dev machine. x4 needs 4 steps in every frame, and a phone is several times slower
- [ ] The human played it on a phone and wanted another run

### Phase 3. Characters and content

**Goal:** 6 Keepers, all 9 turrets, 12 fusions, 80 cards, 8 enemies, 3 bosses, 10 stages, endless mode.

First, the lead turns turret and enemy behaviour into a small plug-in interface and builds one example of each. Then run three rounds:

| Worker | Round 1 | Round 2 | Round 3 |
|---|---|---|---|
| Codex 1 | Remaining green and red turrets | Fusions and special pairs | Its half of the character duels |
| Codex 2 | Remaining enemies | 80 cards and their rules | Waves for stages 1 to 10, and endless |
| Claude A | Remaining blue turrets, with all turret visuals | 3 bosses: patterns and warnings | Its half of the character duels |
| Claude B | Enemy art and readability | Keeper passives and skills | Card art, icons, stage backdrops |

Finish by animating the characters the human picked.

Each new thing needs a unit test, a bot run and a screenshot. Any turret nobody wants gets redesigned, not just given more damage.

**Gate**

- [ ] Over 5,000 bot runs with mixed loadouts, no turret's win rate is more than 12 points from the average
- [ ] At least 6 clearly different loadouts can beat stage 5, and at least 8 combos feel wildly strong
- [ ] The human approved all 6 Keepers and 3 bosses from the character sheet
- [ ] Every Keeper and enemy can be told apart by silhouette alone
- [ ] No crash, stuck wave or invalid number in 5,000 runs

### Phase 4. Upgrades, interface, polish

**Goal:** it feels like a real game from first tap to tenth session.

| Worker | Owns | Task |
|---|---|---|
| Codex 1 | `src/meta` | Glass, 40-node tree, turret and Keeper levels, 24 relics, Ascension, versioned saves with migration, backup, export and import |
| Codex 2 | `tools/bots` | Simulate a new player's first 7 days: runs needed per stage, any wall longer than 5 losses |
| Claude A | `src/render`, `src/audio` | Glow, trails, hit-stop, boss deaths, fusion moment, all sound, quality settings |
| Claude B | `src/ui` | Home, Keeper screen with the animated character, loadout, relics, upgrade tree, settings, first-time guidance |

**First-time player**

- First battle within 10 seconds of opening, with no menu before it.
- Teach by doing, one sentence at a time. Unlock loadout after stage 1, the upgrade tree after stage 2, fusion hints at stage 3.

**Interface rules**

- Touch targets at least 48 px. Nothing important under the thumb during Focus.
- Cards ignore taps for the first 400 ms and never pick themselves.
- Settings: sound, music, vibration, shake, flashes, text size, left-handed layout.

**Gate**

- [ ] A loss always pays at least 40% of the Glass a win at that wave count would
- [ ] The 7-day simulation shows no wall longer than 5 losses for the sensible bot
- [ ] Closing the tab mid-run and reopening loses no permanent progress
- [ ] Screenshots of every screen at 360x640, 412x915 and a tablet size have no overlap or cut text
- [ ] After every run the player can afford or unlock something in the first 2 hours of play

### Phase 5. Audit, performance, final build

**Goal:** it runs smoothly at x4 on your phone and you keep wanting to open it.

**Step 1, audit in parallel. Reviewers change nothing.**

| Reviewer | Looks for |
|---|---|
| Codex 1 | Bugs, save corruption, broken card and relic combinations |
| Codex 2 | Performance at x4: allocations per frame, draw calls, texture memory |
| Claude A | Boring stretches, confusing words, weak-feeling upgrades |
| Claude B | Originality: anything too close to another game, missing licences |

The lead merges the findings into one ranked list, removes duplicates, reproduces each serious one, then assigns fixes to the model that did not write that code.

**Step 2, balance:** 20,000 bot runs across Keepers, loadouts and Ascension levels. Change data files only. Save before and after tables. Broken combos may stay if they are fun and rare. Fix only the ones that make every other choice pointless.

**Step 3, phone:** headless browsers cannot measure real frame rate. Add an FPS counter in settings and a "stress test" button that starts the busiest wave at x4. Ask the human for the numbers, then tune.

**Step 4, final build:** installable from the browser menu, works offline, updates itself, saves survive an update.

**Step 5, make it easy to grow:** write `docs/ADDING.md`, showing how to add a Keeper, turret, card, relic or stage by editing data. Prove it by adding one new Legendary card using only that guide.

**Gate**

- [ ] No open serious bugs
- [ ] On the human's phone: average 55 FPS or better at x2 in the busiest wave, and 40 or better at x4
- [ ] 30 minutes of play with no crash or slowdown
- [ ] Installed to the home screen, the full game works in airplane mode
- [ ] A save made in Phase 4 still loads

**Later, if you ever want it as an Android app:** the same build can be wrapped with Capacitor. Nothing here blocks that.
