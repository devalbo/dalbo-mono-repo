# slice-NNN's implementation: how the design is built

Template: implementation, version 6, 2026-12-22T19:30Z.

Author: <the builder, a caller id, a name as dalbo's --author takes it (cl-albo1, devalbo)>. Reviewer: <the verifier>.

<!--
The implementation template (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three").
Copy it to docs/dalbo/system-of-record/slices/slice-NNN/implementation.md, written by the slice's builder, and replace each
<…>; drop this comment. It must meet the design, and is reviewed by the slice's verifier, with
docs/dalbo/system-of-record/templates/reviews/implementation.md as the reviewer's guide. Never written by the one
who writes the verification plan.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 6, 2026-12-22T19:30Z: the files it expects to change, listed (devalbo, 2026-12-22: "we should update our retros and messaging to better capture those items for future harvesting").
- 5, 2026-12-14T01:04Z: the docs a slice changes are its own work, the command catalog first (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work").
- 4, 2026-12-13T14:33Z: the builder's alignment with the code at hand, first (devalbo, 2026-12-13: "pre "implementaiton plan written" should have some alignment of soul/capability/understanding with the code at hand").
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:14Z: its author's field, and its reviewer's, as caller ids.
- 1, 2026-12-09T03:58Z: first.
-->

How design.md is built. <Its branch, and whether it lands alone or with its parent.>

## Aligned with the code at hand

<Written before anything below; a gap goes to the slice owner first.>

- **Soul:** <each region of code the design affects: principal of it, concerned with it, or neither; the
  concerns held to there, from code-regions.md>.
- **Capability:** <what the work needs that the builder can't do, run or reach; or nothing>.
- **Understanding:** <how the code works now where the design changes it, by file; what surprised; what the
  design seems to have wrong, or nothing>.

## Where it lives

| Module | Holds  | Depends on |
| ------ | ------ | ---------- |
| <path> | <what> | <what>     |

<Each folder's count against code-style-rule-49.>

**Files it expects to change:** <each file there now, by path from the repo's root, one a line; a folder where it can't be said closer. Set beside the slices building at the same time, so two that meet in a file are known before either is built. Not corrected as the build goes: the retro compares.>

## The functions

<The functions behind the design's interfaces, with their signatures, and the ports each takes
(time, git, files) so its tests step them by hand.>

## The parts, in order

0. **`git merge main`,** or the parent's branch where the slice has one that's started; then the contract check (the guide's building, 1).
1. **<Part>:** <what it builds, on what the part before built; each a commit, each compiling with
   its unit tests at 100% coverage.>

<The last part, if it lands with one: the one-time steps and the rollout, folder by folder or entry
by entry, and who does each.>

## Words, in docs

<Part of the work, never after it (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"). Each doc that names what changes: the command catalog (`docs/guide/commands.md` on `records`: each command added, changed or replaced, its status, options and what it writes), the data pages for each row, the concepts, the processes, the package's README, the features, AGENTS.md; whose it is,
and the part that changes it, in the same commit as the code. A doc on `records` is changed in the records worktree and named
for the checkpoint at the landing. None to change says so.>

## Before handoff

<The search of every test and fixture for what it changes; main merged in; --quick; the handoff's
risk and who it asks.>
