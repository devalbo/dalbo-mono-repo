# slices 046b and 046c: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built both. Written on 2026-12-25 UTC, after they landed, from the branch and my messages; I kept no notes as it went.

## As it went

- **2026-12-24, an ask answered in part was shown as closed, twice.** Mended at `7b23d2d4`, then again at `61960db2` after cl-rp1/611, with a candidate begun. The second time I tried ten ways of writing it, in `stands.test.ts`, and not only the ones I'd been told of.
- **2026-12-24, both were built on slice-048 before it had landed,** so every view's list was merged by hand three times (`cc5d45e9`, `b441ce9e`, `bd59c6a3`). "Every view kept" was checked by reading.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                 | Who caught it, and when                                    | What it cost                                   | What would have prevented it                                                   |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Mended "answered in part" for the forms I was shown, and not for the others there could be | cl-rp1, reading the build again, after the candidate began | a second mend, and four minutes of a candidate | running the rule over every answer line in the files before the first hand-off |
| Handed off `view clankers` without saying how long it takes on the real store              | cl-rp1, writing the closeout, after the land: 4 to 8 s     | a slow command on `main`                       | the plan's Timings line as a box to tick, with a number that's too slow        |
| Made a table of my own for `view questions` where `usage` had one                          | cl-rp1, in the same reading                                | part of the same mend                          | looking for a table in `src/` before writing one                               |

## Checks run again

Not kept as a list. The whole check was run once by me, at `4bf7aa74`: 9 m 21 s, 35 of its 56 tasks from the cache, load 46. After the last mend I ran the unit tests, the scenarios and the static checks, not the whole.

## Each new check, run on the right code first

none written.

## Once it's landed

- **Went well:** one candidate took both, and it passed at its first whole check.
- **Didn't:** the rule for what closes an ask was found wrong in design, in build and at the candidate.
- **Differently:** a rule that reads what people write is tried on all they've written, before anybody reviews it.

Done: 2026-12-25.
