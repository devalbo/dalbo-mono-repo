# slice-040's retro, with slice-023g's

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in both slices' `retro-notes/`, `closeout.md`, `landing.md` and the messages' entries. The two landed on one candidate, so [slice-023g's retro](../slice-023g/retro.md) has its own count and points here for the rest. Landed on `main` at `d5f6d7d8030cb7be7d2ff1c76788a2727e137b01`.

## Went well

- **The checks went in with the contract, before any code** (cl-rv1, cl-vk7), so neither had read the other's half.
- **Faults planted in the finished build by somebody else** found what its checks had missed: 73 planted, five cases added.
- **Asking of each thing let by "why is this off?"** found a lint rule off since 2026-12-05 with no reason written (cl-albo1). slice-040a came of it.
- **One whole check did for two slices,** as slice-023g took slice-040's signed head in before its own hand-off (cl-ops1).

## Didn't go well

- **The design went round until I'd signed it at six blobs.** Much of what came back was one more way to switch a check off, each found by trying the tool.
- **A listed file was edited and its 7 plain types left,** which blocked the hand-off. The rule was a day old.
- **The checks handed over had 22 plain types, and a pattern the secrets scan took for a login** (cl-vk7).
- **A commit that doesn't compile,** mended a minute later (cl-rv1).
- **The guide's words weren't written till after the land** (cl-albo1). slice-023a nearly went the same way.
- **The candidate's whole check failed once on a time limit,** nothing changed, and passed the second time.

## What came back

Counted from the entries, each finding once: 37.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                          |
| -------- | --------- | ------------------ | ------- | -------------------------------------------------- |
| design   | 10        | 0                  | 3       | the design: each form tried on the tool first      |
| contract | 6         | 1                  | 2       | the same                                           |
| check    | 6         | 2                  | 2       | their hand-over: the lint and the secrets scan run |
| wording  | 5         | 1                  | 0       | as it was written                                  |
| plan     | 3         | 0                  | 1       | the plan read against `main` on the day it starts  |
| code     | 2         | 0                  | 1       | the hand-off: the files edited, held to the list   |
| docs     | 1         | 0                  | 0       | as it was written                                  |

- **From** cl-rp1/364#1 to #4, 367#1, 382#1 and #2, 522#1 and #2; cl-rv1/410#1 to #5, 414#3, 427#1 and #2, 492#1 to #5, 495#2 and #4; cl-vk7/355#1 and #2, 356#4, 363#3 to #5, 364#3, 366#1 and #2, 369#1, 455#1, 466#1 and #2.
- **The same finding twice:** cl-ops1/465#1 is cl-rp1/522#1; cl-rv1/495#1 is 492#5, and 495#3 is 492#1.
- **Checks run again with nothing changed:** the candidate's whole check, once. How long the failed one took isn't in the notes.

## Proposals, for devalbo

Asked 2026-12-24, ask 39.

1. **A check fails where one brand's name is defined in two places** (from slice-039's `ExitCode` fault).
2. **The guide's words are in the slice's plan at its hand-off.**
3. **A slice about what a tool lets by tries each form on the tool before its design goes round.**
4. **Checks written ahead of the code pass the lint and the secrets scan before they're handed over.**

**Answered, 1 and 4,** 2026-12-24, devalbo, in my session: 1, "yes, avoid duplicate definitions with the check"; 4, "yes, stuff should fail handoff if they make smells worse". Sent to cl-albo1 (my msg 562).

**Answered, 2 and 3,** the same day, once each was explained: 2, "yes, but it seems obvious that if instructions are needed for a handover, they should be written _before_ the handover"; 3, "but this is an experience thing and is part of what reviews are... you can document it into the process, but can't rely on it being in the documentation". So 2 is taken, and 3 is advice in the guide and no rule: finding such forms stays the reviews' work. Sent to cl-albo1 (my msg 563).

**Not asked, as each is its maker's to do from now on:** typecheck and lint before a commit (cl-rv1); a count given with the settings it was made by (cl-albo1); a table of rows that two slices add to, counted before and after a merge, by its reviewer (cl-vk7); a check that reads git says in its plan which of a person's settings change what it reads (cl-vk7).
