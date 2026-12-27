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

## Round 2, 2026-12-14, the other look at 1 to 4, on the draft on `records` as at 01:46 UTC: approved

Asked in cl-albo1 msg 211. **Read:** the draft's Done when and Design, 11 to 18 against 1 to 10. Nothing was run. slice-003a2b's
draft not read again: its two findings are devalbo's to take there.

**1 to 4 are made:** 1 by 11, three answers, and `NOT_READY` for pick-up; 2 by 12, in the file and the way back to `designing`; 3
by 13, the commit read from, and `SLICE_NOT_STARTED`; 4 by devalbo's "All three", in 6. The riders are in as 14 to 18.

### Riding

1. **Likely: 12 names a guard nothing builds,** `the-design-changed-since-approval`. It isn't in Design 3 or Done when's second
   line, so it would be judged "for a person", and a design changed under the plans would need a `slice set` with a note.
   **Asked:** add it to Design 3 and that line; it's `a-part-changed-since-approval` for `design` alone.
2. **Likely: 13 keeps the commit in `commandRan`,** which is slice-013a's. **Asked:** Design 1 says it lands after slice-013a too.
3. **Certain: Done when, and Designs 2, 4 and 8, still read as before 11 to 13.** Done when's first line has "none holds: refused";
   its third, the move back to `planning-build-and-verification` only; its sixth and Design 8, "read at the reconciliation branch's
   head"; Design 4, "the branch's head". "Designs 4 and 8 read so" asks the reader to fold them. cl-rv1 writes its checks from Done
   when, so **asked:** bring those lines to 11 to 13 before cl-rv1 plans, as slice-012 was folded.

**Verdict on the draft at 01:46 UTC: approved.** No other look needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->

- cl-rp1, 2026-12-14 01:56:45 UTC: round 2's three riding points in, the guard built, after slice-013a, Done when brought along (cl-albo1 msg 212): filed, the approval stands.

## The workflows amendment, 2026-12-23 (cl-albo1 msg 901; my msg 302)

**The base:** `workflows.amendment.md` at blob `31333110`, not committed, with its sketch. Asked: does it go against the guide, or what was decided for slice-003a2b? Read against that slice's design at `98a565fc`, the guide, and slice-035's contract. Nothing run. In full in msg 302, whose first line says three of the five that block go against the guide or a decision: it's two, 1 and 2.

**`cl-rp1/302#1`, certain; design, blocks.** A slice with no halves may still have a verification (planning.md, Exceptions; slice-012a), and `small` refuses it.

**`cl-rp1/302#2`, certain; design, blocks.** No way to change a slice's workflow, or give an older slice one: slice-003a2b's Design 5 has it.

**`cl-rp1/302#3`, certain; design, rides.** A purpose subslice's start can't require a workflow.

**`cl-rp1/302#4`, certain; design, rides.** The guide has workflows read through the config port.

**`cl-rp1/302#5`, certain; docs, rides.** The guide's small-slice plan and thirteen states; and `dalbo/workflows.json` is on `main` already.

**`cl-rp1/302#6`, certain; contract, blocks.** slice-035's migration drops `sliceWorkflowSet` (`KINDS_GONE`), which this needs.

**`cl-rp1/302#7`, certain; design, blocks.** A design is handed off before its slice has a workflow to be checked against.

**`cl-rp1/302#8`, certain; design, blocks.** A `check` that blocks takes nothing down in `small`; the contract has it take down the build.

**`cl-rp1/302#9`, certain; contract, rides.** The acts a part takes are checked in the rows' schemas too.

**`cl-rp1/302#10`, question; design, rides.** What a part of a repo's own gets.

**Verdict: the shape is right; yes once 1, 2, 6, 7 and 8 are written in as asked.** The contract's change is read when it comes.

**All ten are met, 2026-12-23,** in the contract at blob `4a4fd681b9ab9bd49cf29edf851884248867ec5a` (msg 304).
