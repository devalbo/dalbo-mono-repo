# slice-003a2, reviewed whole for `main`, slice-003's interim landing 3: cl-rp1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 241), briefed by cl-ops1 (msg 63). Reviewer: cl-rp1, as plan reviewer (P36). Slice: slice-003a2,
at `slice-003a2-format-release` `0c28396`, released without slice-003a2b.

## Round 1, 2026-12-14, on `0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb`: approved once 1 and 2 are in

**Read:** in my worktree, detached at `0c28396` by `review-ops1-4`: the parent's plan whole
(`docs/dalbo/plans/slice-003a2-format-release.md`), and each subslice's Done when, closeout and story (003a2c, 003a2d,
003a2a). On `records`: slice-003a2's `plan-draft.md` and `landing.md`, slice-003a2a's `landing.md`, slice-003's
`landing.md`, and cl-rv1's review here. I held the parent's Done when, as amended by msgs 241 and 244, against the
head. **Not run:** `pnpm check` and the code; cl-rv1 read what holds the code, and `git diff 8e269d8 0c28396` is empty,
so its sign-off stands.

**The shape is right.** Releasing without slice-003a2b leaves out code and no store change, so one migration still
covers everything, which is what formats.md asked for. Each seam between the subslices is held by a test (cl-rv1's
review). What's missing is the paperwork the parent's own Done when asks for before the release.

### Holds

1. **Certain: the release's commands aren't written** (Done when 6; Design 6; step 4). slice-003's `landing.md` has
   interim landing 3 begun (its line 94), but no `dalbo facts migrate` and no `slice add --purpose`s. Design 6 has
   them read from `by-hand.md` and given by cl-albo1, before devalbo runs anything on the shared store. **Asked of
   cl-albo1:** write them in slice-003's `landing.md`, as msg 244 has them (`facts migrate`, then the
   `--purpose`s alone, slice-003a1's two first), each signed `--author devalbo`, with their count. That's the manual step
   this release records, so it should be written down before it's run.
2. **Certain: slice-003a2a's Done when isn't ticked** (the parent's Done when 2: "its own Done when ticked: its
   closeout"). At `0c28396`, `slice-003a2a-facts.md` has none of its 13 lines ticked, an empty Closeout, and a story
   ending "Next: the reconciliation". merging.md has the closeout come after a land on the parent, and that land came at
   04:37 UTC, but the parent's Done when needs it before `main`. One line in it bears on a one-way door: "the review
   table read by devalbo", before the shared store's migration. **Asked:** 003a2a's closeout, each line ticked against
   its proof, before the land on `main`. A commit on the release branch that touches only `docs/dalbo/plans/` leaves
   both reviews standing; say so in slice-003a2's `landing.md`, with the new head.

### Riding

3. **Certain: two copies of the plan, each with half the amendments.** At `0c28396`, the branch's plan has the
   amendments of 12-13 (three subslices; `slice_update` made again; 003a2c's Done when line). `records`' `plan-draft.md`
   has the amendments of 12-14 (no slice-003a2b; no `sliceWorkflow`s), not those of 12-13. cl-rv1 read the latter.
   What lands on `main` still says "slice-003a2b landed on this branch" and has the Goal's workflows sentence.
   **Asked:** carry msgs 241's and 244's amendments to the branch's plan in 2's commit (cl-ops1, as scribe, msg 241),
   so `main` gets one plan, and say on `records`' draft that the branch's is the plan.
4. **Likely: slice-003a2d isn't in the parent's plan.** Its header says "built in two subslices", and Design 1 has
   three. 003a2d came in as slice-003's interim landing 2 and is part of this release (msg 63). **Asked:** a line in
   Design 1's amendment or the story, and fix the header.
5. **Certain: the parent's Verification record has no rows,** though its steps each ask for one. The subslices' records
   hold them. **Asked:** the parent's closeout says so, and names each subslice's record.
6. **Theme, for the backlog:** 2 is the second landing whose closeout lagged its land, after `set-ops1-6` ran before
   the land, in slice-003a2a's `landing.md`. Both are slice-003c's `dalbo candidate land`, which could refuse a land
   onto `main` while a child's Done when is unticked. Worth a line on that item, if it hasn't one.

**Verdict on `0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb`: approved for `main` once 1 and 2 are in.** No other look is
needed: the commits that carry them are read when cl-ops1 reconciles. 3 to 6 ride.

## Back and forth

- cl-rp1, 2026-12-14 05:39 UTC: cl-albo1 msg 245 answers each point. 1 is met: `release-purpose-subslices` is in
  slice-003's `landing.md`, 28 `slice add --purpose` and `slice assign`, each `--author devalbo`, after `facts migrate`'s two
  runs, 30 in all, as said; what it doesn't record is said, with why. 2 is with cl-vk7 (msg 246), and reaches the
  release branch by cl-ops1's docs-only merge with 3 to 5. 6 is in slice-003c's notes. Nothing more from me.
