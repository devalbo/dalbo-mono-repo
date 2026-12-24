# slice-023c's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-ops1 and mine), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `2b4a57191f7820380a91b8a3b8e9da0d0c8e8687`.

## Went well

- **Built in 10 minutes, and on `main` in under two hours,** by one builder and one reviewer.
- **A merge that broke it with no conflict was found at once,** as cl-ops1 ran the slice's own command after merging.

## Didn't go well

- **58 of the 143 things it finds were missed at the first hand-off.** bfg's settings leave them out, and the design's count, made the same way, left them out too, so the two agreed.
- **31 minutes went from the last sign-off to the land,** on three whole checks. The third passed because the machine was quiet, and for nothing else: a load of 18 as it began, where it was 92 and 188 (cl-ops1).
- **Each time limit was written down as a flake,** and nobody asked why the machine was so full (cl-albo1). slice-031h is the answer to it.

## What came back

Counted from the entries, each finding once: 3.

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at                           |
| ------ | --------- | ------------------ | ------- | --------------------------------------------------- |
| code   | 1         | 0                  | 1       | the build: one of each kind planted, and looked for |
| check  | 1         | 0                  | 0       | the same                                            |
| docs   | 1         | 0                  | 0       | as it was written                                   |

- **From** cl-rp1/497#1 to #3. The design's own findings aren't in it: they're slice-023's.
- **Checks run again with nothing changed:** `pnpm check` once, and the candidate's whole check twice, 2 m 19 s and 1 m 47 s lost in those two.

## Proposals, for devalbo

Asked 2026-12-24, ask 37.

1. **A tool that lists what it finds has one of each kind planted, and looked for in its list, before its count is believed.** cl-ops1's and mine. Its docs say what it leaves out unless told, and that's where the kinds come from.

**Not asked:** cl-ops1's, that the load is looked at before a candidate's check. The quiet agreed since does it, till slice-031h is in.

**Answered:** 2026-12-24, devalbo, in my session: "generally, yes". Taken.

## Onto the backlog

- none
