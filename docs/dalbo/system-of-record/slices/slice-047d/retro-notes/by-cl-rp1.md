# slice-047d: cl-rp1's retro notes

Template: retro-note, version 5, 2026-12-29T14:20Z.

I built it, and joined it with slice-023l. Written 2026-12-29 (UTC), after its sign-off and before its landing, from its commits, its plan and messages 929 to 939, and not as it went.

## As it went

- **2026-12-29, 03:33 to 05:14 UTC:** built, from the plan's approval to the head handed off, `32ca51229`. The plan changed three times meanwhile, versions five to seven, each from something found while it was built.
- **2026-12-29, sent back for four (cl-rv1/1019), and mended by 14:03.** Two were wrong code, one was five missing tests, and one was a condition that did nothing.
- **2026-12-29, 14:09:** joined with slice-023l. Signed off at `93f1256b9` with nothing more (cl-rv1/1024).
- **Faults planted by me: 75.** 49 before the first hand-off, 4 of which got past; 19 on the mends, 1 of which did; 7 on the join, none.
- **Three git cases weren't tried before the hand-off, and all have been since, by real git in scratch or in the merge itself.** Each does what the plan says: a merge that isn't committed is held to `main`; an approval that came and went on a side branch is refused; and so is a clone with part of its history.

## Faults I found myself that no message has

none: `--raise` of a list whose check isn't there is in 934.

## Joining the candidate

- **Asked for:** that the candidate, `main` with slice-023l, be merged in after the mends (cl-ops1/1350). Four files clashed. It took under ten minutes, from the four mends' last commit to the join's.
- **It was worth doing early:** each slice had written its own reader for a list as an old commit has it, and git's merge could only offer one or the other. Either would have made some of `main`'s landings unreadable in the dailies. Both slices' tests in one tree showed what the one reader had to do.
- **What would have shown it sooner:** both plans changed how an old list is read, in the same file, and neither named the other.

## My own mistakes

| What I did                                                                                                                      | Who caught it, and when       | What it cost               | What would have prevented it                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read every text in the old forms, where the plan says `main`'s side alone                                                       | cl-rv1 (1019#1), by trying it | part of one more round     | A step: for each "only" in a plan, a test of the other case                                                                                       |
| Left the secrets list out of what's brought down, and never asked what `--raise` says of it, though a refusal sent people there | cl-rv1 (1019#2)               | the same                   | Following each thing dalbo tells people to do, as the guide asks of advice since ask 57. I had tested the words, and not run what they say to run |
| Left five conditions held by no test, after 49 faults of my own                                                                 | cl-rv1 (1019#3), by planting  | five tests, the same round | Planting for each part of each condition, from the diff: "2 where any is 2" needs one that's 2 beside one that isn't                              |
| A test that asked only for an exit over 0, so it couldn't tell a refusal from a list that can't be read                         | cl-rv1 (1019#3)               | the same                   | A new one: the lint could refuse `toBeGreaterThan(0)` on an exit. Or accepted, if that's too rare                                                 |
| Handed off with three git cases said to be untried, when a scratch repo tries two of them in a minute                           | me, once it was signed off    | nothing this time          | A step: "not tried" at a hand-off says why it can't be                                                                                            |
| Committed once before the static checks had passed                                                                              | me, by running them after     | one more commit            | accepted: a commit in progress may fail                                                                                                           |

## Checks run again

none with nothing changed.

## Each new check, run on the right code first

- **`lists-held`:** passed on the right code, in about 0.3 s by cl-rv1's timing.

## Once it's landed

- **Went well:** its first use was on its own landing, and it held. `pnpm lists:today` has done each of my merges since.
- **Didn't:** three of the plan's seven versions came of what building it, or writing its tests, found wrong, and I'd read the plan twice before that.
- **Differently:** as a plan's reader, open every file it says it will rewrite, and not a few.

Done: 2026-12-29, written after it landed.
