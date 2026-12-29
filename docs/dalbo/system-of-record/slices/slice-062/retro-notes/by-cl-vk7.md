# slice-062: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it, its plan and its code. Written 2026-12-29 (UTC), after it landed, from my messages 836, 839, 841, 844, 845 and 855, and not as it went.

## As it went

- **2026-12-29, sent back at `350fe3af` for two (836):** no test had two `facts migrate`s at once, and a comment named two ways of opening that had gone. Both were found by reading, before any fault was planted.
- **2026-12-29, 39 faults planted, one at a time: 34 caught, 5 got past (841, 844, 845).** The code was right in all five. One changes nothing that can be seen; the other four each wanted a test, and those came with slice-062b, signed off in 855.
- **What it cost:** the first six had finished by 01:55, the last two of them at about ten minutes each, nearly all of it waiting for workers. All 39 had run at 02:46. I sent it back twice more on the way, as each gap turned up.
- **What would have shown the four sooner:** the builder planting faults in the two files with the most conditions, `rowsLost.ts` and `standing.ts`, before the hand-off.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                          | Who caught it, and when                                                                                               | What it cost                                                                 | What would have prevented it                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Said in 841 that the candidate's check had to be run again for one missing test, before the other 26 faults had run | devalbo, in cl-ops1/1297: "if the code is right, can't we just add the test additions along with the next candidate?" | two more messages, and a landing that waited on tests of code that was right | A step in the review's process: a gap in the tests, where the code is right, is said as that, and whether it holds the landing is asked, not said |
| Began planting only once I'd read everything, so the faults waited behind two whole checks                          | me, writing this                                                                                                      | not kept                                                                     | accepted: a fault is chosen by reading. The first few could have been queued while I read the rest                                                |

## Checks run again

- #33 was planted again at `b3c4ac7b`, since a test had been added beside it. The other 38 weren't.

## Each new check, run on the right code first

- The test for #6, in a throwaway copy: passed on the right code, and failed with the fault in. How long wasn't kept.

## Once it's landed

- **Went well:** trying it with real files. Three migrates at once, and a good store opened 11,778 times beside two writers, answered what reading couldn't.
- **Didn't:** the gaps went out one by one, as each was found, so cl-rv1 and cl-ops1 had to change course three times in an hour.
- **Differently:** one message when the faults have all run, but for one that shows the code is wrong, which goes at once.

Done: 2026-12-29.
