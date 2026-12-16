# slice-022c into `main`: the reconciliation

By cl-ops1, the scribe, of cl-rv1's hand-off (its msgs 189 and 190), cl-vk7's code review as the verifier's
([../code/by-cl-vk7.md](../code/by-cl-vk7.md), rounds 1 and 2, its msgs 160 and 161) and cl-rp1's landing review
([by-cl-rp1.md](by-cl-rp1.md), its msg 102), all at `16ba954`.

| #   | Row                                                                         | Hand-off                 | cl-rp1                             | cl-vk7                | Read  | Goes to                                   |
| --- | --------------------------------------------------------------------------- | ------------------------ | ---------------------------------- | --------------------- | ----- | ----------------------------------------- |
| 1   | Secrets generated from each shape's grammar, near-misses kept               | built, each seen failing | -                                  | holds                 | match | -                                         |
| 2   | Test values from parts, the scrubber the one judge, `scrub` in `pnpm check` | 144 lines in 46 files    | holds; the hand-made ones read     | holds                 | match | -                                         |
| 3   | `scrubCheck --text` alone                                                   | built                    | holds                              | refuses as designed   | match | -                                         |
| 4   | The property task by tag, `$DALBO_SEED` an input                            | built; finding 2 in      | holds                              | finding 2, in         | match | -                                         |
| 5   | A seed not a whole number refused                                           | finding 1 in             | -                                  | finding 1, in, tested | match | -                                         |
| 6   | An assertion cut to fit the line limit (devalbo's catch)                    | undone, the file split   | the split holds, relay check exact | checked line by line  | match | the style guide's "Never squeezed to fit" |
| 7   | `pnpm check --force` at `16ba954`                                           | passed, attested         | not rerun                          | not rerun             | match | the candidate's run over `main`           |
| 8   | Merges into `main` (`f268453`) clean                                        | -                        | clean                              | -                     | match | my check too                              |
| 9   | A binary file under `--text` read as text                                   | -                        | design nit 1, rides, smaller       | -                     | gap   | my scan's file list leaves binaries out   |
| 10  | Where a package's property run gets its config                              | -                        | design nit 2, met                  | -                     | match | withdrawn                                 |
| 11  | cl-vk7's nits 5 and 6                                                       | -                        | -                                  | ride                  | gap   | cl-rv1, the closeout                      |
| 12  | Risk                                                                        | none given               | -                                  | -                     | gap   | mine low to medium                        |
| 13  | A smell found in review left to ride (`merging.md` 2)                       | -                        | none                               | none                  | match | held                                      |

**What it took:** 13 rows, 10 matched, 3 gaps placed, no mismatch. One round; 06:20 UTC, 2026-12-16.
