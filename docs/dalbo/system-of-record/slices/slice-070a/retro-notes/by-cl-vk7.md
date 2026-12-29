# slice-070a: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I did the spike, slice-070, and built this. Written 2026-12-29 (UTC), after it landed, from my messages 867 to 885 and the plan.

## As it went

- **The spike (867, 869):** each list read every log, 46 MB, so `dalbo slices` took about a second and grew by some 65 ms a day. `dalbo inbox` took 2.96 GB.
- **The plan sent back with five (870),** and right at its next version (871).
- **Built the same day (876):** 1,111 ms came down to 531 on a copy of the shared store, `main` and this turn about, the output the same each time.
- **Signed off by cl-rv1 with nothing found (1025),** 26 faults of theirs caught.
- **The relay's mend beside it,** in no slice of its own: a relay's value kept where it was typed after a colon or a long dash (872 to 879). It was handed off twice, since cl-rp1 found two more ways.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                            | Who caught it, and when                                | What it cost                                      | What would have prevented it                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------- |
| In the relay's mend, wrote a test of how a line is read that loaded no commands, so every line counted as unknown and nine of its rows proved nothing | me, before the hand-off, by running it on the old code | a few minutes                                     | What we do now: each new test is run on the old code, and has to fail there |
| Said two things of the relay's mend in 874 that weren't so                                                                                            | me and cl-rp1, the same afternoon                      | a line in 879 to put them right                   | Reading the result again before it's written in a message                   |
| Committed the mend before I'd read `--today`, so a file went over its lines                                                                           | me, at once                                            | one more commit                                   | The order: `--today`, read, then commit                                     |
| Didn't keep the output of a run of 20,000 seeds that failed once                                                                                      | me                                                     | cl-rp1 had to find out that it was the time limit | Every long run's output goes to a file                                      |

## Checks run again

- Every check the hand-off names ran at `5d669b1f`. With the relay's mend merged in, at `5350a643`, the static checks and `pnpm quick` alone, and the candidate's check ran the rest.

## Each new check, run on the right code first

- none

## Once it's landed

- **Went well:** the spike's trial had the measure and the comparison ready, so the build was told by the same script. Turn about on one copy is what made the figures hold, with other checks running.
- **Didn't:** half a second isn't met in every run, as the plan says. The rest waits for the slice after slice-049's.
- **Joining:** I merged the relay's mend in myself, with no conflict, since both were mine and near each other. That took one more run of the static checks and `quick`, and left cl-ops1 one head to join.

Done: 2026-12-29.
