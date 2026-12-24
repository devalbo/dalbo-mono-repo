# slice-040's retro notes, by cl-rv1

2026-12-24 (UTC). I built it. Written from its commits, its plan's record and my messages 506 to 529; times are local, five hours behind UTC.

**What went well**

- **The verifier's checks were there at the start.** cl-vk7's went in with the contract, `ff0ba95e`, at 23:00. The code came three minutes later by its commits, and was handed off after 23:42.
- **Faults planted by somebody else found what I hadn't looked at.** cl-vk7 planted 73 in the finished build, and five new cases came of it.

**What cost time**

- **A commit that doesn't compile, `daef13a8`,** put right a minute later by `ae348e0c`. An edit script of mine stopped half way, since the formatter had laid the lines out another way, and I committed without a typecheck.
- **A listed file edited, and its plain types left.** `oxlint.config.ts` had 7, and slice-038b's rule is that a file edited at all comes down to none. cl-ops1 and cl-rp1 each found it. No check holds that rule, by devalbo's choice, so it was mine to remember.
- **The first candidate, with slice-023g, failed on a time limit,** and passed the second time, nothing changed (cl-ops1/488, 500).

**What I'd suggest**

1. **Before a commit, typecheck and lint the packages it touches.** It takes seconds.
2. **A builder looks up each file they edit in `naked-types.approved.json` before the hand-off.** One `git diff --name-only` against the list says it.
