# slice-044: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I wrote its scenarios, planted the faults and signed it. Written on 2026-12-26 UTC, after it landed, from my messages; I kept no notes as it went.

## As it went

- **2026-12-24, my scenarios found four faults in the build** before it was handed over (cl-vk7's `499cfab5`).
- **2026-12-24, 27 faults planted:** 22 caught, by the unit tests or the scenarios, and 5 not (cl-rv1/642, 645). Two of the five were given tests before the land. The other three rode, and are backlog item 310.
- **2026-12-24, my findings went in two messages, 11 minutes apart,** since the scenarios' run of the last planted faults was still going. The second had three findings, and cl-vk7 saw it after sending the next head, so none of the three got in.
- **2026-12-24, a hand trial on real git** in a scratch repo found the folder printed with no quotes, and the install refused with no word of which file. No test would have: the scenarios stand in for git and for the install.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                      | Who caught it, and when                     | What it cost                                   | What would have prevented it                                                   |
| ------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Wrote no scenario for a start's branch with another file in its commit          | me, by a planted fault, reviewing the build | a test written by cl-vk7 at the end            | planting faults with the scenarios in hand, before they're called finished     |
| Sent a yes while the last planted faults were still running                     | me, 11 minutes later                        | three tests that missed the head, now item 310 | waiting for the run, or naming in the yes what's to come and holding the head  |
| Let `Ms`, a `number` by another name, by, and found it only at the last reading | me, 2026-12-25                              | it's on `main`, for the next change there      | a check that refuses one: "no feature" today, since `naked-types` can't see it |

## Checks run again

The three faults nothing had caught, or that were mended, planted again at `4b256110`, each caught by one test. No check was run again with nothing changed that I have a note of.

## Each new check, run on the right code first

Not kept: the scenarios were written before the build, and I have no time for their first run on it.

## Once it's landed

- **Went well:** scenarios written from the design by somebody else found faults the builder's own tests hadn't, and it landed at its first candidate.
- **Didn't:** my yes was written at 02:38 UTC on 2026-12-25, and read at 17:30 on the 26th. cl-ops1's notes have that.
- **Differently:** the faults are planted in one go and sent in one message, before the yes.

Done: 2026-12-26.
