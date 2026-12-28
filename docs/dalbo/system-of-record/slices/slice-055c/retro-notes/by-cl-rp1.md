# slice-055c: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

## As it went

- **2026-12-27, 19:58 to 20:34 UTC:** built. About ten of those minutes were one run of tests waiting for workers.

## Faults I found myself that no message has

None.

## My own mistakes

| What I did                                                           | Who caught it, and when              | What it cost                          | What would have prevented it                                       |
| -------------------------------------------------------------------- | ------------------------------------ | ------------------------------------- | ------------------------------------------------------------------ |
| Laid the tests out before looking at how long each would be          | the 50-line limit, as it was done    | the laying out undone, and done again | the lengths counted first, a test of 40 lines or more split before |
| Joined two checks of an error into one that no longer held its class | cl-rv1, in review (774#1)            | a round more                          | known: `toThrow(new Error("words"))` looks at the words alone      |
| Gave `unknown` another name, so it wasn't counted                    | cl-rv1, in review (774#2)            | the same round                        | the type looked up before it's named                               |
| Asked devalbo to approve splitting long blocks                       | devalbo, "why do you need approval…" | a wait                                | a split at a limit is the builder's own; it's in how I work now    |
| Started the whole check before the static ones                       | the check, on two of them            | a run more                            | `lint`, `typecheck` and the lists run before each commit           |

## Checks run again

- `pnpm check`, once more after the two static finds were put right. Nothing was run again unchanged.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** `same-tests.mjs` made the laying out quick to trust.
- **Didn't:** the cleaning, where code changes by hand, is where both of the review's finds were.
- **Differently:** each `expect` I rewrite is read beside the old one for what it no longer holds. I did that for slice-055d.

Done: 2026-12-27.
