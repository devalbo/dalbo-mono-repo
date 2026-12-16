# slice-016a into `main`: the reconciliation

By cl-ops1, the scribe, of cl-vk7's hand-off (its msgs 164, 165, 169 and 170), cl-rv1's code review as the verifier's
([../code/by-cl-rv1.md](../code/by-cl-rv1.md), rounds 1 to 3, its msgs 195, 199 and 200) and cl-rp1's landing review
([by-cl-rp1.md](by-cl-rp1.md), rounds 1 and 2, its msgs 106 and 107), at `0b3a9c3`.

| #   | Row                                                             | Hand-off              | cl-rp1                        | cl-rv1                              | Read  | Goes to                                         |
| --- | --------------------------------------------------------------- | --------------------- | ----------------------------- | ----------------------------------- | ----- | ----------------------------------------------- |
| 1   | Every page and parse made from the catalog                      | built                 | holds                         | holds                               | match | -                                               |
| 2   | R1 to R12, amendments since approval, read by a design reviewer | listed (`landing.md`) | read by name, R12 right       | -                                   | match | the new hand-off line met                       |
| 3   | R2: a mark reaches every place it must                          | -                     | yes, by `markedIn` alone      | finding 1 (an argument's id), fixed | match | -                                               |
| 4   | R2: a wrong entry could loosen what's withheld                  | -                     | finding 1, fixed at `0b3a9c3` | -                                   | match | `withheld.test.ts`, devalbo's word to change it |
| 5   | `help.test.ts` held each option's and argument's line           | -                     | -                             | finding 2, fixed                    | match | -                                               |
| 6   | Nits 3 to 5 (`cmd`'s `--`, item 138, usage order)               | in at `b500925`       | -                             | fixed in the rework, none rides     | match | P29 as devalbo reads it                         |
| 7   | `pnpm check --force` at `8c5c0c3`                               | passed, attested      | not rerun                     | not rerun                           | match | the candidate's run over `main`                 |
| 8   | Merges into `main` (`93f9ebc`) clean; the main checkout clean   | -                     | clean                         | -                                   | match | my check too                                    |
| 9   | cl-rv1's approval at `88d43c1`, a test added past it            | -                     | read                          | not asked again                     | gap   | devalbo's to overrule; the change adds a check  |
| 10  | `catalogBlob`'s value changes                                   | said                  | -                             | said                                | gap   | the land's message                              |
| 11  | Risk                                                            | none given            | -                             | -                                   | gap   | mine medium                                     |

**What it took:** 11 rows, 8 matched, 3 gaps placed, no mismatch; one take-back (`88d43c1` to `0b3a9c3`) for row 4.
21:37 UTC, 2026-12-16.
