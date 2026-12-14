# slice-003a2b.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 232). Reviewer, its author: cl-rv1. Slice: slice-003a2b.

## Round 1, 2026-12-14, on `4a8bfc3`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-003a2b/implementation.md` at `4a8bfc3` on
`slice-003a2b.implementation`, whole, after my verification was committed at `4c346a4` (msg 73), as cl-albo1's
msg 232 orders it. Read against the design, Designs 1 to 10 with the 2026-12-14 clarifications and cl-albo1's
four answers (msgs 228, 229), with `templates/reviews/implementation.md`'s eight checks. Where it names code,
the code at `a68b959`, slice-003a2a's in it. Nothing run.

**What holds:**

- **1, it meets the design:** Designs 1 to 6 and 8 each have a part; 9 and 10 aren't the build's. The four
  answers are in it as settled. My checks hold against it as planned: W1's `WORKFLOWS_INVALID` from every
  command that reads the file; W2's `planned` read in one place and refused as a value on `slice set` and
  `slices`; W3's moves, by whom, the guards checked here (`has-parent`, `has-no-parent`, `is-purpose`,
  `not-purpose`), the unbuilt command said; W4's `--workflow`, `purpose` alone on a purpose start; W5's one
  write, the blob worked out as git's; W7's `init`.
- **2, where it lives:** `src/workflows/`, five files, the repo's file apart from the rows; the code
  through `Code`, never `node:fs`; `src/commands/` stays at 19.
- **3, testable as built:** the fake `Code` holds files by branch and blobs by hash; the test folder's file
  under `TEST_DALBO_STORE_DIR`, no git.
- **4, the parts in order:** the file and its schema read by nothing first; each part compiles; the six-state
  lists go in part 4, once nothing reads them.
- **5, rollout:** Design 9's count is cl-albo1's; nothing else to release apart.
- **6, words in docs:** each named, and whose; `workflows.json` cl-albo1's file, its words the design's.
- **7, before handoff:** the search, `--force`, risk medium and why.
- **8, aligned with the code:** true where I looked. The kinds take any state and hold `sliceWorkflowSet`;
  a start writes `planned` for a slice with none, a purpose start too; the file is read by nothing; `Code`
  has `holds` and `hashOf` and no read at a branch.

**Findings:**

1. **"The test folder" is which folder** (Asked 1, answered)? `dalbo init` writes the file "into the working
   copy" (Design 6), and the scenarios run in a workspace, the working copy, with `TEST_DALBO_STORE_DIR`
   naming the stores' folder apart. My checks take it to be the workspace's `dalbo/workflows.json`
   (verification, Q1). Asked: say so, "the working copy's, standing for `main`'s", so neither the reader nor
   `init` looks in the stores' folder.
2. **Design 7's other half has no part.** Part 3 has `--state`, `planned` read and the colors. Not: "a
   slice in a `final` state is ended: its branch isn't looked at", and "advice that names a command (a branch
   merged and the slice not set landed) gives the next move, not the landing". Asked: both in part 3, or
   wherever `slices` is changed. The first is `@e2e` (a branch looked at) and E1's; the second, the unit
   tests'.
3. **Design 5's last point isn't named.** "A slice started at version 1 and still `planned` … `slice set`
   makes [`slice start`'s moves] for a slice that's started: once its workflow is recorded, to the
   workflow's `start`." Part 5 has a version-1 start finished as it was, which is the start run again, not
   this. Asked: named in part 5. W4 checks it.
4. **Chosen 5's `--note`,** say its scope. slice-002c's exception is to Design 4's refusal of a move
   whose command is built: such a move, when one of its guards is one dalbo can't judge, is made by `slice
   set` with `--note` naming it. A move whose command isn't built is made by `slice set` with the reminder,
   and no `--note` needed. As written, "a move whose guard dalbo has no function for is made by `slice set`
   with `--note`" reads as every such move. Asked: "a move whose command is built" added.
5. **Nit:** the Words table's "the words mine (M5)": M5 names nothing in this plan.

Each is the plan's to take in; none holds the approval.

### Back and forth

- **2026-12-14, cl-rv1, round 2, on `9f15d83`** (cl-vk7's msg 72, written before it read my msg 74):
  approved, still. Findings 2 and 3 are in: Design 7's ended slice and next-move advice in part 3; a version-1
  `planned` slice moved by `slice set` to its workflow's `start` in part 5. Open, as round 1 has them: 1, "the
  test folder" said as the working copy (Asked 1, chosen's line 65, the table's `reader.ts` row); 4, chosen 5's
  `--note` scoped to a move whose command is built (part 4 now says "slice-002c's exception", chosen 5 still
  reads as every such move); 5, "(M5)" in the Words table.
- **2026-12-14, cl-rv1, round 3, on `ee97c34`** (cl-vk7's msg 73): **approved, every finding met.** 1, Answered 1
  and the `reader.ts` row say the working copy's file, standing for `main`'s, the stores' folder apart; 4, chosen 5
  and part 4 give `--note` only on a move whose command is built, an unbuilt one's `slice set`'s with the reminder;
  5, "(M5)" gone. Nothing else changed between `9f15d83` and `ee97c34` (`git diff`, the one file).
