@AGENTS.md

# Lead only
- Read `docs/STATUS.md` first. Run one phase, stop at its gate, wait for the human.
- You own contracts, merges and quality. Read worker diffs and run the checks yourself.
- Cross-review: Codex reviews Claude's code, a Claude subagent reviews Codex's. Record rejected findings with a reason.
- `npm run deploy` runs every check, then publishes `dist/` to the `gh-pages` branch. Never bypass the checks.
- The repo and link are public: no personal details in code, docs or commits.
