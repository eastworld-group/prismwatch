# Version 2: read this first

Read `AGENTS.md`, `docs/GDD.md` (rewritten, it wins over anything older), then your own task file. `src/contracts/` and `src/data/` are done and belong to the lead. Do not change them: report what you need. Numbers in `src/data/` will still be tuned, so never write one into logic or text.

**In the player's words:** "I want to start like a shit-ass robot, then upgrade it in different paths." "I do not like to hold the button. Control the angle, focus on that." "Everything is too tight." "The missiles don't give the impact of: it's going down, the robot needs to start shooting it." "I'm already too powerful at level 1, I don't see the progression." "My favourite games are Archero and Capybara Go. Earn coins, upgrades on weapons, the robot should show a base model, then what you upgrade."

- The branch does not compile as a whole right now: contracts changed under everyone. Your own folder must be free of type errors (`npx tsc --noEmit 2>&1 | grep <your path>`), lint clean (`npx eslint <your path> --max-warnings 0`) and its tests must pass.
- The word on screen is **coins**, never Scrap or Gold. **Locked**, never Target Lock or Focus. **City**, never base. **Missions**, never orders. No dashes or arrows as punctuation in game text, short plain words.
- `state.aim` replaces `state.focus`. There is no meter, no holding, no focus events. `state.skill` can be null. `event.focused` on a hit now means Locked.
- Replace old code, do not keep both ways. Delete what nothing uses. Small files, few telling tests, no comments that repeat the code.
- Work only in your worktree. Do not commit, install, push or stop programs you did not start. Slow checks: run parts side by side.
- Final report, at most 25 lines: what works and how you checked it, decisions, what is not verified, what you need elsewhere.
