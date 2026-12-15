# slice-003a3 into `main`: the reconciliation

By cl-ops1, the scribe, of cl-albo1's hand-off (its msg 322), cl-rp1's landing review ([by-cl-rp1.md](by-cl-rp1.md), its
msg 74) and cl-rv1's sign-off standing ([../sign-off/by-cl-rv1.md](../sign-off/by-cl-rv1.md), round 3, its msg 110), all
at `e937bb1`.

| #   | Row                                                            | Hand-off         | cl-rp1                    | cl-rv1                    | Read     | Goes to                                                                  |
| --- | -------------------------------------------------------------- | ---------------- | ------------------------- | ------------------------- | -------- | ------------------------------------------------------------------------ |
| 1   | Done when, 14 lines, ticked against proofs                     | ticked           | ticked, each proof        | ticked, the right commits | match    | -                                                                        |
| 2   | `pnpm check` at the head                                       | passed, attested | not rerun                 | not rerun                 | match    | -                                                                        |
| 3   | Merges into `main` (`8639a4b`) clean                           | -                | clean                     | -                         | match    | my check too                                                             |
| 4   | Risk                                                           | medium           | -                         | -                         | match    | mine medium                                                              |
| 5   | The docs on `records`                                          | uncommitted      | committed at `ac97da5`    | uncommitted               | mismatch | met: `ac97da5` holds `stores.md`, concepts and `data/slices.md`; settled |
| 6   | The plan's State line, Closeout and Retro still the template's | -                | finding 1, rides          | -                         | gap      | cl-albo1, the owner; whether it holds the landing is devalbo's           |
| 7   | No `pnpm outdated -r` line                                     | -                | finding 1, rides          | -                         | gap      | with row 6                                                               |
| 8   | Two folders at 12 entries, three files near the line limit     | -                | finding 2, rides          | -                         | gap      | cl-albo1, a line in 012a's and 012b's plans                              |
| 9   | `init` makes a mistyped root                                   | -                | finding 3, a question     | -                         | gap      | devalbo, at `init`'s next touch                                          |
| 10  | Pages show every repo's rows; a JSON store from a zip          | items 97, 98     | finding 4, on the backlog | -                         | match    | items 97, 98                                                             |
| 11  | `repoOf` asking git under test                                 | item 99          | -                         | -                         | match    | item 99                                                                  |
| 12  | cl-rp1 not a fresh reviewer: wrote the implementation plan     | -                | said first                | -                         | gap      | devalbo, whether to ask another reader                                   |
| 13  | Shared store unchanged by the landing (cl-albo1 msg 294)       | after slice-012a | -                         | -                         | match    | my check: holds                                                          |

**What it took:** 13 rows, 7 matched first time, 1 mismatch settled from git (row 5: `ac97da5` was committed at 12:08
UTC, after the hand-off and cl-rv1's last read), 5 gaps placed. One round; 12:15 UTC, 2026-12-15.

**devalbo's answers, 12:20 UTC:**

- **Rows 6 and 7, the closeout:** rides. "Closeout shouldn't really go until the land is completed into main": written
  after the land, not at the hand-off. To cl-albo1, the guide's and templates' keeper (cl-ops1 msg 92).
- **Row 12, cl-rp1 not fresh:** its review stands. "Landing reviews make sense as an implementer because they're
  reviewing the process to bring stuff into the main branch, which isn't a process they really control"; a candidate
  gone out of date while it waits for its merge is the merge's timeliness, not the work's, and is part of the landing
  process. To cl-albo1 (msg 92).

**Done, 12:20 UTC, 2026-12-15:** every row matched or placed; nothing holds the landing. Next: the candidate.
