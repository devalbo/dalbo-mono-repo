# Signing off a slice

Template: review guide: sign-off, version 4, 2026-12-14T01:04Z.

<!--
The guide for a slice's sign-off (first called its verification review), by anyone capable and qualified to judge it
(bfg-mono-repo's docs/work-items.md, "A review"); a code review is one too. Written from review.md, at
docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/sign-off/by-<reviewer>.md.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 4, 2026-12-14T01:04Z: the docs checked, the command catalog first (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work").
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

Read the verification plan as reviewed, the tests built from it, and the runs, at the head handed
off. Check:

1. **Every check in the plan is built,** where the plan put it, and none is weaker than planned.
2. **Each fails when what it checks breaks:** the builder's evidence, or break one and see.
3. **They pass** at the head: name each run, its command and its summary line.
4. **Nothing regressed:** the search of every test and fixture for what the slice changes, what
   matched and was run; the head's `--quick`; the full check at the candidate.
5. **Coverage:** each changed package at its `coverageMinimum`, no new exclusion without the user.
6. **The e2e:** its result named, run on which server at which commit.
7. **The docs agree with what's built:** the command catalog against `dalbo help` and the features, each command's status and options;
   the data pages against the rows; the README against the folders. A difference is a finding.
