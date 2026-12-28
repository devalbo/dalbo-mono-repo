# slice-033d: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I wrote its checks, joined the halves, and ran the trial of its reports, twice. Written 2026-12-28 (UTC), after it landed, from my messages, and not as it went.

## As it went

- **2026-12-28, the trial by hand found what every check had passed.** Real reports, read by someone who wasn't told the cause, sent the slice back once and gave three finds more. Reading a report is what it's for, and no test does that.
- **2026-12-28, TROUBLE-17:** I said a dalbo on a spoilt Evolu file didn't hang, having seen the command end. It had printed Evolu's own object and not `STORE_UNREADABLE`. cl-rv1 found it.
- **2026-12-28, seven planted faults got by at the last head.** I wrote eight cases for them, and let them ride to slice-062. By devalbo's rule of the same day they belonged in this slice.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                          | Who caught it, and when                   | What it cost                                   | What would have prevented it                                                                     |
| ----------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Took a command's ending for its being right, and didn't read what it printed        | cl-rv1, by a scenario                     | a wrong word to two others, for some hours     | no feature: a try by hand is written down with what was printed, beside what should have been    |
| Two lines of the trial's own key were wrong: whose row it was, in reports 05 and 08 | me, as I counted the trial                | the count done again                           | the key made by the program that makes the fault, and not by hand. A small one, for a next trial |
| Let tests I'd already written ride, in 747                                          | devalbo's rule, after slice-057c's review | the gaps are on `main`; another slice to do it | the rule, now said: nothing rides by default                                                     |

## Checks run again

Not kept.

## Each new check, run on the right code first

Each passed on the right code before its fault was planted. How long wasn't kept.

## Once it's landed

- **Went well:** the trial, and running it a second time after the mending.
- **Didn't:** it went between two of us many times: some fifty of my messages name it.
- **Differently:** the trial comes before the hand-off, not after it, where what's built is something a person reads.

Done: 2026-12-28.
