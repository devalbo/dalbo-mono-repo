# slice-047g's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-rv1, cl-ops1 and mine), `closeout.md` and the messages' entries. Landed on `main` at `8fdbdea67b50c194a41d1b6f61e076f9fa1abca8`.

## Went well

- **The build came back right the first time:** 36 minutes from the plan's commit to the hand-off (cl-rv1), and nothing blocked.
- **The tests gone were named in the plan, each with what's in its place,** and `tests:kept` named the same ten at the landing. Nobody had to work it out.
- **Putting it together with slice-023h was cheap, since it was planned:** cl-ops1 had said which would land first, so no whole check was run before the merge. The merge took three minutes (cl-rv1).
- **A test held what three of us had wrong.** We'd each said that `contract`'s row should go from a list; `checkers.test.ts` failed, and it stayed.
- **It landed 49 seconds after its check ended,** the commands read and devalbo's go given while it ran (cl-ops1).

## Didn't go well

- **Its whole check took 35 minutes and not 17, and 18 of them were a wait.** The scenarios held out for all 13 workers, by the pool's rule of a tenth of a suite's usual time, while the daily's stress cases had 6 and 7 were free for most of it (cl-ops1). They then took 16 m 42 s on 7. **Not planned:** for slice-031h1's next design, which is about how a suite asks for workers.
- **It said it was waiting for 4 workers, its least, and not the 13 it held out for** (cl-ops1). So nobody saw why. **Not planned:** the same design.
- **Its first design had three things wrong of what the code does today,** written from its docs and its names (cl-albo1). **No feature:** reading the code a design changes before describing it.
- **Signed off at 02:48 UTC, and its candidate made at 14:03** (cl-ops1): nobody was polled in between, and the daily came first. **No feature:** it's devalbo's night.

## Our own mistakes

| What was done                                                                    | By       | Who caught it, and when                       | What it cost        | What would have prevented it                    |
| -------------------------------------------------------------------------------- | -------- | --------------------------------------------- | ------------------- | ----------------------------------------------- |
| Took `contract`'s row out of `COUNT_NOTHING`, though `quick` still runs it       | cl-rv1   | `checkers.test.ts`, before the merge's commit | putting it back     | reading what the list says it's of              |
| Expected the same row to go                                                      | cl-rp1   | cl-rp1, reading the merge                     | nothing             | the same                                        |
| Left two things a check leans on with nothing holding them                       | cl-rv1   | cl-rv1, planting faults before the hand-off   | a case each         | nothing sooner: planting is for that            |
| Named two pairs wrong in the first design, from the test files' names            | cl-albo1 | cl-rv1, reading the design                    | in the same round   | reading what each file imports                  |
| Told devalbo no whole check of it was recorded, where one was                    | cl-ops1  | cl-ops1, at the next poll                     | nothing             | reading the shared record by the slice's branch |
| Told devalbo that the scenarios were running, and twice that 5 minutes were left | cl-ops1  | cl-ops1, some minutes on                      | a wrong expectation | a wait that says what it's holding out for      |

## What came back

Counted by hand from the entries that name it: the two versions of the design, the build and its merge. One found by two of us is counted once, as near as I could tell from its words.

| Reason   | Sent back or noted by a reader | Found by its maker | Blocked | Could have been caught at                           |
| -------- | ------------------------------ | ------------------ | ------- | --------------------------------------------------- |
| design   | 6                              | 0                  | 2       | the design, where it was                            |
| contract | 3                              | 0                  | 1       | the same                                            |
| plan     | 5                              | 0                  | 0       | the same                                            |
| docs     | 2                              | 0                  | 0       | one at the design; the guide's words, with the plan |
| check    | 1                              | 0                  | 0       | the build's review, where it was                    |

- **Checks run again with nothing changed:** none.
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None.

## Onto the backlog

- **How long a suite holds out for every worker, and what it says while it does:** for slice-031h1's next design, by cl-albo1. Sent in cl-rp1's message of 2026-12-27.
- The line that reads `/seams/` as `integration` is item 316.
