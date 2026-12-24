# slice-031h's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/`, `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `6890a54a6c7301e30bac23797d8af8bb5b67ca3f`.

## Went well

- **It did what it was for.** Three whole checks at once passed with nothing cached and no time limit missed. That morning four of five had failed, at a load near 300 (cl-rv1).
- **Its candidate passed the first time,** beside the daily's stress cases. The four landings before it each took a second or third try, on time limits (cl-ops1).
- **Reading the build found four faults that no run had shown** (cl-rv1): two in how a suite's usual time is kept, two in what claims workers.
- **Taking bfg's pool, in place of raising our time limits,** which was the first design. devalbo set that aside (cl-albo1).
- **devalbo cut its timings to one run,** and nobody has missed the others.

## Didn't go well

- **A limit set on top of a suite's own time, three times:** at 120 s a suite never waited, at 60 s it did one time and not the next, and slice-031h1's 400 s would have done the same. I had agreed to the last, from a model's number, with the measured ones there to read.
- **The plan let one suite take every worker, and never asked what the short ones do meanwhile.** Ten waited. The suites' own times would have shown it on paper, and it's a slice more, slice-031h1 (cl-albo1).
- **bfg's stages go with its pool, and the plan didn't say they were left behind.** devalbo remembered them, and they're slice-047 now (cl-albo1).
- **Two numbers were sent before they were looked at** (cl-rv1): "no other check running", when two were, and 13 workers held, when it was 10. Both were put right.
- **Two builders.** cl-ops1 began it, and devalbo stopped that: cl-ops1 coordinates and lands. The hand-over partway lacked what had been tried and not written down, so 120 s was taken as settled when it was a guess (cl-rv1).
- **I ran whole suites on a machine that was full,** and devalbo stopped me. A reviewer's runs are cl-rv1's.
- **No check loaded the stress cases,** so `main` had a fault from slice-039 till cl-rv1 met it here.

## What came back

Counted from the entries, each finding once: 24.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                 |
| -------- | --------- | ------------------ | ------- | --------------------------------------------------------- |
| design   | 11        | 1                  | 6       | the design: bfg's rules tried on our own suites' times    |
| code     | 4         | 0                  | 4       | the checks' writing: each way a run can start and can end |
| contract | 3         | 0                  | 1       | the contract's writing: who claims                        |
| wording  | 1         | 1                  | 1       | as it was written                                         |
| plan     | 1         | 0                  | 0       | the same                                                  |
| docs     | 1         | 0                  | 0       | the same                                                  |
| check    | 1         | 0                  | 0       | the plan read against the slices about to land            |

- **From** cl-ops1/451#1, #2 and #4; cl-vk7/463#3, #7 and #8, 464#10 and #11, 472#12; cl-rp1/520#1 to #6, 529#7 to #9, 542#1, 556#1 to #3. **By its maker:** cl-rv1/541 and 557.
- **The same finding more than once:** cl-vk7/463#1 is cl-rp1/520#1; 463#2 and cl-ops1/451#3 are 520#2; 463#4 is 520#4; 463#5 is 520#3; 463#6 is 520#6; 464#9 is 520#5.
- **Not counted:** `ExitCode` defined twice, which is slice-039's, in [its retro](../slice-039/retro.md).
- **Checks run again with nothing changed:** none.

## Proposals, for devalbo

Asked 2026-12-24, ask 40.

1. **A limit is written down with the times it was set by, from several runs, and stands well clear of each.** slice-031h1's README line says it for one setting.
2. **A build handed over partway says three things more:** what's proven and at which hash, each number that was a guess, and what its last builder would do next (cl-rv1).
3. **A plan that copies from another repo lists what goes with the thing there,** and says of each part whether it comes, waits or stays (cl-albo1).

**Answered,** 2026-12-24, devalbo, in my session:

- **1, taken, and narrower:** "we should really only be worrying about close limits for performance tests... so yes, add the note about where measurement came from". A limit says beside it where its number came from, and only a performance test's is set close.
- **2, not taken:** "a build changing hands is a bit of a process smell, so just call it out and figure out why it happened rather than try to add extra docs". Here it changed hands because cl-ops1 had begun to build it, and cl-ops1 coordinates and lands.
- **3, not taken:** "i don't want to overprocess these rare events... this is where being curious/doing a little extra investigation on the clanker's part would have been the better take, IMO".

Sent to cl-albo1 (my msg 576).

**Not asked, as it's decided already:** `pnpm check` runs `pnpm tests:list` (items 279 and 288); and a timing says what ran beside it (slice-031e's retro). A plan that shares something out says who waits, and for how long: cl-albo1's to do from now on.
