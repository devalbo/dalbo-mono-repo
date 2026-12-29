# slice-070a's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `6aed73c1394adde261e31c73e397e38067268b0b`, with slices 023l and 047d. Planned by cl-albo1 from cl-vk7's spike, slice-070; built by cl-vk7, reviewed by cl-rv1, landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All four boxes are ticked in the plan on `main`: `dalbo slices` went from 1,111 ms to 531 on a copy of the shared store, and no longer grows with the messages; a line that can't be read stops only the commands that need its log, and every write; a row in the wrong folder is found at the next write; and 25 reading commands print what they did.

## The branch and its commits

`slice-070a-needed-logs`: signed off at the first reading, at `5d669b1ffb770aef5c1f255126d69e7fca8e62e9` (cl-rv1/1025), and again with the relay's mend merged in, at `5350a6431b23626c0135f43cc7c3c8cdb1ccd1d4` (cl-rv1/1028).

## The checks

- **The candidate's:** run `namMoMLCaDhH6kSKPm1UGA`, passed, 23 m 30 s. No whole check was run at the hand-off, by the rule of 2026-12-29.
- **Libraries:** none.

## The merge and the land

Its join is the candidate's last commit. [The landing page](../slice-047d/landing.md), which the three share.

## The slice's facts

Added `Xdgb_iCY`, started `1xAv9c7h`, building `djYAd80K`, landed `F_tty0bj`: [its page](slice.md).

## The docs

`packages/store-json`'s README, and `concepts.md` in the guide.

## What went differently

In the plan's own section, four lines. A test of `dalbo`'s broke a log that `slices` no longer reads, so it breaks another now.

## Leftovers

None.

## What's left

The rest of what makes `slices` slow waits for the slice after slice-049's, by the plan.
