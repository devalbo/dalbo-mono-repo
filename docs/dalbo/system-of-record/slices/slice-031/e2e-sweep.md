# The 28 `@e2e` scenarios, and what holds each

Written by cl-rv1, 2026-12-22, for slice-031a (backlog item 171), from the features and unit tests at `2a122252`. No check runs these scenarios: they need real git, which slice-002e's tier is to give them. This page says what `pnpm check` holds in their place.

**What came of it: each one's behaviour is held by a unit test, and no case needs adding.** The tests are in `packages/dalbo/tests/unit/`, each found by reading it, not by its name alone.

**What none of them holds:** the parts joined up. The unit tests run dalbo's commands on a stand-in for git, and dalbo's git adapter on a stand-in for its output (`adapters/git.test.ts`). That real git gives what the stand-ins do was last seen by hand, in slice-002a's validation, for all but SLICES-14 (`docs/dalbo/features/README.md`), and START-33 and START-38 have come since. That's slice-002e's to close.

| Scenario  | What it says                                                          | Held by                                                                                                 |
| --------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| START-01  | a start drafted from the template: what it prints                     | `cli/sliceStartCli.test.ts` (--title), `commands/sliceStart.test.ts`                                    |
| START-02  | the plan it wrote                                                     | `commands/slicePlan.test.ts` (drafts the plan)                                                          |
| START-03  | a start from a plan's file                                            | `cli/sliceStartCli.test.ts` (starts a slice), `commands/planFile.test.ts` (filled in)                   |
| START-04  | a slice planned already: the start alone is written                   | `commands/sliceStart.test.ts` (planned already)                                                         |
| START-05  | a part, from its parent's recorded branch                             | `commands/sliceStartSubslice.test.ts` (on its parent's recorded branch)                                 |
| START-06  | a part whose parent has no start, with `--onto`                       | `commands/sliceStartSubslice.test.ts` (started by hand)                                                 |
| START-07  | a part whose parent has ended: started, and warned                    | `cli/mainWrites.test.ts` (under an ended parent), `commands/sliceStartSubslice.test.ts`                 |
| START-11  | started already: refused, its words                                   | `commands/sliceStart.test.ts` (the slice and its plan)                                                  |
| START-14  | `--onto` other than the parent's branch: refused, its words           | `commands/sliceStartSubslice.test.ts`                                                                   |
| START-15  | `--onto` a branch that isn't there: refused                           | `commands/sliceStart.test.ts` (branches): the words, met there by `main` missing, not by `--onto`       |
| START-16  | its branch there already: refused, its words                          | `commands/sliceStart.test.ts` (branches)                                                                |
| START-17  | a file at the plan's path: refused, its words                         | `commands/sliceStart.test.ts` (a plan already at its path)                                              |
| START-30  | the plans folder read-only: the plan on stdout, the refusal on stderr | `cli/mainWrites.test.ts` (Design 21), `commands/sliceStart.test.ts`                                     |
| START-31a | a read-only store: refused, nothing written                           | `commands/sliceStart.test.ts` (a store refuses the facts); on real files, ALL-09a and ALL-09b, run      |
| START-31b | then writable, run again, and it finishes                             | `commands/sliceStartRerun.test.ts` (V12); on real files, ALL-09c and ALL-09d, run                       |
| START-32  | the plans folder writable again: the plan written, no fact twice      | `commands/sliceStartRerun.test.ts` (V13)                                                                |
| START-33  | a purpose subslice, on its parent's branch, with no plan              | `cli/mainPurpose.test.ts`, `commands/slicePurpose.test.ts`                                              |
| START-38  | its branch there already: switched to                                 | `commands/slicePurpose.test.ts` (made by hand or by a run before), `adapters/git.test.ts` (its command) |
| SLICES-04 | the branch made with the plan as written: nothing more said           | `cli/renderSlices.test.ts`, `commands/sliceView.test.ts` (is made)                                      |
| SLICES-05 | the branch not made: said, with git's commands                        | `cli/sliceStartCli.test.ts` (is followed by slices), `commands/sliceStartAgain.test.ts`                 |
| SLICES-06 | the branch with no commit of its own                                  | `cli/renderSlices.test.ts`, `commands/sliceStartAgain.test.ts`                                          |
| SLICES-07 | its plan changed since the start                                      | `cli/renderSlices.test.ts` (Design 8), `commands/sliceView.test.ts`                                     |
| SLICES-08 | the branch not made, the plan not in the working copy                 | `commands/sliceStartAgain.test.ts` (say first)                                                          |
| SLICES-09 | the first commit doesn't add the plan                                 | `cli/renderSlices.test.ts`, `adapters/git.test.ts` (the files it added)                                 |
| SLICES-10 | a part merged into its parent's branch                                | `cli/renderSlices.test.ts` (Design 12), `commands/sliceView.test.ts`                                    |
| SLICES-11 | a slice at the top merged into `main`                                 | `cli/renderSlices.test.ts` (Design 12), `commands/sliceView.test.ts`                                    |
| SLICES-12 | the branch it started on is gone                                      | `cli/renderSlices.test.ts`, `commands/sliceView.test.ts`, `commands/sliceStartAgain.test.ts`            |
| SLICES-14 | two starts of one slice: the first holds                              | `commands/sliceView.test.ts` (its first start), `commands/factRows.test.ts` (one moment, then by id)    |
