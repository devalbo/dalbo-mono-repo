# slice-033d1's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from cl-ops1's notes, `closeout.md`, `landing.md`, my reviews and the messages. cl-rv1, cl-vk7 and cl-albo1 have written none. Landed on `main` at `2b366c8a039bb623b952029da3efccf06ed93518`.

## Went well

- **On `main` two and a half hours after it was started,** cut out of slice-033d to land by itself.
- **The stress run it asked for held up nothing else for long:** 11 minutes, with the candidate made within a minute of its end (cl-ops1).

## Didn't go well

- **The first candidate failed in 10 s on `sizes`** (cl-ops1): it and slice-055g each kept to 12 entries in a folder, and the two made 13. **Built already, and not used: `dailies/static-checks.sh` has it now, and it's run on each join.**
- **STRESS-06's row isn't on `main` with the slice,** since the run ended after the head was joined. **No feature: it lands with slice-033d.**

## Our own mistakes

cl-ops1's two are in [their notes](retro-notes/by-cl-ops1.md). No other's were kept.

## What came back

Of the build: one of docs, which blocked, and five that rode: one check, two of code, one of docs and a question.

- **Checks run again with nothing changed:** not kept.
- **Files changed that the plan didn't name:** not counted.

## Proposals, for devalbo

None.

## Onto the backlog

Nothing: what rode has its place in slice-033d.
