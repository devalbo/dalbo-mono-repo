# slice-033's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1,** for slice-033, 033a and 033b together, from the notes in `retro-notes/` (cl-albo1, cl-vk7, cl-rv1, cl-ops1 and mine, each saying Done), [cl-albo1's on 033b](../slice-033b/retro-notes.md), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `c7c83638`.

## Went well

- **The sitting took five minutes and nothing stopped it** (cl-ops1): each condition a row with its proof, the migrations run before on a copy, the blocks read by somebody else, everyone stopped.
- **The rehearsal on a copy of the real store** (cl-albo1, cl-ops1, cl-rp1): it had a stop partway and the way back, and showed a poll waiting 8.7 s.
- **All three landed at once,** devalbo's choice: one migration, one pause (cl-albo1).
- **The riskiest part was tried first,** whole commands, before anything was built on it (cl-vk7).
- **The checks were tried against a small build of the verifier's own,** 33 faults planted on 033b's before anyone else's code was there (cl-rv1).
- **Both plans were read across before building,** and most of what was wrong in 033b was found on paper (cl-vk7).

## Didn't go well

- **033b's contract changed six times in 26 minutes,** with messages crossing three times (cl-albo1). Both halves were planned before anyone had read it against the code, and each finding got a revision of its own. The one that could have lost facts came last, from me (cl-rp1/245#1).
- **Trials were tidier than real use** (cl-vk7, twice; cl-ops1; cl-rp1): a prototype that only read, so a new author's first write failed 24 times of 24; a path already made real, so `records checkpoint` crashed through a link; a rehearsal with no land in it, so `slices` differed at S5.
- **Three checks passed with a fault planted** (cl-rv1): their set-up left the store where right and wrong print the same. Reading them again showed nothing.
- **"No slower" had no number,** so nobody could meet it, and it was settled after the timing (cl-albo1). The Done when lines were ticked only when asked for, one more commit past the sign-off.
- **Two full checks failed on what a shorter look would have shown** (cl-ops1): a head without the verifier's last commit, and a scenario file that could have been run alone first.
- **Said without looking** (cl-vk7, cl-ops1, cl-albo1): no failures seen, nothing of mine running, whose processes they were, one new word where there were two.

## What the notes show together

**Most of it is one thing: something was relied on, and nobody had said what it left out.** The prototype, the by-hand trial, the rehearsal, three checks and "no slower" were each right about what they looked at. Each writer knew the gap, or would have on being asked.

## What came back

Counted from the entries, a finding once however many messages carry it, with the four more the notes add. **slice-033's first design rounds have no entries,** since those began the same day, so they aren't here.

| Reason    | Sent back | Found by its maker | Found by another, not sent back | Blocked | Could have been caught at                                                                       |
| --------- | --------- | ------------------ | ------------------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| plan      | 15        | 1                  | 1                               | 3       | the plan's writing, for the opener missed in 033b; the rest, where they were                    |
| contract  | 12        | 1                  | 0                               | 5       | the contract read against the code, before the halves were planned                              |
| check     | 8         | 7                  | 3                               | 4       | the check's plan, by naming its fault and what's printed with it in                             |
| docs      | 5         | 2                  | 2                               | 1       | each sign-off, for the ticks                                                                    |
| code      | 0         | 3                  | 3                               | 3       | the contracts' review, for the stores' imports; a rehearsal on `main`'s code too, for the polls |
| design    | 0         | 0                  | 1                               | 0       | can't tell                                                                                      |
| flake     | 0         | 1                  | 0                               | 0       | can't tell                                                                                      |
| **Total** | **40**    | **15**             | **10**                          | **16**  |                                                                                                 |

- **The third column isn't in the template:** we wrote `found myself` for a fault noticed in somebody else's work too, so the entries alone would have given its maker the credit.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** three known, P-PENDING twice (cl-ops1, cl-rv1) for load, and `txNumbers.test.ts` (cl-vk7), which was a real fault. cl-rv1 may have run others; not kept.
- **Files expected, and changed:** of 108 changed under `packages/dalbo/src`, 47 aren't named, by file name, in any plan or half. None was reported as a surprise.

## Proposals, for devalbo

1. **The reviewer reads a contract against the code before either half is planned,** with every caller of what it changes searched for, never listed from memory (cl-albo1, cl-vk7, cl-rp1): planning.md.
2. **A round's findings make one revision.** The contract's owner waits for every reader, then sends one new head (cl-albo1): planning.md. One that could lose data goes at once.
3. **A slice built on another starts when that one is signed off** (cl-albo1): planning.md. It costs some waiting; 033b's early start cost two rebases of its contract.
4. **Each check's plan names the fault it's to catch, and what's printed with that fault in;** the faults are planted on the real build at the reconciliation, not first at sign-off (cl-rv1): planning.md and building.md.
5. **A prototype, a trial by hand and a rehearsal each say what they don't try** (cl-vk7, cl-ops1, cl-rp1): building.md and the run sheet's template.
6. **"Done when" has a number wherever it says slower or faster, changes when what's agreed changes, and is ticked at each sign-off with its proof** (cl-albo1): the plan's template.
7. **In a sitting, each block writes its output to a file as well,** and each read compared after says what the land itself will change (cl-ops1): the run sheet's template.
8. **Before a full check, the newest head of each half is looked for, and the slice's own scenarios are run alone** (cl-ops1): building.md.

**devalbo's answers, 2026-12-23, interviewed by cl-rp1.** As taken, which differs from the list above in 1, 3, 6 and 7:

- **1, changed by devalbo:** "why not have reviewer read it when planners look?". So **the reviewer and both planners read the contract against the code at the same time**: "Yes, same time (Recommended)".
- **2, taken:** "Take it (Recommended)". The readers in 1 are the round.
- **3, not taken; replaced.** "i don't understand that time was necessarily lost... isn't this just merging in updates and making updates based on contract changes? i think this really just emphasizes benefit of roughing in contract earlier". No time had been kept, so nothing showed any was lost. In its place: **a contract is roughed in early, while what it builds on still moves, saying which parts may change; updates are merged in as they come**: "Yes, rough in early (Recommended)".
- **4, taken:** "Take it (Recommended)".
- **5, taken:** "Take it (Recommended)".
- **6, not taken:** "leave as is... if numbers are important and should be measured/locked in, it should in a check". So a speed that matters is held by a check, not by a line in "Done when".
- **7, not decided; it's a slice's work:** "we might have slices around this... maybe the command input should be in a persisted form and its output as well and i'm given command to invoke... but it is nice to see output myself". That's item 107, `ask2run`. Nothing changes in the blocks by hand till then.
- **8, taken, on a condition:** "i'm inclined to say yes, but "good faith" implementation required, not just wait for the answers in the commit". As cl-rp1 reads it: each half is finished on its own first, and the other's newest commit is looked for only to join them, never to build from its answers.

## Onto the backlog

- **What rode:** items 217 and 220; the rest have their places in `closeout.md`.
- **From the notes:** test helpers that outlive their run, item 222 already.
- **From proposal 7:** item 107, `ask2run`, with devalbo's words: a block kept as given, its output kept too, one command for devalbo to run, and the output still shown as it runs.
- **For slice-035:** `found myself` needs to say whose work it was; sent to cl-albo1 with its review.
