# slice-047b's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-vk7, cl-rv1, cl-ops1 and mine), `closeout.md` and the messages' entries. Landed on `main` at `770e7a53360ba1466b822067ab7e3a05f0c10c31`.

## Went well

- **One version of the design was enough** (cl-albo1): the stages had been timed, and what done means agreed, before it was written.
- **moon was tried in 13 small cases before any code was written** (cl-vk7). It calls a suite it was stopped in `failed`, and the code was written to that.
- **The two stages helped their own build** (cl-vk7): one run named a format fault and a smell together.
- **The reviewer's runs were given to somebody who doesn't build or review it,** and that led to a fault that two readings had passed.
- **It landed 52 seconds after its check ended,** and 24 minutes after it was handed back (cl-ops1).

## Didn't go well

- **A stop between the two stages was said to be handled, by two of us, and wasn't.** I'd read it, and cl-rv1 had tried it, with a wait of 50 ms in the trial that let the stop be heard. The code had no such wait. **Built already,** in part: the guide's building process has a trial say what it leaves out. What it adds that the real thing hasn't is the same thing the other way round, and cl-rv1 says it from now on.
- **Signed off at 02:48 UTC, and landed at 15:18** (cl-ops1): it waited for slice-047g, which it conflicted with, and that waited for a poll and the daily. **No feature:** it was devalbo's night.
- **Checks were run beside a candidate's,** though its file was there. **Planned:** item 318, a check waits while a candidate is being checked.

## Our own mistakes

| What was done                                                                               | By       | Who caught it, and when                        | What it cost                                   | What would have prevented it                                   |
| ------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------- |
| Signed off the look for a stop between the stages as right                                  | cl-rp1   | cl-vk7, writing the case                       | a mend in two files, in the merge's time       | asking whether the stop could have been heard by then          |
| Put a wait in a trial that the code hasn't, and didn't say so                               | cl-rv1   | cl-vk7, the same                               | the same mend                                  | asking of each thing a trial adds whether the real one has it  |
| Counted moon's starts by what moon wrote, which one ended at once never writes              | cl-rv1   | cl-rv1, minutes later                          | one more run                                   | counting where it's started                                    |
| Ran checks beside cl-ops1's candidate                                                       | cl-vk7   | cl-vk7, reading the output after               | about 40 s of load on a check that passed      | item 318                                                       |
| Wrote stop tests that a moon never told to stop would pass                                  | cl-vk7   | cl-vk7, by planted faults, before the hand-off | a commit, and a fault run past its 400 s       | asking what else could have ended it                           |
| Didn't look at which names its tests write out, with slice-047g due                         | cl-vk7   | cl-rp1, in the build's review                  | three names put right in the merge             | trying the merge with what's next in line                      |
| Placed the contract's parts otherwise than they were built                                  | cl-albo1 | cl-vk7, as it was built                        | a question                                     | looking at where slice-047a had put its own                    |
| Had `progress.py` look for words the pool no longer prints, so it never said a suite waited | cl-ops1  | cl-ops1, as this slice's check ran             | slice-047g's 18 minutes of waiting went unseen | trying one's own scripts when a landing changes what they read |

## What came back

Counted by hand from the entries and messages of the design, the build and its merge; one said by two of us is counted once.

| Reason   | Sent back or noted by a reader | Found by its maker | Blocked | Could have been caught at                           |
| -------- | ------------------------------ | ------------------ | ------- | --------------------------------------------------- |
| design   | 3                              | 0                  | 0       | the design, where it was                            |
| plan     | 1                              | 0                  | 0       | the same                                            |
| contract | 1                              | 0                  | 0       | the same                                            |
| docs     | 2                              | 0                  | 0       | one at the design; the guide's words, with the plan |
| check    | 3                              | 1                  | 1       | one at the design, the others as it was built       |
| code     | 0                              | 1                  | 0       | the build's review                                  |
| wording  | 1                              | 0                  | 0       | the build's review, where it was                    |

- **Checks run again:** cl-vk7's `pnpm check`, once, after the stop tests were mended; cl-rv1's trial of a stop, since the first had hidden the fault. No flake.
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None.

## Onto the backlog

Nothing new.
