# slice-047d: cl-rv1's retro notes

Template: retro-note, version 5, 2026-12-29T14:20Z.

I reviewed its code. Written 2026-12-29 (UTC), at its sign-off and before its landing, from messages 1019 and 1020, the sign-off, and what the fault runs printed.

## As it went

- **78 faults planted at `32ca51229`, 70 caught.** What mattered most wasn't one of them: an old form's key beside a list's rows let a raised row by, found by editing a list by hand and running the real command.
- **Sent back once, with four finds.** All four were mended the same day, with one more like them that cl-rp1 found while mending.
- **The mends and the join were read as one,** at cl-ops1's asking: 26 faults more, all caught.

## Faults I found myself that no message has

none

## Joining the candidate

I read the join; cl-rp1 made it. Four files clashed with slice-023l, and I'd named them (1018) by trying the two branches against each other before either was joined. Both slices had written a reader of an old list, for different reasons, so there had to be one new schema: that isn't a tweak that would be right on `main` without the other slice. It went in as a merge of the candidate into slice-047d's branch, and was one commit to read.

## My own mistakes

| What I did                                                                        | Who caught it, and when   | What it cost             | What would have prevented it                                                    |
| --------------------------------------------------------------------------------- | ------------------------- | ------------------------ | ------------------------------------------------------------------------------- |
| Wrote 83 faults planted and 75 caught in 1019, where it was 78 and 70             | me, before sending        | a recount                | the fault script printing its own totals                                        |
| Planted one fault that changed nothing the code does, and nearly called it a find | me, on reading the code   | one look                 | accepted: a fault that gets past is read before it's reported                   |
| Mixed up two of my own fault scripts when making the third                        | me, as it failed to start | one run that did nothing | one script that takes its list of faults as a file, instead of a copy each time |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the clash with slice-023l was known before either was joined, so its mend was one commit, and the landing's check passed with it in.
- **Didn't:** the raised row that got by was in none of the plan's cases to try. I found it by editing a list by hand.
- **Differently:** for a check of a file that people write by hand, the plan lists what a hand could leave in it: an old key, a row twice, a word misspelt.

Done: 2026-12-29.
