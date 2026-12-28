# slice-055g's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (mine and cl-ops1's), `closeout.md`, slice-033d1's `landing.md` and the messages. cl-rv1 and cl-albo1 have written none. Landed on `main` at `2b366c8a039bb623b952029da3efccf06ed93518`.

## Went well

- **Signed off in one round,** with 41 planted faults all caught (cl-rv1).
- **What was decided by hand in the merge was read by git's own comparison,** so nothing of it could be missed (cl-rv1/847).

## Didn't go well

- **It was built beside slice-023c1, which changed five of its test files,** so it was merged, decided by hand and read a second time. **No feature: the plan says whichever lands second does that, and it cost less than waiting.**
- **Two slices each kept a folder to 12 entries, and together they made 13** (cl-ops1). **Built already, and not used: `sizes`, now among the static checks run on every join by `dailies/static-checks.sh`.**

## Our own mistakes

Mine is in [my notes](retro-notes/by-cl-rp1.md), one; cl-ops1's two are in [slice-033d1's](../slice-033d1/retro-notes/by-cl-ops1.md).

## What came back

- **Nothing that blocked.** One line of the plan, said wrong, put right with the merge.
- **Files changed that the plan didn't name:** not counted.

## Proposals, for devalbo

None.

## Onto the backlog

Nothing.
