# slice-055a: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

## As it went

- **2026-12-27, 18:17 to 18:23 UTC:** built. A script placed the comments from the calls I named in each file, and I read each placing.

## Faults I found myself that no message has

- slice-055a's plan, before it was committed
  - docs, rides: it said 9 tests act more than once, and it's 7

## My own mistakes

| What I did                                                                   | Who caught it, and when   | What it cost                                | What would have prevented it                                    |
| ---------------------------------------------------------------------------- | ------------------------- | ------------------------------------------- | --------------------------------------------------------------- |
| Asked devalbo to approve splitting three test blocks, and held the build up  | devalbo, in my session    | their question, and a message to put it off | the line that's in `building.md` now: a split needs no approval |
| Wrote a count from memory, 9 tests that act more than once where there are 7 | cl-rp1, before the commit | a second look                               | counted by a script before it's written                         |

## Checks run again

None.

## Each new check, run on the right code first

None written. `same-tests.mjs`, a script and not a check, was run on the right code and on three faults.

## Once it's landed

- **Went well:** the script that shows no test changed was tried on faults before it was relied on.
- **Didn't:** nothing more than the two above.
- **Differently:** nothing.

Done: 2026-12-27.
