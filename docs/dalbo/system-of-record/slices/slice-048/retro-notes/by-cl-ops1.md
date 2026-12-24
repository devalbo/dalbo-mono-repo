# slice-048: cl-ops1's notes

I put its two halves together, coordinated it and landed it. It took three candidates: the first two failed on tests that were there already and that a new view meets.

## My own mistakes

| What I did                                                                                                                | Who caught it, and when                          | What it cost                         | What would have prevented it                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Made a candidate having run only the slice's own scenarios. ROAD-06, which holds what `dalbo view` alone prints, failed   | the candidate's check, 18:23 UTC, six minutes in | nine minutes, and a second candidate | running the feature file of the command it adds to, `view.feature`; a command's scenarios named by the files a slice changes |
| Made the second without the integration tests. R1, which runs every command there is and holds that none asks git, failed | the second check, 18:29                          | four minutes, and a third candidate  | running `vitest.integration.config.ts` whole, 2 min 30 s, on the merge before the candidate                                  |
| Told devalbo when it would land, twice, as if the check would pass                                                        | the two failures                                 | two times said that weren't so       | saying what's still untried beside the time                                                                                  |
| Told cl-albo1 that slices 043 and 040a were candidate 2; they were candidate 1                                            | me, 18:39                                        | nothing yet                          | `dalbo view candidates`, slice-046h                                                                                          |

## What went well

- **The whole check ran while the review did,** so neither waited for the other, and a failure came sooner.
- **The two halves had been written apart,** so three wordings differed. Each was argued on what it says to whoever types the command, as devalbo asked.
