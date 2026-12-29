# Reviewing a design

Template: review guide: design, version 7, 2026-12-29T03:48Z.

<!--
The guide for a design review (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three"),
by any peer but its author, before the other plans are approved. The review itself is written from review.md, at
docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/design/by-<reviewer>.md.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 7, 2026-12-29T03:48Z: the library understood first, and what it already offers (devalbo, 2026-12-29, by cl-rv1/999 and 1000).
- 6, 2026-12-28T18:45Z: what it rests on, judged and not looked up again (devalbo, 2026-12-28: "how do we get "check the docs, look at the source code" to be a more native behavior?"; then "yes").
- 5, 2026-12-26T20:35Z: what's added, reworked and taken out (devalbo, 2026-12-26).
- 4, 2026-12-11T00:10Z: by any peer but the author, not an assigner (slice-002's reviews: devalbo, 2026-12-10, peers, not roles).
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

Read design.md whole, its definition of done first (refuse it empty), against the roadmap entry and the user's words that began the slice. Check:

1. **It's the contract, not the build:** what, never how; no module layout or parts in order.
2. **Every command shown whole:** its `--help` as it will print, an example run with what it prints,
   each refusal with its words and exit code.
3. **Every schema and interface written out:** as code, every object strict, the signatures between
   layers, what's derived and never stored, times in UTC.
4. **The user's answers:** each choice quoted and dated, with what was rejected and why; nothing the
   user hasn't decided stated as decided.
5. **Enough to verify from:** could someone write the verification plan from this file alone,
   without asking? Each gap is a finding.
6. **Sub-slices:** each one's contract given, its own design left for when it's picked up.
7. **Affects:** each package and its owner named; the risk rated, with why. **What's added, reworked and taken out,** tests
   too: look for what the new thing replaces and the design doesn't say goes. A surprise at the build is this review's miss as well as the design's.
8. **The rules:** fail loudly, no loose strings, no compatibility shims in dev, no new outside
   dependency without the user, no server unless the user asked.
9. **What it rests on: judge the reasoning, and don't look it all up again** (devalbo, 2026-12-28: "why would the reviewers want to check the links vs. the
   implementer stating where the docs support their decision?"). Does each quote bear out what's made of it? **What does the design rely on that has no row?**
   That's the one its author couldn't see. Has each "only tried" a test? Open the source only where a quote doesn't seem to fit.
   **Know the library first** (devalbo, 2026-12-29): what does it offer for this job that the design doesn't use, and is there a trial behind each "no"?
