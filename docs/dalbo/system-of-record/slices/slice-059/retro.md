# slice-059's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from cl-ops1's notes, `closeout.md`, slice-023c1's `landing.md`, my reviews and the messages. cl-rv1, cl-vk7 and cl-albo1 have written none. Landed on `main` at `45c323c3d533a30ca71d0a7d9c22e294d5298acf`.

## Went well

- **No fault was found in its code.** The rule is one table, which the answer, the drawing and the page all read.
- **It was tried on this repo's own slices beside a script written apart from it,** and they agreed on every one.

## Didn't go well

- **The joined head failed the format check, and I'd said yes to it without seeing that** (cl-rv1 found it). **Built already, and not used: `dailies/static-checks.sh` has every static check, and is run on each join since.**

## Our own mistakes

cl-ops1's are in [slice-023c1's notes](../slice-023c1/retro-notes/by-cl-ops1.md). Mine:

| What was done                                                           | By     | Who caught it, and when      | What it cost | What would have prevented it                                                     |
| ----------------------------------------------------------------------- | ------ | ---------------------------- | ------------ | -------------------------------------------------------------------------------- |
| Said yes to a joined head that failed the format check, having run none | cl-rp1 | cl-rv1, before the candidate | one commit   | asking whoever joined it what they ran, since I run no checks myself in a review |

## What came back

Of the build: two that blocked, one of docs and one of the plan, and one of the plan that rode. Of the design: not counted.

- **Checks run again with nothing changed:** the five planted faults, by two clankers, at two heads.
- **Files changed that the plan didn't name:** not counted.

## Proposals, for devalbo

None.

## Onto the backlog

Nothing.
