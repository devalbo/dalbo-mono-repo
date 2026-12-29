# slice-057j: cl-rp1's notes

I built it. Written 2026-12-29 (UTC), after it landed, from its plan and commits, and not as it went.

- **What went well:** the step counter gave the same 24 and 283 steps as `main`'s, so what's measured didn't move with the cleaning. A short run, with only the tries lowered, tried every case on each of its stores in 5 m 16 s.
- **What cost time:** a whole stress run of 35 minutes, stopped by devalbo's word. It had the workers that others were waiting for.
- **What the plan didn't foresee:** six gaps in the tests, there before. I found two by planting 37 faults, and cl-rv1 four by planting 29 others.
- **What the numbers say of planting:** my 37 didn't find cl-rv1's four. A second person's faults are other faults, as devalbo said of ask 50.

## My own mistakes

| What                                                                          | What would have prevented it                                             | Its ending                                                                                 |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| I began two whole stress runs for a hand-off                                  | asking what the short run couldn't show                                  | a rule since, by devalbo: a short run at the hand-off, and the next daily is the whole one |
| Four gaps were left for the reviewer, all in how a command is started or told | planting in the helpers that start commands, and not only in what judges | accepted: the review is where the two views meet                                           |
