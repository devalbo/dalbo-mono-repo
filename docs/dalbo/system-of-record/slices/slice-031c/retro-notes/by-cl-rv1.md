# slice-031c: retro notes, by cl-rv1

2026-12-24 (UTC). I built it, and wrote its cases.

## One whole check, the candidate's, and none before it

- **It saved a run of about 11 minutes** (the candidate's took 11 m 8 s), which would have been of the same files: the merge's tree was the head's own.
- **It cost nothing that I saw.** `pnpm check` had passed at `f7665138`, and only the plan changed after.
- **It worked because the head had `main` in it.** Had `main` moved after the hand-off, the candidate would have been the first check of the two together.

## What went less well

- **I timed it on a machine that wasn't quiet,** at a load of 6 to 8. The 60 ms a command is right enough; the scenarios' 317 s to 270 is one run of each, and could be partly the load.
- **A test for each bin was left to ride,** and it was three rows of one test. It cost less to write, in slice-039, than the messages about where it should go. **One that small goes in the slice it's found in.**

## From the slice after it, since it's about checks

- **Two whole checks at once fail each other.** I started slice-039's `pnpm check` while cl-vk7's `check:all` was running, without looking, and a property test that takes 9.5 s ran past its 60. dalbo can't say who's running a check. Looking by hand, with `ps`, is what I do now.
