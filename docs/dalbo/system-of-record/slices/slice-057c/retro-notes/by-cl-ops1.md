# slice-057c: cl-ops1's notes

As it landed, 2026-12-28 (UTC).

- **It took four candidates.** The first three were stopped, at 1, 5 and 19 minutes, each time for something its review had found. 18 of the 19 were a wait for workers.
- **All of that was worth it.** With the seeded generator never going on, every property check would have tried one case a seed for ever, and all 858 tests passed. It was found in the third round, and by the old rule the second round would have been a leftover.
- **What would have cost less:** the review's faults planted before the candidate was made. I made it at the first sign-off, while the reviewer had finds marked as riding.

## My own mistakes

| What                                                                      | What would have prevented it                                              | Its ending                                                 |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------- |
| I made a candidate with seven known gaps in its tests                     | a sign-off that has leftovers isn't one: no candidate till there are none | a step: on my board since, and in `merging.md` by cl-albo1 |
| I moved two finds to slice-057d, an hour after devalbo's first word on it | the same                                                                  | the same                                                   |
| I wrote "198 rows" where 78 rows went down by 198                         | `rows.py` saying which it counts                                          | a tool: its last line to say "finds"                       |
