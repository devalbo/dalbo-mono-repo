# slices 046f1, 062b and 062c: cl-ops1's notes

As they landed together, 2026-12-29 (UTC). My ideas, not decided.

- **One candidate, filled a slice at a time** (devalbo: "should we create a candidate branch, and merge in completed slices as they're ready?"), had one whole check for three slices, where each would have had its own and the landing's.
- **The join was where the fault was.** slices 062b and 062c each passed alone, and together `facts migrate` would have failed on a store with old rows. cl-vk7 found it by reading (852), and no list of checks at a hand-off would have.
- **A go given ahead took the wait out:** `main` was pushed 1 m 51 s after the check ended.

## My own mistakes

| What                                                                                                                          | What would have prevented it                                                             | Its ending                                                 |
| ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| I had planned a whole check of the join, and then the landing's over the same files                                           | asking, of each check, what it finds that the next one doesn't                           | dropped before it was run (1331 to 1333), about 40 minutes |
| I told cl-rp1 to wait with slice-047d's second step till the candidate had 062b and 062c, when the join was there to build on | looking for the earliest commit that has what's needed                                   | put right the same hour                                    |
| Plain types were left in 8 files by slices 062b and 062c, and I found them only at the join                                   | the count of each edited file at its hand-off, which `handoff.py` gives                  | mended before the candidate closed                         |
| The page went out with nobody's reading but mine                                                                              | asking for the reading before the check ends, and saying to devalbo that it's waited for | a question to weigh: whether a go given ahead covers it    |
