# slice-055b: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

## As it went

- **2026-12-27, 18:47 to 18:54 UTC:** built, by the script slice-055a used.

## Faults I found myself that no message has

- slice-055b's plan, before it was handed over
  - docs, rides: it said 22 tests act more than once, and it's 20

## My own mistakes

| What I did                                                  | Who caught it, and when          | What it cost    | What would have prevented it                  |
| ----------------------------------------------------------- | -------------------------------- | --------------- | --------------------------------------------- |
| Committed step 1 before typechecking it; it didn't compile  | cl-rp1, right after              | a second commit | the types checked before every commit         |
| Wrote a count that was wrong, 22 where it's 20              | cl-rp1, before the hand-off      | a second look   | counted by a script, as slice-055a's said too |
| Lifted a hook out of its group, which `lint-counts` refuses | `lint-counts`, before the commit | it put back     | the constant alone moved, as it is now        |

## Checks run again

None.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** seven minutes for 37 files.
- **Didn't:** nothing more than the three above.
- **Differently:** nothing.

Done: 2026-12-27.
