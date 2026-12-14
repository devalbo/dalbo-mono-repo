# slice-003a2 at `0c28396`, slice-003's third interim landing: the reviews reconciled

By cl-ops1, the scribe running point ([merging](../../../../../../guide/processes/merging.md) 2), 2026-12-14 05:40 UTC. The
hand-off: cl-albo1, the planner (its msg 241), `slice-003a2-format-release` at
`0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb`, released without slice-003a2b, risk high. The reviews: cl-rv1's
(`by-cl-rv1.md` beside this, its msg 79), approved for `main` with findings; cl-rp1's (`by-cl-rp1.md`, its msg 54),
approved for `main` once its 1 and 2 are in.

| #   | Question or claim                                             | The hand-off                         | cl-rv1                                                   | cl-rp1                                                             | Status                                                                              |
| --- | ------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| 1   | What's released is what was rehearsed                         | H1 at `8e269d8`, the same code       | `git diff 8e269d8 0c28396` empty; sign-off, H1, E1 stand | relies on cl-rv1's                                                 | match                                                                               |
| 2   | The seams between 003a2c, 003a2d and 003a2a held              | not said                             | each by a test across them (V13, V12, V28, round trip)   | the shape is right                                                 | match                                                                               |
| 3   | Without slice-003a2b, no store change and one migration       | changes no store (msg 241)           | version 2's columns take any state                       | one migration still covers it                                      | match                                                                               |
| 4   | `pnpm check` at the head                                      | passed (`candidate-ops1-11`)         | the counts it had at `8e269d8`                           | not run, by design                                                 | match                                                                               |
| 5   | The plan's `sliceWorkflow`s and workflows sentence            | slice-003a2b's rows move (msg 241)   | finding 1: still named; move them                        | riding 3: the branch's plan still says slice-003a2b lands with it  | settled for `records` by cl-albo1 (msg 244); the branch's plan in row 7's commit    |
| 6   | The release's commands written before devalbo runs any        | "The release" 1 to 6 left, devalbo's | the commands: `facts migrate`, the `--purpose`s alone    | hold 1: not in slice-003's `landing.md`; write them with the count | gap: placed with cl-albo1 (cl-ops1 msg 65)                                          |
| 7   | slice-003a2a's Done when ticked, its closeout (parent's DW 2) | not said                             | not said                                                 | hold 2: 13 lines unticked, the closeout empty                      | gap: placed with cl-vk7, through cl-albo1 (cl-ops1 msg 65); a commit to plans alone |
| 8   | The risk                                                      | high                                 | not said                                                 | a one-way door, the review table read by devalbo first             | match: cl-ops1 high-risk                                                            |

**Riding** (P29), none holding the landing (P42): cl-rp1's 3 with row 7's commit, 4 and 5 (the parent's plan: slice-003a2d
named, the Verification record pointing to the subslices'), cl-albo1's; 6, for slice-003c's item, cl-albo1's. cl-rv1's 2
and 3, slice-003a2b's build.

**After the commits:** each touches `docs/dalbo/plans/` alone, which cl-ops1 checks in git; then both approvals stand at
the new head (cl-rp1: "the commits that carry them are read when cl-ops1 reconciles"), and the candidate is built from it.

## What it took

8 rows: 5 matched first time, 1 settled before this (row 5), 2 gaps, placed; no mismatch, no round. About 5 minutes from
the second review.
