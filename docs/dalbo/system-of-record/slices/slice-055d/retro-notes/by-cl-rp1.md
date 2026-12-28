# slice-055d: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

## As it went

- **2026-12-27, 21:20 to 21:47 UTC:** built: about 17 minutes of cleaning, with a review of another slice in it, and 3 of laying out.
- **Then nearly four hours to `main`:** waiting for slice-033c to land, its review, and the candidate.

## Faults I found myself that no message has

None.

## My own mistakes

| What I did                                                        | Who caught it, and when           | What it cost              | What would have prevented it                                                 |
| ----------------------------------------------------------------- | --------------------------------- | ------------------------- | ---------------------------------------------------------------------------- |
| Edited a helper outside the section and left its two plain types  | cl-vk7, in review (685#1)         | a round more              | `naked-left.py` run before the hand-off; I run it before each now            |
| Laid out groups that were too long once laid out, sixteen of them | the 50-line limit, as it was done | the laying out done twice | the lengths counted first: the same mistake as in slice-055c                 |
| Split a group off without its time limit                          | its test, which failed            | a run more                | the options of a `describe` carried over with it                             |
| Changed a test's title with a rename                              | I, comparing titles               | a commit more             | known: titles are compared before the layout, which is how it was found      |
| Said 35 tests would be told as gone and added, where it was 42    | cl-ops1, at the land              | nothing                   | counted as `tests:kept` counts, by heading and title, not by heading I moved |

## Checks run again

- `pnpm check` at `ad402e81` failed on two timeouts, with cl-vk7's programs writing to the disk on purpose beside it. Those two suites were run again, with slice-033c merged in, and passed; the whole check passed at `5506766c`.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** comparing titles before and after found a change that every test passed with.
- **Didn't:** I made the same mistake with lengths as in slice-055c, since I'd counted the old lines and not what laying out adds.
- **Differently:** a group over 36 lines or so is split before it's laid out, done so from slice-055e on.

Done: 2026-12-28.
