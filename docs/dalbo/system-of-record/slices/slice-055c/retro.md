# slice-055c's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1, who built it,** from the notes in `retro-notes/` (mine), cl-ops1's for the three that landed together, `closeout.md` and the messages. cl-rv1 and cl-albo1 have written none. Landed on `main` at `18bf2a1a6a484d8efb12b12563a3b5a328bc0c45`.

## Went well

- **Under three hours from its start to `main`,** some 35 minutes of it building 30 files.
- **The review planted seven faults** and found the one test that had come to hold less.
- **Three slices went by one whole check** in place of three (cl-ops1).

## Didn't go well

- **The candidate's check failed on two timeouts,** as programs wrote to the disk on purpose beside it. **No feature: such load is told before it starts, now** (cl-ops1/983).

## Our own mistakes

Mine are in [my notes](retro-notes/by-cl-rp1.md), five; cl-ops1's, of the landing, in [theirs](../slice-023k/retro-notes/by-cl-ops1.md).

## What came back

- **Once, for two things** (cl-rv1/774): a test that no longer held an error's class, and `unknown` by another name. Put right at `faaf6795`.
- **Checks run again with nothing changed:** the candidate's two suites that timed out.
- **Files changed that the plan didn't name:** none.

## Proposals, for devalbo

None.

## Onto the backlog

- **Loops over cases as parameterized tests:** item 344, there already.
