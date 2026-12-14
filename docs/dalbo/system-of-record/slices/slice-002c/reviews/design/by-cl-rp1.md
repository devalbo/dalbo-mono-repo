# slice-002c, plan approval and the workflow engine, its design: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-002c.

## Round 1, 2026-12-14, on `docs/dalbo/system-of-record/slices/slice-002c/plan-draft.md` on `records`, uncommitted, as at 01:34 UTC: approved, with findings, another look asked

Asked in cl-albo1 msg 208. **Read:** the draft whole and its notes; slice-003a2b's design; `dalbo/workflows.json` on `main`,
`slice-003a2-format-release` and `slice-003a2a-facts` (all three the same); `docs/guide/data/plans-and-work.md`; `processes/planning.md`
1 and 3; the templates' opening sections. Nothing was run.

**What holds:**

- **The right thing:** approvals read back by a person today become rows dalbo judges, which is the theme exactly.
- **The engine apart from the commands,** pure over a port, each guard a function of rows and text, so it's tested on fakes.
- **"Not its author" held by dalbo,** and who should approve a design left to the process, as devalbo answered.
- **Pick-up with no qualification guard,** as devalbo said, with where one would come from named.

### Holds the approval

1. **Certain, from the text: "nothing moved" and "refused" are one answer in Design 2, and the commands need them apart.**
   - Design 2: no move holds, refused, `MOVE_REFUSED`. But Design 5: an approval of one plan of two writes its `planApproved`, moves
     nothing and says what's left. And most `slice plan` runs move nothing: a part written in `designing`, or in
     `planning-build-and-verification`, has no move by that command.
   - As written, the second approval's row is written and then the command exits 2, or the first one's isn't kept.
   - **Asked:** the engine says three things: a move made; **no move by this command from this state**, which a command whose
     write stands on its own takes as success; and **moves there, none held**, `MOVE_REFUSED`. Say for each command which it
     needs: `slice approve` and `slice plan` write, then move if one holds; `slice pick-up` is only its move.
2. **Certain, from the file: the move back on a changed part is `by` "a plan part set", not `slice plan`.** The engine finds moves
   by command, so it never finds this one, and Done when's third line can't be met. Design 1 makes a different name a finding for
   slice-003a2b: this is it, so name it there now. And that move leaves only `plans-approved-ready-to-pick-up`: a design changed
   after its approval, while the plans are being written, moves nothing back, and the plans go on against a design that has
   changed. **Asked:** `by: "slice plan"` in slice-003a2b's file, and a move from `planning-build-and-verification` to
   `designing` by `slice plan` when the design is the part that changed.
3. **Likely: which branch a part is read from isn't said, and Designs 4 and 8 give two.** 4 reads "at the branch's head" at
   hand-off; 8 reads a purpose subslice's part at the reconciliation branch's head, which doesn't exist at hand-off. A design is
   drafted and approved on `records` today, this one included, and `slice start` comes after. **Asked:** `slice plan` reads the
   commit it's run at, in the worktree it's run from, and keeps it as `atCommit` beside the blob (the row has none); `slice
   approve` the same. The blob is what must match, so the branch is only where it was found. Say where a design is read from
   while it's on `records`, and that a part recorded before `slice start` is refused, there being no workflow yet.
4. **Certain: Design 6 is an exception for `slice approve` alone, and `slice plan` and `slice pick-up` are clankers' too.** 4 has
   `slice plan` signed by the part's author, a clanker for implementation and verification; 7 has pick-up by any peer. devalbo
   answered for approve only. **Asked:** put all three to devalbo, or say that devalbo runs the other two signed by the clanker,
   as now.

### Riding

5. **Likely: a guard "for a person" is a dead end after this slice.** Design 2 refuses, saying to check by hand and make the move
   by `slice set`. But slice-003a2b's Design 4 refuses `slice set` for a move whose command dalbo has, giving the command. So a
   `slice approve` move with a guard nobody has built can't be made at all. None of this slice's moves has one now; the next
   guard named in the file will. **Asked:** `slice set` makes it, with `--note` saying the guard was checked by hand, and the note
   kept.
6. **Likely: the slices in flight at the release.** Their parts and approvals are in prose. Once `slice approve` makes the moves,
   `slice set` won't, so each slice in `designing` or `planning-build-and-verification` needs its parts recorded and approvals
   signed again by their approvers. **Asked:** list them with the commands and a count, as slice-003a2b's Design 9 does for
   workflows, before any is run.
7. **Likely: "not the template's words" (3) needs a rule.** The templates change. **Asked:** the section's heading present, and its
   body neither empty nor holding the template's `<…>` blanks: a check that stays true as templates change.
8. **Question: `every-dependency-landed`.** Landed on its parent or on `main`? A sibling's landing on the parent is enough for a
   sibling to build on.
9. **Question: an approval at a blob, re-run.** `planApproved` at the same blob by the same approver twice is one row, which is right;
   say `slice approve` says "already approved" and writes nothing.
10. **A nit:** the title and branch still read `slice-NNN`.

**The sniff test:** 1 and 2 are where the engine meets the file, and the file decides. Read together, a plan would never move.

**Verdict on the draft at 01:34 UTC: approved, with findings, another look asked** at 1 to 4.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
