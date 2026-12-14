# slice-002c: plan approval and the workflow engine: slice approve, slice plan, slice pick-up

Branch `slice-002c-plan-approval`. Built by clanker-d-albo-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: facts (`planPartWritten`, `planApproved`, read as slice-003a2a has them), then the engine (a move found in the slice's workflow file, its guards judged), then commands (`slice plan`, `slice approve`, `slice pick-up`); `dalbo/workflows.json` read, not changed.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-14** ("Approve"), with slice-003a2b's two findings, after cl-rp1's two rounds (its msgs 52 and 53). Not started. Not started.

## Why this slice

Every plan here is approved by hand: a quote in a State line, a line in the story, and a message saying so; whether the plans
were each approved by the other's author, at the text that's there now, is read back by a person (`processes/planning.md` 3.3).
slice-003a2b gives each slice a workflow and its moves (`dalbo/workflows.json`); the moves `slice approve` and `slice
pick-up` make, and the guards they name, are left to this slice ("the guards (slice-002c)", its Design 10). slice-002's
third part, after slice-003a (the roadmap: "slice-002c needs slice-003a alone"). Its notes, `slices/slice-002c/notes.md`
on `records`, hold the first interview.

## Interview

| When       | Asked                               | Answered, in their words                                                                             | Leads to           |
| ---------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------ |
| 2026-12-13 | Who runs `slice approve`            | "The approver, as itself (Recommended)"                                                              | Design 6           |
| 2026-12-13 | Which guards 002c builds            | "The engine and the plan's guards (Recommended)"                                                     | Designs 2, 3       |
| 2026-12-13 | A repo's own guards (`guardModule`) | "Later (Recommended)"                                                                                | Design 2           |
| 2026-12-13 | Who can pick a slice up             | "any peer who is qualified to work in the affected package, according to its soul if it's a clanker" | Design 7           |
| 2026-12-13 | Qualified, then                     | "we'll assume all technical clankers have technical competence"                                      | Design 7: no guard |
| 2026-12-13 | A plan's opening section            | "Check the section is there (Recommended)"                                                           | Design 3           |
| 2026-12-14 | How a plan part is recorded         | "slice plan (Recommended)"                                                                           | Design 4           |
| 2026-12-14 | Who approves a design               | "Not its author (Recommended)"                                                                       | Designs 3, 10      |
| 2026-12-14 | A clanker runs its own approve      | "Clanker runs it (Recommended)"                                                                      | Design 6           |
| 2026-12-14 | `slice plan` and `pick-up` too      | "All three (Recommended)"                                                                            | Design 6           |
| 2026-12-14 | Approve, with 003a2b's two changes? | "Approve (Recommended)"                                                                              | Approved.          |

## Goal

A plan's parts are recorded as they're written and approved as they are, by someone who didn't write them; a slice moves
only by its workflow's moves, each move's guards judged by dalbo from rows, and refused naming the guard that didn't hold.
`slice approve` and `slice pick-up` are the first commands to move a slice that way.

## Done when

- [ ] **The engine** (Design 2): a command asks it to move a slice; it reads the slice's workflow at the blob it started with (slice-003a2b's `sliceWorkflowSet`), finds the moves from the slice's state by that command, judges each move's guards, and answers one of three (Design 11): **moved**, by the one move whose guards hold; **no move here**, none by that command from that state; **refused**, `MOVE_REFUSED`, each guard that failed and why. Two hold: `MOVES_AMBIGUOUS`. A warning lets the move through and is printed. A guard dalbo has no function for is refused, said for a person to check, and the move made by `slice set --note` (Design 14), never passed in silence. Unit tests, each guard held and failed.
- [ ] **The plan's guards** (Design 3): `design-approved-at-its-blob`, `every-part-approved-at-its-blob`, `plans-by-different-authors`, `each-plan-approved-by-the-others-author`, `a-part-changed-since-approval`, `the-design-changed-since-approval`, `every-dependency-landed`, and the opening sections. Each a pure function of rows and a document's text.
- [ ] **`slice plan <slice> <part> <file>`** (Designs 4, 13): `planPartWritten`, the file's path and its blob at the commit of the worktree it's run from, its author the signer; refused for a slice not started, `SLICE_NOT_STARTED`. A part already approved, written again with other text: the slice moves back to `planning-build-and-verification` (`a-part-changed-since-approval`); a design changed while the plans are written, back to `designing` (`the-design-changed-since-approval`). Otherwise no move, and success. Scenarios.
- [ ] **`slice approve <slice> <part>`** (Design 5): `planApproved` at the part's last written blob, if the file at the commit read still has it; refused when the signer wrote it, when it's changed, when it isn't written, when a section is missing. Then the move, if one holds. Scenarios.
- [ ] **`slice pick-up <slice>`** (Design 7): from `plans-approved-ready-to-pick-up` to `building`, its owner the signer, reason `picked-up`; by any peer. Scenarios.
- [ ] **A purpose subslice's part is its parent's** (Design 8): `.implementation`'s and `.verification`'s parts recorded on the parent's slice id, read at the commit of the worktree it's run from, as any part (Design 13), the reconciliation branch's for the approvals.
- [ ] **The command catalog and the docs brought up to date,** in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): `slice plan`, `slice approve` and `slice pick-up` in `docs/guide/commands.md` as built; `processes/planning.md`'s steps 1.4 and 3.3 saying the command; the concepts' workflow section, the data pages, README and features with them; AGENTS.md's exception (Design 6).
- [ ] `pnpm outdated -r` read, and what's out of date listed.
- [ ] Reviewed by cl-rv1 and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Lands after slice-003a2b,** whose file, workflows and `sliceWorkflowSet` this reads; slice-003a2a, whose rows; and slice-013a, whose `commandRan` keeps the commit a part was read at (Design 13). It changes neither the file nor the rows: a guard it needs that the file names differently is a finding for slice-003a2b.
2. **The engine, `moveSlice(slice, command, ctx)`:** async, pure over a port that reads rows and a document's text at a commit. It returns one of three answers (Design 11): the move made; no move by this command from this state; or a refusal with each guard's verdict: `held`, `failed` with why, or `for-a-person` (a guard dalbo has no function for yet; the move is refused, saying to check it by hand and make it by `slice set --note`, Design 14). Warnings are printed, never stop it. A repo's own guards (`guardModule`, `repo:<name>`) are later ("Later (Recommended)"); a file that names one is refused by slice-003a2b already.
3. **The guards built here,** each `(slice, rows, read) => Verdict`:
   - `design-approved-at-its-blob`: a `planApproved` of `design` at the blob of its last `planPartWritten`, by someone other than its `planAuthor`.
   - `every-part-approved-at-its-blob`: the same, for each of the workflow's `parts`.
   - `plans-by-different-authors`: `implementation`'s author isn't `verification`'s.
   - `each-plan-approved-by-the-others-author`: `implementation` approved by `verification`'s author, and the other way.
   - `a-part-changed-since-approval`: a part's last `planPartWritten` has a blob no `planApproved` names.
   - `the-design-changed-since-approval`: the same, for `design` alone (Design 12).
   - `every-dependency-landed`: each slice it's blocked by (item 36's links, slice-003a2a's rows) landed; with none recorded, it holds, said.
   - **The opening sections** (devalbo: "Check the section is there"): an implementation's "Aligned with the code at hand", a verification's "The tests already in the area, read" and "What's new, and where it's tested", each present and not the template's words; their sense the approver's, never dalbo's. Checked by `slice approve` on that part, before it writes.
4. **`slice plan <slice> <part> <file>`:** the part from the slice's workflow's `parts` (`PlanPartName`), refused otherwise; the file read at the commit of the worktree it's run from, never the working copy (Design 13), its blob kept; refused for a slice not started; signed by the part's author. Run at hand-off (`processes/planning.md` 2.3), so the reconciler and the approver read what was recorded.
5. **`slice approve <slice> <part>`:** reads the part's last `planPartWritten`, and the file at the commit it's run at; the blob must be the same (`PART_CHANGED`, naming both). Refused: `PART_NOT_WRITTEN`; `APPROVE_OWN_PART` (the signer is its `planAuthor`); `SECTION_MISSING`, naming the section. Writes `planApproved`, with `atCommit`, then asks the engine to move the slice; an approval that moves nothing yet (one plan of two) says what's still to approve.
6. **Run and signed by whoever's act it is,** `slice approve`, `slice plan` and `slice pick-up` alike ("The approver, as itself"; devalbo, 2026-12-14, of `slice plan` and `pick-up`: "All three (Recommended)"): a clanker runs each with `main`'s dalbo, `--author` its own name; devalbo runs its own. An exception in AGENTS.md, beside slice-013a's `commandRan`, written by this slice (devalbo, 2026-12-14: "Clanker runs it (Recommended)").
7. **`slice pick-up <slice>`:** by any peer ("we'll assume all technical clankers have technical competence"): no qualification guard; one can come when a group needs it, from the regions' assignees (item 21). It writes `sliceStateSet` to `building`, reason `picked-up`, and `sliceOwnerSet` to the signer, all or none.
8. **A purpose subslice's part:** recorded on its parent's id (slice-003a2b's `purpose` workflow has no parts of its own), its file read at the commit of the worktree it's run from (Design 13): its own purpose branch at hand-off, the reconciliation branch at approval, where `processes/planning.md` 3.3 has the approvals made.
9. **Refusal codes**, each with its words and exit 2: `MOVE_REFUSED`, `MOVES_AMBIGUOUS`, `NOT_READY`, `SLICE_NOT_STARTED`, `PART_NOT_WRITTEN`, `PART_CHANGED`, `APPROVE_OWN_PART`, `SECTION_MISSING`, `PART_UNKNOWN`.
10. **Not here:** the review guards (`every-review-approves-at-head`, `a-review-asked`, slice-003b's); candidates (slice-003c); the maintainer known to dalbo: dalbo holds "not its author", and that a design is devalbo's to approve stays the process's (devalbo, 2026-12-14: "Not its author (Recommended)"); `slice attest` (slice-003b).

**Answered, 2026-12-14,** for cl-rp1's round 1 (its msg 52; `reviews/design/by-cl-rp1.md`):

11. **The engine gives three answers** (its 1): **moved**; **no move here**, none by this command from this state, which `slice plan` and `slice approve` take as success, their row standing on its own, saying what's left ("approved; the verification's still to approve"); and **refused**, moves there and none held, `MOVE_REFUSED`. `slice pick-up` is only its move, so its "no move here" is refused too, `NOT_READY`, naming the state.
12. **The move back is `slice plan`'s** (its 2): in slice-003a2b's file, the move from `plans-approved-ready-to-pick-up` to `planning-build-and-verification` is `by: "slice plan"`, not "a plan part set", guard `a-part-changed-since-approval`; and a move from `planning-build-and-verification` to `designing`, `by: "slice plan"`, guard `the-design-changed-since-approval`, so plans aren't written against a design that has moved. A finding for slice-003a2b, written there.
13. **Where a part is read** (its 3): `slice plan` and `slice approve` read the file at the commit of the worktree they're run from, wherever that is, a slice's branch, a purpose branch, `records`; the blob is what must match, so the branch is only where it was found. The commit is in the command's `commandRan` (slice-013a), not a new field. A part of a slice not started is refused, `SLICE_NOT_STARTED`, there being no workflow yet: from this slice, a slice is started when its design begins, as `processes/planning.md` 1.1 has it, not after it's approved on `records`, as by hand now. Designs 4 and 8 read so.
14. **A guard for a person** (its 5): `slice set` makes the move, with `--note` naming the guard checked by hand, kept; slice-003a2b's Design 4 refusal gains that exception. A finding for slice-003a2b, written there.
15. **The slices in flight** (its 6): the closeout lists each slice in `designing` or `planning-build-and-verification` at the release, with the `slice plan` and `slice approve` commands each needs, signed by whose act each is, and their count, before any is run.
16. **An opening section is there** (its 7) when its heading is, and its body is neither empty nor holding a template's `<…>` blank: true however templates change.
17. **A dependency has landed** (its 8) on its parent or on `main`.
18. **An approval again** (its 9), the same blob by the same approver, says "already approved" and writes nothing, exit 0.

## Implementation steps

1. The engine, over a fake port, with a guard that always holds and one that fails: moves found, judged, refused, ambiguous, for a person.
2. The plan's guards, each a pure function, unit tested.
3. `slice plan`.
4. `slice approve`, and the opening sections.
5. `slice pick-up`.
6. The docs: the catalog, the planning process, the concepts, AGENTS.md's exception; the timings; the docs review and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

`slice approve` on a slice with every part written, each store: what judging the guards costs.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-13:** The first interview, by cl-albo1 (the notes on `records`).
- **2026-12-14:** Drafted by cl-albo1, to the redesigned data and slice-003a2b's workflows; three questions for devalbo.
- **2026-12-14:** devalbo's answers: `slice plan`, approval by not its author, a clanker running its own.
- **2026-12-14:** cl-rp1's round 1 (msg 52), approved with findings; 1 to 10 answered (11 to 18, the title), devalbo's answer to its 4: "All three". 2 and 5 are findings for slice-003a2b, written there.
- **2026-12-14:** **Approved by cl-rp1** (msg 53); its three riding points in: the new guard built here, after slice-013a, Done when and Designs 2, 4 and 8 brought to 11 to 13.
- **2026-12-14:** **Approved** by devalbo, with slice-003a2b's two findings.
- **Next:** started when it's next (after slice-003a2b and slice-013a), from this draft.
