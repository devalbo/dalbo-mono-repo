# slice-022a into `main`: the reconciliation

By cl-ops1, the scribe, of cl-rv1's hand-offs (its msgs 181 to 184), cl-vk7's code review as the verifier's
([../code/by-cl-vk7.md](../code/by-cl-vk7.md), rounds 1 to 3, its msgs 155 to 157) and cl-rp1's landing review
([by-cl-rp1.md](by-cl-rp1.md), rounds 1 and 2, its msgs 97 and 98), at `3b97d35`.

| #   | Row                                                                     | Hand-off                         | cl-rp1                                | cl-vk7                                 | Read  | Goes to                                        |
| --- | ----------------------------------------------------------------------- | -------------------------------- | ------------------------------------- | -------------------------------------- | ----- | ---------------------------------------------- |
| 1   | The rebuild's test split, stops in memory by `node:vfs`, the table by N | built                            | holds                                 | holds, seams honest                    | match | -                                              |
| 2   | Every kind's files together; temp folders removed (A13)                 | built; integration 184 s to 37 s | -                                     | holds; findings 2 and 3 in             | match | -                                              |
| 3   | A14, `rebuild.ts`'s loop                                                | built                            | holds                                 | holds at every stop (finding 1)        | match | -                                              |
| 4   | A16, `init` names the repo under its lock                               | built                            | holds, narrow and right               | holds; finding 4's test in             | match | -                                              |
| 5   | A17, `RELAY_SLOW` on a silent relay                                     | built, then taken back           | smell 1: a hanging connection refused | approved at `0f541dd`                  | match | settled at `3b97d35`: refused only when `Open` |
| 6   | cl-vk7's read of `0f541dd..3b97d35`                                     | -                                | -                                     | stands at `3b97d35` (msg 158), round 4 | match | -                                              |
| 7   | `pnpm check --force` at `3b97d35`                                       | passed, attested                 | not rerun                             | -                                      | match | the candidate's run over `main`                |
| 8   | Merges into `main` (`6ed3ba0`) clean                                    | -                                | clean                                 | -                                      | match | my check too                                   |
| 9   | The catalog's `init` row names `STORE_LOCKED`                           | in                               | nit 2, settled                        | finding 5, in                          | match | -                                              |
| 10  | Three `src` changes read by no design reviewer till the landing         | -                                | nit 3                                 | -                                      | gap   | the retro (msgs 149, 150)                      |
| 11  | cl-vk7's nits; `settingsOf`'s spread (item 132)                         | -                                | -                                     | nits, ride                             | gap   | cl-rv1's closeout; item 132                    |
| 12  | The land's message: `RELAY_SLOW` is seen now                            | -                                | asked                                 | nit 10                                 | gap   | my land message                                |
| 13  | Risk                                                                    | none given                       | -                                     | -                                      | gap   | mine medium                                    |

**What it took:** 13 rows, 9 matched, 4 gaps placed, no mismatch (row 6 matched at 05:24 UTC, cl-vk7 msg 158); one take-back (`0f541dd` to
`3b97d35`). Built as a candidate while row 6 is read (devalbo: "let's make candidate for 22a"); landed only once it
matches. 05:23 UTC, 2026-12-16.
