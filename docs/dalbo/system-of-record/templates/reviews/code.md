# Reviewing a branch's code

Template: review guide: code, version 7, 2026-12-29T03:48Z.

<!--
The guide for a code review (bfg-mono-repo's docs/work-items.md, "A review"), by clanker-1 and the owner of each
area whose behaviour it changes. Written from review.md, at
docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/code/by-<reviewer>.md (docs/<branch>/ or
other/<branch>/ for a branch with no slice).

Versions (newest first; a change bumps the number and the time, and says what changed):
- 7, 2026-12-29T03:48Z: the library understood first, and each new test's line of ours (devalbo, 2026-12-29, by cl-rv1/999 and 1000).
- 6, 2026-12-28T18:45Z: what the build came to rest on (devalbo, 2026-12-28: "how do we get "check the docs, look at the source code" to be a more native behavior?"; then "yes").
- 5, 2026-12-26T20:45Z: the tests taken out, and why (devalbo, 2026-12-26: "part of review should cover the test removal/reasons").
- 4, 2026-12-14T01:04Z: the docs checked, the command catalog first (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work").
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

Read the branch's own change against where it meets `main`, whole, with its plans. Check:

1. **It builds the implementation plan,** and the design's contract holds: commands, words and
   schemas as the design shows them.
2. **Its verification** (verification.md in this folder): a code review includes it.
3. **The style guide and principles:** names read plainly, no loose strings, no casts or `!`,
   readonly fields, hooks only setting state, async kept from logic.
4. **What it reaches:** the packages it touches and their owners; mechanical shares said as such.
5. **Commit messages:** each one-line, by code-style-rule-29, no old version names.
6. **The handoff:** its risk rating, its departures (any name or word people see, changed), its
   passing `--quick` on the pinned head.
7. **The docs, with the code:** each command this branch adds, changes or replaces is in the command catalog as built, its status, options
   and what it writes; the data pages, README, features and processes say what the code does. A doc left behind is a finding.
8. **The tests taken out or made weaker, each with its reason** (devalbo, 2026-12-26: "part of review should cover the test removal/reasons"): in the plan's Takes out or Reworks, or a surprise.
   Read the reason against the code: what it tested is gone, or the test said to have its job fails when that breaks. The review names each, agreed or not, or says none went.
   By hand until slice-047f: the tests in the branch's diff against `main`, every kind, a feature file's rows too.
9. **What the build came to rest on** that the plan hadn't: a row for each in the hand-off, its source quoted, judged as a design's are.
10. **Each library the code uses, understood before the review begins,** and before any test is written around it (devalbo, 2026-12-29). Say what was read, and at which version.
11. **Each new test: which line of ours would break it?** Where only the library could, the test is a finding (test design, "What's the library's, and what's ours").
