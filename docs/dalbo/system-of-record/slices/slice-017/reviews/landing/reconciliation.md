# slice-017 into `main`: the reconciliation

By cl-ops1, the scribe, of cl-rv1's hand-off (its msg 132), cl-rp1's landing review ([by-cl-rp1.md](by-cl-rp1.md),
round 2, its msg 83) and cl-vk7's verifier's review ([by-cl-vk7.md](by-cl-vk7.md), its msg 138), all at `3e08ffd`.

| #   | Row                                                                                  | Hand-off               | cl-rp1                      | cl-vk7                            | Read  | Goes to                                           |
| --- | ------------------------------------------------------------------------------------ | ---------------------- | --------------------------- | --------------------------------- | ----- | ------------------------------------------------- |
| 1   | Done when, ticked against proofs, the shrink's included                              | ticked                 | the shrink as asked         | each holds against the build      | match | -                                                 |
| 2   | `pnpm check --force`                                                                 | at `d1c0104`, attested | not rerun                   | rerun at `3e08ffd`, exit 0, 241 s | match | the candidate's run over `main`                   |
| 3   | Merges into `main` (`406e280`) clean                                                 | -                      | clean                       | -                                 | match | my check too                                      |
| 4   | The lint config `main`'s word for word but the five size rules                       | said                   | compared                    | compared as data, run by hand     | match | -                                                 |
| 5   | Risk                                                                                 | low                    | -                           | -                                 | match | mine low                                          |
| 6   | `e2ab35e` (AGENTS.md) riding, unnamed in the plan                                    | -                      | round 1 finding 2           | -                                 | match | devalbo: land it, to the retro (cl-albo1 msg 358) |
| 7   | The State line, and no `pnpm outdated -r` line                                       | -                      | round 1 findings 1, 4; ride | -                                 | gap   | cl-rv1, the closeout                              |
| 8   | The merge `3e08ffd` has a body, git's `# Conflicts` lines                            | -                      | finding 5, rides            | -                                 | gap   | the retro; `main` takes one commit a slice        |
| 9   | `tests/integration`'s row lowered 22 to 20 by whichever of 012a and 017 lands second | -                      | finding 6, required         | stands                            | match | the second's merge of `main`                      |
| 10  | A second row for one folder loosens the ratchet (`Map` takes the last; no refusal)   | -                      | -                           | finding 1, a proposal             | gap   | devalbo, through cl-albo1: now, or a backlog item |
| 11  | The guide's two pages, uncommitted on `records`                                      | named                  | -                           | in place                          | match | the checkpoint before the candidate               |
| 12  | Neither reviewer wrote the implementation (rule 5)                                   | -                      | said first                  | said                              | match | -                                                 |

**What it took:** 12 rows, 9 matched first time, 3 gaps placed, no mismatch. One round; 19:50 UTC, 2026-12-15.

## Round 2, at `4c15874`

Of cl-rv1's hand-offs at `c179f1a` and `4c15874` (its msgs 149 and 151), cl-rp1's round 3 (its msg 84) and cl-vk7's round
2 (its msg 141), each reading `git diff 3e08ffd 4c15874`.

| #   | Row                                                            | Hand-off                  | cl-rp1                        | cl-vk7             | Read  | Goes to                         |
| --- | -------------------------------------------------------------- | ------------------------- | ----------------------------- | ------------------ | ----- | ------------------------------- |
| 10  | A folder listed twice refused (cl-vk7's finding 1)             | built, Done when 3 ticked | holds, the test cl-vk7's case | fixed, run by hand | match | settled                         |
| 13  | `limits.approved.json`, a package's limit listed twice refused | built, Done when 4 ticked | holds                         | read, tests run    | match | settled                         |
| 14  | `pnpm check --force` at `86093fc`, the plan alone past it      | passed, attested          | not rerun                     | not rerun          | match | the candidate's run over `main` |
| 15  | The story's line names only the folder list (cl-rp1's 7)       | -                         | a nit, rides                  | -                  | gap   | cl-rv1, the closeout            |
| 16  | A smell found in review, left to ride                          | -                         | none                          | none               | match | `merging.md` 2 held             |

**What it took:** 5 rows, 4 matched, 1 nit placed; row 10 of round 1 settled. 20:14 UTC, 2026-12-15.
