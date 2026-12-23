# slice-002c: plan approval: slice plan and slice approve

Branch `slice-002c-plan-approval`. Decided by devalbo.

Affects: `packages/dalbo`: `slice plan` and `slice approve`; what `slices` says of a slice; the catalog, planning.md and the README

**State: redesigned 2026-12-23, approved 2026-12-23, by devalbo.** The design devalbo approved 2026-12-14 had a workflow engine in it, and waited for slice-003a2b; it's in this file's history, at `becf4745`. devalbo, 2026-12-23: "Approvals first (Recommended)".

## Why this slice

A plan is approved by a "yes" in a session, quoted in its State line by the clanker that heard it. Whether the text approved is the text that's there now, and who else has read it, is worked out by a person each time. slice-035's contract waits on it: which rows an approval writes.

## Interview

| When       | Asked                                         | Answered, in their words                                                                             | Leads to           |
| ---------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------ |
| 2026-12-13 | Who runs `slice approve`                      | "The approver, as itself (Recommended)"                                                              | Design 6           |
| 2026-12-13 | Which guards 002c builds                      | "The engine and the plan's guards (Recommended)"                                                     | Designs 2, 3       |
| 2026-12-13 | A repo's own guards (`guardModule`)           | "Later (Recommended)"                                                                                | Design 2           |
| 2026-12-13 | Who can pick a slice up                       | "any peer who is qualified to work in the affected package, according to its soul if it's a clanker" | Design 7           |
| 2026-12-13 | Qualified, then                               | "we'll assume all technical clankers have technical competence"                                      | Design 7: no guard |
| 2026-12-13 | A plan's opening section                      | "Check the section is there (Recommended)"                                                           | Design 3           |
| 2026-12-14 | How a plan part is recorded                   | "slice plan (Recommended)"                                                                           | Design 4           |
| 2026-12-14 | Who approves a design                         | "Not its author (Recommended)"                                                                       | Designs 3, 10      |
| 2026-12-14 | A clanker runs its own approve                | "Clanker runs it (Recommended)"                                                                      | Design 6           |
| 2026-12-14 | `slice plan` and `pick-up` too                | "All three (Recommended)"                                                                            | Design 6           |
| 2026-12-14 | Approve, with 003a2b's two changes?           | "Approve (Recommended)"                                                                              | Approved.          |
| 2026-12-23 | Approvals now, or after the workflows?        | "Approvals first (Recommended)"                                                                      | the scope          |
| 2026-12-23 | A sign-off in a message, and one by a command | "One record, two ways (Recommended)"                                                                 | Design 1           |
| 2026-12-23 | How is your own "yes" recorded?               | "You run one command (Recommended)"                                                                  | Design 4           |
| 2026-12-23 | A design approved before its slice starts     | "should we add steps/states?"; then "yes to all three"                                               | Designs 2, 5       |
| 2026-12-23 | A text not in git yet                         | "should approvals include a hash?"; then "yes to all three"                                          | Design 3           |
| 2026-12-23 | The net in place of `workflows.json`?         | "i am hoping approval/workflows can be modeled via petrinets, also"; then "yes to all three"         | Design 6           |

**Of the earlier answers, two wait for the net** (slice-034): the engine and its guards, and `slice pick-up`.

## Goal

```text
$ pnpm dalbo slice plan slice-040 design docs/…/slice-040/plan-draft.md --author cl-albo1
dalbo: slice-040's design written, at blob 3f9e9d5a…, not in git yet
$ pnpm dalbo slice approve slice-040 design --note "yes, approve" --author devalbo
dalbo: slice-040's design approved by devalbo, at blob 3f9e9d5a…, not in git yet
$ pnpm dalbo slices
slice-040  design approved, not started  cl-albo1  …
```

## Done when

- [ ] `slice plan` records a part's text by its hash, from a file committed or not.
- [ ] `slice approve` records an approval of that same text, and refuses: a text changed since it was recorded, naming both hashes; a part never recorded; the author's own part; a plan with no opening section.
- [ ] An approval of a text whose agreed sections have changed since says so, naming them, everywhere it's shown; a State line, a tick or a story entry changes nothing.
- [ ] One command approves a design and its contract.
- [ ] `slices` sees a slice merged into `main`, whatever branch it was started on (item 224).
- [ ] One not in git yet is listed so, till a commit has that hash.
- [ ] Both work on a slice not started.
- [ ] The same act given as an entry in a message writes the same row, and reads the same.
- [ ] `slices` says where each slice is, worked out from what's recorded, two places at once where its halves are apart; and nobody sets it.
- [ ] The docs, in the same commits: the catalog, planning.md 1.4 and 3.3, the data page, AGENTS.md's line on who runs these.

## Design and contracts

1. **One record, two ways to write it.** The rows are slice-035's `hand-off` and `sign-off`. `slice plan` writes a hand-off and `slice approve` a sign-off, each sending the message with it: to the slice's owner, or whoever `--to` names. An entry in a message writes the same row. **`planPartWritten` and `planApproved` go:** built in slice-003a2a, never written, none in the store (counted 2026-12-23).
2. **Each act names its step, and no state is added.** A step is a part and an act, and each is a transition of slice-034's net, so the net reads these rows as they are. These pairs, and no others (cl-rp1/285#1, #2); any other is refused. **A document, as a run sheet, has no step, and says so** (cl-rp1/289#3):

   | Part             | handed off by                                            | signed off by, "I read it, and it's right"   | approved by, "the next step may start"     |
   | ---------------- | -------------------------------------------------------- | -------------------------------------------- | ------------------------------------------ |
   | `design`         | the planner                                              | the plan reviewer                            | the user                                   |
   | `contract`       | the planner                                              | the plan reviewer, the builder, the verifier | the user, with the design                  |
   | `implementation` | the builder                                              | -                                            | the verification's author                  |
   | `verification`   | the verifier                                             | -                                            | the implementation's author                |
   | `build`          | the builder                                              | -                                            | -                                          |
   | `checks`         | the verifier                                             | -                                            | -                                          |
   | `joined`         | the reconciler, or the builder where there are no halves | the verifier, or the reviewer the plan names | -                                          |
   | `landing`        | -                                                        | the plan reviewer                            | the user, by running the land (slice-003c) |

   **A `landing` sign-off answers `joined`'s hand-off** (cl-rp1/289#4). Where the plan says the approval for `main` is the hand-off to the scribe, `joined` may have none, and `slices` waits for none.

   Who gives each is the process's: dalbo refuses only an author's own (Design 6). `reviewed` is no act of its own: a review ends in a sign-off, or in findings.
   - **Going back needs no act** (#3): it's worked out from a finding that blocks. Its reason says where to, and the message it names, of what.
   - **A half's hand-off is kept on the slice, not on its purpose subslice;** the part says which half. A slice with no purpose subslices has no halves, so it's never shown as waiting for one (#4).

3. **An approval is of one exact text,** by its git blob hash, with the commit too where there's one. `slice approve slice-040 design contract` approves both at once, a row and a hash each.
   - **What counts as changed is what was agreed** (#9): a plan's own State line, ticks and story are written after its approval, and would put every approval out of date. So the whole file's hash is kept, and beside it one of what was agreed: **every section but a short list that's a record of the work** (cl-rp1/289#1): what's above the first `## `, Interview, Timings, Verification record, What went differently, Closeout, Retro, Review, The story so far; ticks left out. A heading nobody thought of counts. **Only a plan has such a record:** a contract's files, a document and code count whole (cl-rp1/294#5). While that's the same, the approval stands, and `slice approve` isn't refused; when it isn't, dalbo names each section that differs.
   - **For a file not committed,** dalbo makes the hash as git would, and says "not in git yet" till some commit has it. Edited before that, the older text is gone: dalbo says that it differs, and can't show how.
4. **devalbo's approval is devalbo's own act:** the clanker gives the command, devalbo's words in `--note`, and devalbo runs it. A clanker's own is run by that clanker, signed as itself (devalbo, 2026-12-14: "Clanker runs it (Recommended)").
5. **Where a slice is, is worked out,** by one pure function from its rows and its stored state: `designing`, `design approved, not started`, `planning`, `building: the build handed off, the checks not yet`, `joined`, `being reviewed`. **Whether it's merged is asked of `main` as well as the branch it began on** (item 224). The six stored states stay, for what no act says: `backlog`, `dropped`, the landings. Where the two disagree, `slices` says both. **Which place, by which acts, and what takes it back,** is a table in the contract, "Where a slice is" (cl-rv1/376#1). **A slice with parts has devalbo's rule of 2026-12-15** (slice-003a2b's Design 11, kept only on that slice's branch, at `98a565fcc318bfad186def2537f06172fc275c12`; found by cl-rp1 and cl-rv1, msgs 298 and 377): its own place where it has moved itself, else `building` with any part under way, `parts-landed` when all have ended, not started while one waits, else `backlog`. In the contract, "A slice with parts".
6. **Each slice's workflow, from `dalbo/workflows.json`** ([workflows.amendment.md](workflows.amendment.md), 2026-12-23). **Not here:** an engine that moves a slice, its guards, and `slice pick-up`, which are the net's, slice-034's; hand-offs of a build and landing reviews (slice-003b); who may approve what (slice-002d). dalbo holds "not its author", and that a design is devalbo's to approve stays the process's (devalbo, 2026-12-14).
7. **An opening section is there** when its heading is, and what's under it isn't empty or a template's `<…>`. The same approval given twice says so and writes nothing.
8. **The tests' stand-in for git,** from slice-003a2b's plan (devalbo, 2026-12-14: "A git seam (Recommended)"): under `TEST_DALBO_STORE_DIR`, the `Code` port answers from a file in the test's folder, its branches, heads and blobs, never git. slice-003b's scenarios need it too.
9. **Refusals,** exit 2: `PART_NOT_WRITTEN`, `PART_CHANGED`, `APPROVE_OWN_PART`, `SECTION_MISSING`, `STEP_UNKNOWN`.

## Implementation steps

1. The tests' stand-in for git; then the step, its pairs, and where a slice is, a parent's too: pure functions, unit tested.
2. `slice plan`, then `slice approve`, each from its catalog entry.
3. `slices`, and what's not in git yet.
4. The docs, the timings, the hand-off.

## Validation

`pnpm check`, whole: coverage 100% from the unit tests; each command's scenarios in its `.feature`.

## Timings

`DALBO_TIMINGS=1`: each command here, and `slices` before and after, on a copy of the shared store.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-13:** The first interview, by cl-albo1 (the notes on `records`).
- **2026-12-14:** Drafted by cl-albo1, to the redesigned data and slice-003a2b's workflows; three questions for devalbo.
- **2026-12-14:** devalbo's answers: `slice plan`, approval by not its author, a clanker running its own.
- **2026-12-14:** cl-rp1's round 1 (msg 52), approved with findings; 1 to 10 answered (11 to 18, the title), devalbo's answer to its 4: "All three". 2 and 5 are findings for slice-003a2b, written there.
- **2026-12-14:** **Approved by cl-rp1** (msg 53); its three riding points in: the new guard built here, after slice-013a, Done when and Designs 2, 4 and 8 brought to 11 to 13.
- **2026-12-14:** **Approved** by devalbo, with slice-003a2b's two findings.
- **2026-12-23:** interviewed again and redesigned by cl-albo1: no engine, one record with slice-035, where a slice is worked out from its acts.
- **2026-12-23:** cl-rp1's review (msg 285), five on this one, all taken: the pairs in a table, `contract` a part, and an approval that its own State line doesn't put out of date.
- **2026-12-23:** cl-rp1's second read (msg 289), three on this one, taken; the [contract](../slice-035/contract/contract.md), one for the three slices, written.
- **2026-12-23:** the contract revised for cl-rp1/294 and cl-rv1/374. `slice approve` says `approved` alone; to sign a design off is `slice review`.
- **2026-12-23:** the contract's second reading, cl-rp1/295 and cl-rv1/376, all taken: the table of places, and an answer for each slip a person can make approving.
- **2026-12-23:** slice-003a2b's Design 11 taken whole for a slice with parts, in place of a rule of mine; a proof goes in Verification record, not under its tick.
- **2026-12-23:** cl-ops1's and cl-rp1's (msgs 287, 299): what's still to sign, and parts not ended, said beside a slice's place; how many lines of a contract differ.
- **2026-12-23:** devalbo (ask 64): "this is tracking well... i want this to be able to accommodate custom workflows via config", one config for now, holding our two sizes; and the old entries all read in. So the contract changes first: [the amendment](workflows.amendment.md).
- **2026-12-23:** devalbo: "yes, right shape". The contract has workflows from a file in it now, the four's 27 findings taken.
- **2026-12-23:** **all four approve the contract with the workflows in it:** cl-vk7 (msg 335), cl-ops1 (290), cl-rv1 (383), cl-rp1 (304).
- **2026-12-23:** **approved by devalbo, the design and the contract** (ask 64), of the four things walked through: "1 - yes, this is fine, but i'm also going to be OK to have you run the command on my behalf eventually; 2 - yes, and if workflow isn't supplied, it'd be good to (hopefully leverage Optique for this) ask me to pick one from a CLI menu; 3 - ok; 4 - yes".
- **Later, not in this slice:** a clanker running `slice approve` on devalbo's behalf ("eventually"). The row would have to say both, whose approval it is and who ran it, and AGENTS.md's "The maintainer runs every dalbo write" would change with it.
- **2026-12-23:** **at its build,** `APPROVED` comes out of slice-039's list of what isn't built, and the tests tagged `not-built:slice-002c` lose the tag.
- **Next:** it starts after slice-035.
