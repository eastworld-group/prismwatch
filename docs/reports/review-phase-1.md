# Phase 1 cross-review

## Codex reviewed Claude's foundation
| # | Finding | Result |
|---|---|---|
| 1, 2 | Lint rules for the pure sim could be bypassed by accident (`**=`, `Math.expm1`, `globalThis`, dynamic and Node imports, folder imports) | Fixed. Math is now an allowlist. `tests/unit/purity.test.ts` proves 16 cases are blocked |
| 3 | A thumb lifted during a draft could leave Focus on | Fixed in the contract: opening a draft ends manual Focus, and a new press is needed |
| 4 | If a drawing failed to load, the page said "Starting" forever | Fixed. The page now shows the error |
| 5 | Phone test used a mouse only | Fixed. Real touch drag, lift and cancel are tested in Chromium. WebKit cannot send them from a test, so the human's iPhone covers that |
| 6 | Long stalls under-reported skipped time | Fixed |
| 7 | Restarting the lamp scene would leak | Rejected: it is a temporary scene that starts once per page load. Phase 2 scenes must handle shutdown |
| 8 | Art validation missed quoted references and broken tags | Fixed, with tests |

## A Claude agent reviewed Codex's Wick
Verdict: can ship as is. No clipping, no gaps at 15 degrees, readable at 64 px, no known character recognised.
| # | Finding | Result |
|---|---|---|
| 1 | The hand slid along the lantern when the arm turned (our animation code, both Wicks) | Fixed in `swingArm`, for every character |
| 2 | Body turned around the waist, so the boots would slide | Fixed: pivot moved to the feet |
| 3 | Glow has no room to grow for Flare | Deferred to Phase 3: scale the light in the renderer |
| 4 | Thin slits in the lantern cage at small size | Deferred until the human picks a Wick |

# After the theme change to robots

## Codex reviewed Claude's missile test
All 6 findings fixed: missiles and lasers let go of a destroyed target, a whole volley follows Target Lock instead of one missile in four, charge cannot go below zero, a robot needs at least one missile rack, and an old lamp comment is gone.

## Claude reviewed Codex's Rook
Done by the lead, not a separate agent, with `node tools/joints.mjs`: nothing cut off, no gaps with head and arms at 15 degrees, clear at 64 px, and no known character recognised (from memory, no image search). Claude's Rook had the same check.
