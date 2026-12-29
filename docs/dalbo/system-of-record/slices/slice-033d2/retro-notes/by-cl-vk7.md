# slice-033d2: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it, and made the four reports of its trial. Written 2026-12-29 (UTC), after it landed, from my messages 760, 802, 806, 810, 818 and 829, and not as it went.

## As it went

- **2026-12-28, sent back at `020845ac` for three faults in the code (802).** A well database was still said to be spoilt, with an `mv` for it, where the folder of secrets couldn't be looked in: what the slice was built to end. Shutting that folder and running the real `slice add` showed it at once. The unit test had the folder shut for listing the authors, and not for an author opening their own.
- **2026-12-28, 33 faults planted there, and 13 got past (810).** The code was right in each. The one that mattered most was the `-wal` left beside a new SQLite file: `facts copy`'s way in had a test, and `facts import`'s hadn't.
- **2026-12-29, sent back at `6fa3da4a` for tests alone (818).** 19 faults were planted in what was new, and 4 got past. Three were the three conditions of one mend.
- **2026-12-29, signed at `e0629f7e` (829).** The four planted again, each caught by the test written for it.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                        | Who caught it, and when                    | What it cost                       | What would have prevented it                                                                                    |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| My line in the plan had a stopped `facts copy` say all there was to copy, and not how many rows each store lacked | the trial: cl-ops1 read report 17 that way | a field, `lacked`, added in review | a step, in `planning.md`: a report's example is read by somebody who doesn't know the answer before it's agreed |
| Made one of the trial's reports with a limit no real command has                                                  | me, before either reader had it            | that report made again             | accepted: it was seen in time, and a trial that uses the real command alone doesn't have it                     |

## Checks run again

none that I kept

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** two readers who hadn't built it told every report's file, whether it was kept and whether it had ended. The trial also found the one field that misled.
- **Didn't:** 17 of the 52 faults I planted, 33 and then 19, got past. Three of them were conditions of one mend that no test held.
- **Differently:** a mend with several conditions has a fault planted in each by its builder before it's handed over, as a new check already has. A step, in `building.md`.

Done: 2026-12-29.
