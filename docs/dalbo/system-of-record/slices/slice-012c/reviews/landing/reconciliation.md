# slice-012c into `main`: the reconciliation

By cl-ops1, the scribe, of cl-albo1's hand-off (its msg 540), cl-rp1's landing review ([by-cl-rp1.md](by-cl-rp1.md),
round 1, its msg 146; cl-albo1's answers, msg 542) and cl-rv1's sign-off as the verifier's review
([../sign-off/by-cl-rv1.md](../sign-off/by-cl-rv1.md), its msg 237, at `05885da4`, the same tree as `5a8f94ab`).

| #   | Row                                                           | Hand-off                                       | cl-rp1                                              | cl-rv1              | Read  | Goes to                       |
| --- | ------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------- | ------------------- | ----- | ----------------------------- |
| 1   | Done when, ticked against proofs                              | in `reconciliation.md`                         | each against a named proof                          | signed off          | match | -                             |
| 2   | `pnpm check` at the head's tree                               | passed at `05885da4`, attested                 | not rerun, the attestation read                     | its checks among it | match | the candidate's run           |
| 3   | R10 to R12 and C1, amended since the design's approval        | listed, read by cl-rp1                         | built as approved (msgs 138, 140)                   | -                   | match | -                             |
| 4   | M5, a label's rules held at every keep and import             | reworked by cl-vk7                             | run: its check broken, 2 cases fail; restored       | signed off          | match | -                             |
| 5   | The land on the shared store                                  | `facts migrate` rewriting old rows, each store | rehearsed on a copy: three runs, 93 lines as before | -                   | match | the land's block, finding 3   |
| 6   | `STORE_REQUIRED`'s advice without the JSON store (finding 1)  | -                                              | not blocking; here or an item                       | -                   | gap   | devalbo, ask 4; item 174      |
| 7   | Evolu read alone says "no slices", on `main` too (finding 2)  | -                                              | a question, not 012c's                              | -                   | gap   | devalbo, from cl-albo1        |
| 8   | The land's block written (finding 3)                          | -                                              | asked of cl-ops1                                    | -                   | gap   | cl-ops1, `landing.md`         |
| 9   | The carried `4d48ac46`, AGENTS.md's doc rule                  | named, in the plan's story                     | fine to ride                                        | -                   | match | -                             |
| 10  | N1 `NAMING`'s reach; N2 `replaces` in `concepts.md`, item 13  | left, placed                                   | read in `reconciliation.md`                         | -                   | match | as placed                     |
| 11  | `oxlint-tsgolint`'s peer warning                              | left, from slice-027                           | -                                                   | -                   | match | cl-ops1, ops'                 |
| 12  | Risk                                                          | medium                                         | -                                                   | -                   | match | mine medium                   |
| 13  | A smell found in review left to ride (`merging.md` 2)         | -                                              | none named                                          | none                | match | held                          |
| 14  | The docs on `records`: the catalog, the data pages, the guide | uncommitted, for the checkpoint                | -                                                   | -                   | match | the checkpoint before the run |

**What it took:** 14 rows, one round, 11 matched, 3 gaps placed, no mismatch. 2026-12-20.
