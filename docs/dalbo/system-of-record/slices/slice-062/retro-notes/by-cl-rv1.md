# slice-062: cl-rv1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), after it landed, from the plan's record, the branch's commits and the messages of the time. No notes were kept as it went, so what isn't in those isn't here.

## As it went

- **The whole check found what the design hadn't:** a store that's refused lost the `-wal` beside it, since the last connection to close that can write puts it into the file. So where there's a `-wal`, the list is asked first on a connection that only reads.
- **A test passed the whole check and then failed 2 runs in 6 by itself,** `openedBusy.test.ts`. It showed only since a new test was run again and again.
- **slice-062b found two gaps in slice-062 while both were open:** a stopped run whose old rows all went with a dropped table had no test; and a row written again under the id it had would be deleted. The second can't come of any real dalbo's rows, and is mended in slice-062b.

## Faults I found myself that no message has

none: the second gap above is in 993.

## My own mistakes

| What I did                                                                                 | Who caught it, and when                       | What it cost                                                             | What would have prevented it                                                                             |
| ------------------------------------------------------------------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Handed over with no test of two `facts migrate`s at once, devalbo's rule of the same day   | cl-vk7, by reading (835)                      | one more round                                                           | the hand-off's own list asking "can it stop partway? then where are its two callers?"                    |
| Handed over with four conditions held by no unit test                                      | cl-vk7, by planting 39 faults (841, 844, 845) | four tests to land later, and the candidate told to stop, then go on     | the step proposed in slice-033d2's notes: each condition that's added is planted before it's handed over |
| Left a comment naming two ways of opening that were gone                                   | cl-vk7, by reading (835)                      | a line                                                                   | a search for the old words before the hand-off                                                           |
| Put the four late tests on slice-062's branch after its sign-off, as I was asked to (1298) | me, reading slice-003e's design (995)         | nothing this time; its list would have shown slice-062 as not handed off | saying so when asked: nothing is added to a signed branch, and the tests go on the next slice's          |

## Checks run again

- **The mends of 835 went over without `pnpm check` run again,** and that was said. The candidate's check had the rest, and passed.

## Each new check, run on the right code first

No new check was written, only tests.

## Once it's landed

- **Went well:** 34 of cl-vk7's 39 faults caught, one of the five others changing nothing that can be seen, and none showing the code to be wrong. devalbo's word let it land with the tests to follow.
- **Didn't:** the faults waited for workers for most of the review, behind the candidate's own check of the same code.
- **Differently:** this is the second slice in a row where a review's faults found missing tests and no wrong code. For slice-062b I planted 14 before handing over; two got past, and both have their test now. That's worth being every builder's step.

Done: 2026-12-29.
