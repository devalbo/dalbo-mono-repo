# slice-NNN's implementation: how the design is built

Template: implementation, version 3, 2026-12-09T23:48Z.

Author: <the builder, a caller id, a name as dalbo's --author takes it (cl-albo1, devalbo)>. Reviewer: <the verifier>.

<!--
The implementation template (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three").
Copy it to docs/dalbo/system-of-record/slices/slice-NNN/implementation.md, written by the slice's builder, and replace each
<…>; drop this comment. It must meet the design, and is reviewed by the slice's verifier, with
docs/dalbo/system-of-record/templates/reviews/implementation.md as the reviewer's guide. Never written by the one
who writes the verification plan.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:14Z: its author's field, and its reviewer's, as caller ids.
- 1, 2026-12-09T03:58Z: first.
-->

How design.md is built. <Its branch, and whether it lands alone or with its parent.>

## Where it lives

| Module | Holds  | Depends on |
| ------ | ------ | ---------- |
| <path> | <what> | <what>     |

<Each folder's count against code-style-rule-49.>

## The functions

<The functions behind the design's interfaces, with their signatures, and the ports each takes
(time, git, files) so its tests step them by hand.>

## The parts, in order

1. **<Part>:** <what it builds, on what the part before built; each a commit, each compiling with
   its unit tests at 100% coverage.>

<The last part, if it lands with one: the one-time steps and the rollout, folder by folder or entry
by entry, and who does each.>

## Words, in docs

<Each doc that names what changes, whose it is, and whether it's changed in the branch or sent to
its owner.>

## Before hand-off

<The search of every test and fixture for what it changes; main merged in; --quick; the hand-off's
risk and who it asks.>
