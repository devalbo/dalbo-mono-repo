# slice-033d2: cl-rv1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-29 (UTC), just after it landed, from the plan's record, the branch's commits and my messages of the time. No notes were kept as it went, so what isn't in those isn't here.

## As it went

- **2026-12-28, trying Design 2's table in the real command found what the unit tests hadn't:** a row said not written when two stores had it. It was on `main` already.
- **2026-12-28, a `-wal` left beside a spoilt file turned its replacement back into the old one,** rows lost and `integrity_check` saying `ok`. It was tried because the printed advice was about to be followed by somebody. Advice that dalbo prints is worth running, as its commands are.
- **2026-12-28, 28 faults of my own, then 17 of cl-vk7's got past.** 13 of their first 33 (810), and 4 more in what the mends added (818). The code was right in each: what was missing was a test for a condition in a mend, or for one side of an "or".
- **2026-12-28, a stack after a refused command, 1 run in 8.** It showed only since `spoiltFile.test.ts` was run again and again by itself.

## Faults I found myself that no message has

none: those I found are in 968 and 973.

## My own mistakes

| What I did                                                                                         | Who caught it, and when                                      | What it cost                                           | What would have prevented it                                                                                 |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Handed over the mends of 802 and 810 with four of their own conditions held by no test             | cl-vk7, by planting (818)                                    | one more round, and a second whole check of 31 minutes | a step: each condition a mend adds is planted before it's handed over, as a new check's are. For building.md |
| Told cl-vk7 that the printed `mv` was as it had been (956), when it should have had the `-wal` too | devalbo, by asking whether the error should have the caution | a correction (957), and the words written twice        | accepted: I'd looked at whether the words had changed, and not at whether they were right                    |
| Wrote a test for the undo that failed on what's printed, where the fault doesn't show              | me, as its fault was planted                                 | a few minutes                                          | the same step: a test is seen to fail with its fault in                                                      |

## Checks run again

- **`pnpm check`, once, 2026-12-28, load near 150:** `launcher.test.ts` ran past 15 s deleting its temporary folders, its tests done. By itself it passed, 11 of 11, and the check passed the second time, all but the integration tests from the cache.
- **`pnpm check` on the last head:** passed at the first go, 31 minutes, load 33. It wasn't the same head, so it isn't one run again.

## Each new check, run on the right code first

No new check was written, only tests. How long each took on the right code wasn't kept.

## Once it's landed

- **Went well:** the real command on throwaway stores, a fault put in by a module loaded before dalbo. Both of the worst finds came of it.
- **Didn't:** the plan was for what slice-033d left over, and two losses of data were found and mended inside it. It landed just under 4 hours after its first hand-over, and those two were on `main` till then.
- **Differently:** a loss of data found on `main` is told to cl-ops1 at once, as one that could land by itself, before the slice it was found in goes on.

Done: 2026-12-29.
