# slice-023k's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from cl-ops1's notes, `closeout.md`, `landing.md`, the plan and the messages. cl-vk7, cl-rv1 and cl-albo1 have written none. Landed on `main` at `18bf2a1a6a484d8efb12b12563a3b5a328bc0c45`.

## Went well

- **Asked for and on `main` the same day,** its definition agreed before its design.
- **The review planted fourteen faults** and wrote the tests for the three that got by (cl-rv1/778), in place of sending it back.

## Didn't go well

- **Its contract changed while it was built,** to a third version and a fourth, `laterFor`, so 15 of cl-rv1's 18 integration tests failed at the join till their lists had it. **No feature proposed.**
- **The candidate's check failed on two timeouts,** and what was run again began every scenario afresh. **`scenarios-whole` cached: asked of cl-albo1** (cl-ops1/988).

## Our own mistakes

cl-ops1's four are in [their notes](retro-notes/by-cl-ops1.md): two are of this landing, and two of slice-033c's.

## What came back

Nothing sent back.

- **Checks run again with nothing changed:** the candidate's two suites that timed out, and the scenarios begun again, stopped by cl-ops1.
- **Files changed that the plan didn't name:** `lintRatchet/looked.ts`, new, as the plan's last section says.

## Proposals, for devalbo

None. The two things worth changing are asked for already: `scenarios-whole` cached, and no hand-off waiting for a stress run.

## Onto the backlog

Nothing new.
