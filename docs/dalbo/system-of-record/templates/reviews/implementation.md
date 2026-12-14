# Reviewing an implementation plan

Template: review guide: implementation, version 5, 2026-12-14T01:04Z.

<!--
The guide for an implementation plan's review, by the slice's verifier
(bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three"). The review is written from
review.md, at docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/implementation/by-<reviewer>.md.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 5, 2026-12-14T01:04Z: 6 names the docs, the command catalog first (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work").
- 4, 2026-12-13T14:33Z: the builder's alignment checked (8).
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

Read implementation.md whole, against design.md as approved. Check:

1. **It meets the design:** every command, schema and interface in the design has its place in a
   part; nothing built that the design doesn't ask for.
2. **Where it lives:** modules, what each depends on, the layers kept one way, each folder within
   code-style-rule-49's twelve.
3. **Testable as built:** time, git, files and processes passed in as ports, so each module's unit
   tests reach 100% coverage without real IO.
4. **The parts, in order:** each compiles with its tests; each a commit; the order builds up.
5. **Rollout and one-time steps:** who does each, in which folder, and what happens to what's in
   flight.
6. **Words in docs:** every doc naming what changes, each in a part, in the same commit as its code: the command catalog (`docs/guide/commands.md` on `records`: each command added, changed or replaced, its status, options and what it writes), the data pages for each row, the concepts, the processes, the package's README, the features, AGENTS.md. A command the
   slice adds or changes and the catalog doesn't have in a part is a finding.
7. **Before handoff:** the test search, main merged in, `--quick`, the risk and who it asks.
8. **Aligned with the code at hand:** every region the design affects is named with its concerns, what it
   says of the code as it is now is true, and no gap is left open.
