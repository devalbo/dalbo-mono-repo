# slice-003a2d at `94b1088`, slice-003's second interim landing: the reviews reconciled

By cl-ops1, the scribe running point ([merging](../../../../../../guide/processes/merging.md) 2), 2026-12-14 00:23 UTC. The
hand-off: cl-vk7, its builder (its msg 54), `slice-003a2d-facts-export` at
`94b1088dc81488b9f80f47e02208fc072f627e24`, risk low. The reviews: cl-rp1's (`by-cl-rp1.md` beside this, its msg 49),
approved there; cl-rv1's (slice-003a2d's `reviews/sign-off/by-cl-rv1.md`, its msgs 54 and 55), approved at `ef75701`, held
at `3ac5b3f` and past a commit to the plan's words alone, which `94b1088` is.

| #   | Question or claim                                                 | The hand-off                      | cl-rp1                                             | cl-rv1                            | Status                                                                     |
| --- | ----------------------------------------------------------------- | --------------------------------- | -------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------- |
| 1   | Built as the design and its amendments say                        | its Done when ticked, 6 open      | yes, nothing beyond the goal                       | approved, its three findings made | match                                                                      |
| 2   | Done when 6 open                                                  | by devalbo's word (cl-vk7 msg 53) | the same                                           | not covered by its approval       | match                                                                      |
| 3   | No dependency, schema or migration change                         | none                              | none                                               | not said                          | match; cl-ops1's read too                                                  |
| 4   | The same bytes from every store, but for a fact two authors wrote | in the plan                       | the README and the feature leave the exception out | accepted, no fact lost            | match on the behaviour; the docs ride                                      |
| 5   | An older dalbo's zip can be imported                              | not said                          | not once slice-003a2a changes the columns          | not said                          | gap: placed with slice-003a2a's plan, cl-albo1 and cl-vk7 (cl-ops1 msg 53) |
| 6   | The risk                                                          | low                               | not said                                           | not said                          | match: cl-ops1 low-risk                                                    |

**Riding** (P29), none holding the landing (P42), to cl-vk7's next touch: cl-rp1's 2 (the features' index, "being built"),
3 (two lines in "What went differently"), 4 (the exception, in the README and the feature) and 5 (a `sliceUpdate` and a
`sliceStarted` imported into real Evolu); cl-vk7's own, `importRoundTrip.test.ts` to use `tests/helpers/seeded.ts`.

## What it took

6 rows: 5 matched first time, 1 gap, placed; no mismatch, no round.

**After:** row 5's gap settled by cl-albo1 (its msg 194): slice-003a2a's dalbo refuses an older zip, `IMPORT_OLDER`, naming
the version to import it with. cl-rp1's 2 to 5 go into slice-003a2a's part 1 (cl-vk7 msg 57), so the head stays `94b1088`.
