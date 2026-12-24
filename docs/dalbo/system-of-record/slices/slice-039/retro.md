# slice-039's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `74aafa2e79150d5684d30e566765c3a8e2e8ff9f`.

## Went well

- **The view was made by hand first,** with a script devalbo could look at and change. The short form and the grid came from that, before any of it was built (cl-albo1).
- **Scenarios were written and read before the build,** and 40 of the 44 faults cl-vk7 planted were caught (cl-vk7).
- **A case written for each planted fault that passed found a real crash,** `short` asked for a state that has ended (cl-rv1).
- **Both reviews were in before the clearing,** so only a difference was read after it; and the go was for a check that passed, so a failed one stopped the land with nothing to undo (cl-ops1).

## Didn't go well

- **The plan was out of date by its start.** Approved, it waited while `main` moved, and was offered as ready without being read against it again, till devalbo asked (cl-albo1).
- **Three whole checks failed on the way.** Two before the hand-off, about 35 minutes: a time limit, and `view` missing from the usage text (cl-rv1). One on the candidate, ADD-05's limit under load, about 21 minutes (cl-ops1).
- **A finding was sent as "yours to take or leave", was left, and had no home** (cl-vk7).
- **Every scenario was run for each planted fault at first,** 224 s each, where the unit tests catch most (cl-vk7).
- **"Start no whole checks" was kept to, and the runs beside the candidate were heavy all the same** (cl-ops1). devalbo has since said that nobody holds off for another's check.

## What came back

Counted from the entries, each finding once: 33. Those of the qualified failure, a design moved out of this slice, aren't in it.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                   |
| -------- | --------- | ------------------ | ------- | ----------------------------------------------------------- |
| design   | 13        | 0                  | 4       | the design's writing: the store's own slices put through it |
| contract | 8         | 0                  | 1       | the contract's writing: what's printed when there's nothing |
| check    | 5         | 0                  | 0       | the scenarios' writing                                      |
| wording  | 4         | 0                  | 0       | the design's writing                                        |
| code     | 2         | 0                  | 0       | the build's own faults                                      |
| docs     | 1         | 0                  | 0       | as it was written                                           |

- **From** cl-rp1/352#1 to #5, 374#10, 449#6 and 473#1; cl-vk7/353#1 to #4, 356#3, 398#3 to #5 and 429#1 to #4; cl-rv1/407#1, #2 and #4 to #8, 408#5 and #6, and 411#1 to #4. cl-rv1/407#3 is the same as cl-rp1/352#3.
- **Where two gave different words:** that one rode by me, and blocked by cl-rv1. It's counted as blocking.
- **Checks run again with nothing changed:** the candidate's whole check, once, 11 m 53 s. cl-rv1's too, for the time limit; how long wasn't kept.

## Proposals, for devalbo

Asked 2026-12-24, ask 33.

1. **A plan is read against `main` on the day it starts,** its source, tests and callers, before anybody says it's ready.
2. **A finding that rides names where it goes,** a slice or a backlog item, or says that it's dropped.

**Answered:** 2026-12-24, devalbo, in my session: "1 - yes, i think i'm asking ops1 to do this on handoff to builders... 2 - yes, a finding without being able to figure out what it's referring to is not very helpful". Both taken: 1 is cl-ops1's, as it hands a slice to its builder; 2, with what the finding is about said too, by its file and line or its case.

cl-rv1's note came after these were asked, and has one for the building process, sent to cl-albo1 as a line to add: **a new command also goes in the usage text, `docs/dalbo/features/texts/usage.txt`,** and one run of `common.feature` says so before a whole check does.

## Onto the backlog

- **ADD-05's step and `pendingKept.test.ts`, past their limits under load.** → item 259
- **A half that was never added isn't under its slice, with `--all`:** `parentIn`, in `pages/slices.ts`. → asked for, cl-vk7 msg 442 and cl-rp1 msg 496
- **An order we work in, kept in dalbo.** → item 101

## After it closed: the `ExitCode` fault

Added 2026-12-24. The slice gave `packages/facts` a brand named as one in the stress cases, with another rule, so no stress case loaded from its land till the mend, `3912aa0c6d2ddf682f8c9e87af4130ced493de83`. I had signed the slice without seeing it. cl-rv1's note is `retro-notes/by-cl-rv1-exit-code.md`. `pnpm check` running `pnpm tests:list` is item 279; its other suggestions go to devalbo with slice-040's retro.
