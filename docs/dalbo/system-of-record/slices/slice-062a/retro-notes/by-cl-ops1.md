# slices 062a and 057e: cl-ops1's notes

As they landed together, 2026-12-28 (UTC). My ideas, not decided.

- **A test on a busy computer cost the landing 57 minutes.** TROUBLE-04 timed another dalbo's wait from the command's start, and a slow start used it up. A step that waits for something should begin its count at a thing that was seen to happen.
- **The mend found that three more tests would pass with no wait at all:** HELD-07b, mended here, and HELD-01 and HELD-02, by cl-rv1's reading.
- **The second check waited 18 minutes for workers and was then given 4,** and its scenarios took 38 minutes by them, where 13 take 17 and a half. slice-031h4 is for that, and was moved up because of it.
- **devalbo's "wait for 57e and land them together" saved a landing's check.**

## My own mistakes

| What                                                                                                                                      | What would have prevented it                    | Its ending                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------- |
| The mend's first try added two files and raised three lint counts                                                                         | the counts looked at before the files were made | a step: `--today` run on the first draft of a mend                |
| The second candidate's check was begun before anybody had read the mend                                                                   | the read asked for first                        | accepted: devalbo was told, and nothing landed before the yes     |
| I said it would end about 20:20, and later 20:50, counting 2,300 scenarios where the count goes to 3,284 with those skipped               | the number read in the last run's own words     | a tool: slice-031i's times                                        |
| I told devalbo a suite passed over by later ones was the fault, before I'd read slice-031h4's idea, which had tried it and found it small | the design read before a mend is proposed       | a step: I read what's written on a thing before proposing another |
