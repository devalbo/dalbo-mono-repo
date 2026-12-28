# slice-033d: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it, with cl-vk7. Written 2026-12-28 (UTC), the day it landed, from my messages 868 to 925 and the plan.

## As it went

- **The small trial paid for itself.** Setting dalbo wrong by hand and asking a reader what the report told them gave five changes to the contract that no test had asked for (871).
- **Evolu's store took the most time.** Where its worker stops, no call waiting on it is ever answered, and a store opened after it in the same process waited for ever too, on locks the stopped one keeps (911, 917). `madeWhole` had met those locks before, and what it learnt was in its own file alone.
- **It waited in line twice:** 41 minutes behind slice-057b's candidate (895), then behind a daily (900).

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                              | Who caught it, and when                                                  | What it cost                            | What would have prevented it                                            |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------------- |
| Wrote the first tests of Evolu's stop so that they passed without reaching the new code | me, by the coverage, before the hand-off                                 | writing them again                      | looking at the coverage of new code before believing a test that passes |
| Ran the related tests without coverage                                                  | me, by the first whole check, which failed on one branch no test reached | a whole check                           | `--coverage` on the related run                                         |
| Left 11 plain types in `args.ts`, which I'd edited                                      | cl-ops1 (1100)                                                           | a new head, `caa344e6`, and its reviews | the look for them at each hand-off, which is a rule since today         |

## Checks run again

The whole check, for each new head. The last one took 15 of its 17 tasks from the cache.

## Each new check, run on the right code first

The trouble features passed on the right code. TROUBLE-18 hung on it, and that was a fault in dalbo and not only in the scenario (911).

## Once it's landed

- **Went well:** two reviewers planting faults apart, and cl-rp1 trying the refusal's own advice, which is unsafe where what's named is a folder.
- **Didn't:** the head moved five times or so after it was first handed over, and clashed with `main` once it was signed.
- **Differently:** `main` merged in just before the last review, so what's signed is what lands.

Done: 2026-12-28.
