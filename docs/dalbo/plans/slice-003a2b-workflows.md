# slice-003a2b: the workflows: dalbo/workflows.json, states read from it, moves checked

Branch `slice-003a2b-workflows`. Onto slice-003a2's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `dalbo/workflows.json`; `packages/dalbo`: facts (the workflows file's schema, `sliceUpdate`'s state, the six-state table gone), then the ports (a file read at a branch or a blob), then commands (`slice set`, `slice start`, `slices`), then the CLI's usage and colors; `docs/dalbo/slice-lifecycle.md`; `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-13** ("yes"), after cl-rp1's two rounds and an interview
on it. This is its design and contracts; cl-vk7 writes its implementation and
cl-rv1 its verification, apart, once it's approved. Built last of slice-003a2's three.

## Why this slice

dalbo's states are six words fixed in its code, and any of them is set by hand, so the record says
`building` from a slice's first step to its landing. formats.md (approved by devalbo at `bfeee85`)
designs a repo's own states and moves in one file, `dalbo/workflows.json`, and this repo's is
written, but nothing reads it. This slice has dalbo read it: a slice's states are the file's, a move
it doesn't have is refused, and a slice records which workflow it follows. The guards that check a
move's conditions come after, in slice-002c; until then each is said, for a person to check.

**Amended, 2026-12-13** (devalbo: "yes, approve the new facts and the renames"): two states are renamed throughout, and this slice renames them in
`dalbo/workflows.json`, formats.md's copy of it and the lifecycle: `handed-off-awaiting-review` is
`merge-requested-awaiting-review`, and `handed-off-awaiting-candidate` `merge-reviewed-awaiting-candidate`.

## Interview

The answers that decide the rest are in slice-003a2's plan and formats.md's.

| When       | Asked                                                                                               | Answered, in their words                                                                                               | Leads to                                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-12 | A move the file doesn't have                                                                        | "Refuse it"                                                                                                            | carried from slice-003a2: refused, naming the moves it allows (Design 4).                                                     |
| 2026-12-12 | The lifecycle doc, held to `SLICE_MOVES`                                                            | "003a2b"                                                                                                               | carried from slice-003a2: redrawn from the file here (Design 8).                                                              |
| 2026-12-13 | `building` straight to landed, until the commands between are built?                                | "No, every step"                                                                                                       | The file has no such move: a landing by hand is hand-off, review, candidate, landed, a `slice set` each (Design 4).           |
| 2026-12-13 | How does `slice start` know the workflow?                                                           | "--workflow, required (Recommended)"                                                                                   | Left out, refused, naming the file's workflows (Design 5).                                                                    |
| 2026-12-13 | Landing from before `building`, warned, as formats.md's 20 keeps it?                                | "let's be strict and see if that causes problems"                                                                      | No such move in the file (Design 2); formats.md 20 amended. If it causes problems, a move is added to the file, not to dalbo. |
| 2026-12-13 | SQLite's `slice_update` refuses the new states: make that table again in the one migration?         | "while developing, it's OK to use old data to rebuild so facts are equivalent"                                         | Made again by slice-003a2a's migration, its facts the same (Design 3); slice-003a2's Design 5 amended.                        |
| 2026-12-13 | (cl-rp1's finding 2) Out of `dropped` to any state skips every guard: where may a dropped slice go? | "it's fine for dropped slice to go back to backlog or ordered-not-started and have to be moved along to desired state" | Two moves out of `dropped`, warned; formats.md 20 amended (Design 2).                                                         |
| 2026-12-13 | (cl-rp1's finding 3) `slice start` puts a slice whose design is approved in `designing`?            | "Expected, one set after (Recommended)"                                                                                | A `slice set` after, naming the check by hand, until `slice approve` (Design 5).                                              |
| 2026-12-13 | (cl-rp1's finding 1) A purpose subslice's way to an end                                             | "why can't it be started? it starts when planning starts, doesn't it?"; then "yes"                                     | A `purpose` workflow, started by `slice start`, ending `landed-on-parent` (Design 2).                                         |
| 2026-12-13 | Moves whose command isn't built yet?                                                                | "slice set, with a reminder (Recommended)"                                                                             | `slice set` makes them, naming the command and the checks to do by hand (Design 4).                                           |
| 2026-12-13 | The file changes while a slice is under way?                                                        | "Keep their version (Recommended)"                                                                                     | A slice keeps the file's version from its start; a deliberate move with a reason (Designs 5, 6).                              |
| 2026-12-13 | Started slices at the release?                                                                      | "Count first, then run (Recommended)"                                                                                  | The commands listed with a total before any is run (Design 9).                                                                |
| 2026-12-13 | A repo with no file of its own?                                                                     | "Always its own file"                                                                                                  | `dalbo init` writes it from the default; none on `main` refused (Design 6).                                                   |

## Goal

- `pnpm dalbo slice set <slice> --state <state>` takes the states `dalbo/workflows.json` defines, and
  refuses a move the file doesn't have, naming the ones it does.
- `pnpm dalbo slice start <slice> --workflow three-part …` records the workflow the slice follows, at
  the file's version then, and puts it in that workflow's first state.
- Every slice already recorded reads as it did, `planned` shown as `ordered-not-started`, nothing
  rewritten.
- The lifecycle's chart is drawn from the file.

## Done when

- [ ] `dalbo/workflows.json` has every move formats.md left to this plan, and the `purpose` workflow (Design 2), and dalbo's parse of it, each refusal in Design 1 seen once: tests.
- [ ] From every state but a final one, every workflow has a way to a final one: a test over the file (Design 2).
- [ ] A parent's state computed from its subslices, in Design 11's order, shown as computed and never written: a unit test of each rule, and a scenario of `slices` (Design 11, amended 2026-12-15).
- [ ] Every move in the file made by `slice set` or `slice start`, as Design 4 says who makes it, and every pair of states with no move refused, naming the moves there are: a test over the whole file, and a scenario of each kind.
- [ ] A move whose command isn't built is made by `slice set`, saying the command and the guards to check by hand: a scenario (Design 4).
- [ ] Each of version 1's states, stored, read as Design 3 says, in `slices`, `slice set` and `slice start`; a state the slice's file doesn't have said in words: tests, and a scenario for `planned`.
- [ ] `slice start` refused with no `--workflow`, and with one the file hasn't; with one, `sliceStarted`, `sliceWorkflow` and the state written in one write, the same start run again finishing it: scenarios (Design 5).
- [ ] `slice set --workflow` on a slice started before the workflows, and again with a note, held to the new version: scenarios (Design 5).
- [ ] A slice held to the file as it was at its start, after `main`'s has changed: a test with the two files (Design 6).
- [ ] `dalbo init` writes the file from the default into a repo with none, and never over one; a repo with none on `main` refused, naming `dalbo init`; the default the same as this repo's, byte for byte: tests (Design 6).
- [ ] The lifecycle's chart, and formats.md's embedded copy, each failing a test when they differ from the file (Design 8).
- [ ] `SLICE_STATES`, `SLICE_MOVES`, `SMELLY_MOVES` and what reads them gone from `src/`.
- [ ] The guide's catalog and concepts say what's built (on `records`).
- [ ] The timings below measured, before and after.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.
- [ ] **The command catalog and the docs brought up to date,** in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): each command this slice adds or changes, in `docs/guide/commands.md` as built; the data pages, README, features and processes with it.

## Design and contracts

1. **The file's schema,** `workflowsSchema`: zod, strict, its types inferred, as formats.md's
   "Workflows" has the fields; parsed each time it's read, and never used unparsed. Its JSON Schema
   beside the facts' (slice-003a2a's 7). Beyond the fields, refused in words naming the place:
   - a state, workflow or part given twice; a move naming a state, or a workflow, the file hasn't;
   - a move out of a `final` state with no `a-smelly-move` warning (formats.md 20);
   - a workflow whose `start` isn't where its own `slice start` move goes;
   - a guard that's neither one of dalbo's names nor `repo:<name>`; a `repo:` one with no
     `guardModule`;
   - a state no move reaches and `added` doesn't name;
   - two moves by one command from one state whose guards could both pass: warned (formats.md; cl-rp1's
     5), the file's own check, since it reads only the file.

   `WORKFLOWS_INVALID`, exit 2, from any command that reads it; `slices` too, since its states are the
   file's.

2. **What's added to the file,** from formats.md's "Not yet in the file above":
   - `a-review-asked` on the move into `merge-requested-awaiting-review`; the move with none asked,
     `building` and `reworking-after-review` to `merge-reviewed-awaiting-candidate` by `dalbo handoff`,
     with `check-passed-at-head`, `has-parent` and `no-review-asked`; `has-no-parent` on
     `in-candidate-being-checked` to `landed-on-main`.
   - **Out of `dropped`, two moves,** to `backlog` and to `ordered-not-started`, by `slice set`, warned
     `a-smelly-move`, with no workflow (devalbo, 2026-12-13: "it's fine for dropped slice to go back to
     backlog or ordered-not-started and have to be moved along to desired state"; cl-rp1's finding 2:
     a move to any state skipped every guard). From there it goes through the file's moves like any
     slice; formats.md 20 amended to say so.
   - **A third workflow, `purpose`,** for a purpose subslice (cl-rp1's finding 1: it had no move on;
     devalbo: "it starts when planning starts", then "yes"). Its parts none, as it writes one of its
     parent's. Its moves, as the file holds them (cl-rp1's B):

     | From                                 | To                                | By              | Workflow  | Guards                                                      |
     | ------------------------------------ | --------------------------------- | --------------- | --------- | ----------------------------------------------------------- |
     | `ordered-not-started`                | `building`                        | `slice start`   | `purpose` | `is-purpose`                                                |
     | `building`, `reworking-after-review` | `merge-requested-awaiting-review` | `dalbo handoff` | `purpose` | `a-review-asked`                                            |
     | `merge-requested-awaiting-review`    | `reworking-after-review`          | `dalbo review`  | `purpose` | `a-review-asks-changes`                                     |
     | `merge-requested-awaiting-review`    | `landed-on-parent`                | `slice set`     | `purpose` | `every-review-approves-at-head`, `has-parent`, `is-purpose` |

     **"When it's merged" is its part merged into its parent's branch,** or, for an implementation and a
     verification since 2026-12-13, into the reconciliation's branch, which is then merged into the parent
     (`planning.md` 3, amended); docs only (`planning.md` 3.1),
     after the crossed approval; the move is `slice set`'s until a command makes the merge. **A purpose
     subslice takes no other move:** the moves with no workflow it could otherwise take gain `not-purpose`:
     the hand-off with no review asked, every candidate move, and (**clarified, 2026-12-13**, cl-rp1's
     D) `dalbo handoff` into `merge-requested-awaiting-review`, `dalbo review` into `reworking-after-review`
     and into `merge-reviewed-awaiting-candidate`, which its own moves duplicate or it mustn't take, so no
     two of one command's moves pass at once (`MOVES_AMBIGUOUS`), so it can't land without its
     part reviewed, nor go through a candidate. `is-purpose` and `not-purpose` need only the slice's
     id, so dalbo checks them here, as `has-parent`.
     **The test over the file** (cl-rp1's A): from every state but a final one and `dropped`, every
     workflow has a way to a landed state, `dropped` left out, since every state reaches it and the
     test would pass a slice with no other move.

   - **Not added: landing from before `building`** (devalbo: "let's be strict and see if that causes
     problems"), nor from `building` ("No, every step"). So `a-smelly-move` is only on the moves out of
     `dropped`.
   - `every-review-approves-at-head`'s reading into a parent, a new head while awaiting review, and
     `MOVES_AMBIGUOUS` are the guards' and the hand-off's: slice-002c and slice-003b, not the file's.

3. **A state is a `StateName`.** `sliceUpdate.state` takes any well-formed name; the file judges a new
   move only, never a stored fact (slice-003a2's 10). Version 1's `planned` is read as
   `ordered-not-started` wherever a state is read, shown so, and never written again; `--state
   planned` is refused, giving the new name. A stored state the slice's file hasn't is shown as it is,
   and no move is made from it: refused in words, naming the file.
   **The store takes it** by slice-003a2a's migration (devalbo: "it's OK to use old data to rebuild so facts are equivalent"): version 1's CHECK naming the
   six states becomes the one every text column has.

4. **`slice set --state`,** judged by the slice's file (6):
   - **A move is the file's,** from the state it's in, with `workflow` null or the slice's own. The
     state it's in already passes, writing nothing, as now.
   - **Who makes it: the move's `by`.** `slice set` makes its own. A move whose command dalbo has is
     that command's: refused, giving it. **A move whose command isn't built yet is made by `slice
     set`** (formats.md, "Until a command exists"), which names the command and the guards nothing has
     checked:

     ```text
     $ pnpm dalbo slice set slice-003a2 --state merge-requested-awaiting-review --author devalbo
     dalbo: slice-003a2 set … to sqlite and evolu
     dalbo: dalbo handoff will make this move when it's built; until then, check by hand: check-passed-at-head, a-review-asked
     ```

     Which commands are built is one list in dalbo, `slice set` and `slice start` in this slice; the
     slice that builds a command adds it, and `slice set` stops making its moves.

   - **Checked here already:** `has-parent` and `has-no-parent`, which need only the slice's id, and
     which dalbo checks for `landed-on-parent` today. Not said as by hand.
   - **Started after its design is approved,** a three-part slice is put in `designing` and moved on
     by a `slice set`, which names `design-approved-at-its-blob` to check by hand; `slice approve` does
     it from slice-002c (devalbo: "Expected, one set after"; cl-rp1's finding 3).
   - **`slice start` from a state its moves don't leave,** `backlog` among them, is refused, naming
     `slice set <slice> --state ordered-not-started` (cl-rp1's 4).
   - **No state yet** (a slice just added): it can be set to any of the file's `added`, or make any
     move one of those makes. Not any state, as at version 1.
   - **A move the file hasn't:**

     ```text
     dalbo: SLICE_MOVE_INVALID: slice-003a2 can't move from building to landed-on-parent
       from building: merge-requested-awaiting-review, merge-reviewed-awaiting-candidate, dropped
     ```

   - **A move of one workflow, on a slice that records none,** is refused, giving `slice set
     --workflow` (5).
   - A landing by hand is then four moves (devalbo: "No, every step"): handed off, reviewed, in a
     candidate, landed; into a parent with no review asked, three.

5. **The workflow recorded.**
   - **`slice start --workflow <name>`, required** (devalbo). `sliceStarted`, `sliceWorkflow` (the
     workflow, the file's blob, its `guardModule`'s blob or null) and a `sliceUpdate` to the workflow's
     `start` are one write. Every start writes the state, where version 1's wrote `planned` only for a
     slice with none. **The move is said in what it prints** (amended 2026-12-15, devalbo, taking slice-003a3's retro
     proposal 1, "`slice start` sets building itself": "yes, this is fine as long as transition is noted in command
     output"), as a line of its own after the start's: `dalbo: slice-017 moved from ordered-not-started to designing, its
     workflow's start`. Left out:

     ```text
     dalbo: WORKFLOW_REQUIRED: slice-003b has no workflow to start on
       give --workflow three-part or --workflow small
     ```

   - **A start run again** matches the workflow too. One of version 1's, held with no workflow, is
     finished as it was, its facts and no more.
   - **`slice set <slice> --workflow <name>`** records it for a slice started before the workflows
     (formats.md 16), one command each at the release. Once one is recorded, another needs `--note`,
     the reason, and holds the slice to `main`'s file now (formats.md 24). On a slice not started:
     refused, since `slice start` gives it. That only a person may is slice-002d's to check.
   - **A slice started at version 1 and still `planned`** reads as `ordered-not-started`, and the only
     moves on are `slice start`'s, which can't run twice. So `slice set` makes them for a slice
     that's started: once its workflow is recorded, to the workflow's `start`.

6. **Which file judges.** A started slice's: the file at the blob its latest `sliceWorkflow` names, and
   so to its end, whatever `main` does after. A slice not started, or with none recorded: `main`'s
   file now. Never the working copy's, so a branch that changes the file isn't judged by it until it
   lands.
   - The `Code` port gains a file's text and blob on a branch, and a blob's text; git is its
     implementer, and the tests' fake holds files by branch.
   - **A blob is read once a command,** kept by its hash for the command's life (cl-rp1's 7); the
     Timings show whether more is wanted.
   - **A repo always has its own file** (devalbo, 2026-12-13: "Always its own file"), so a slice's blob
     is always in the repo's git and dalbo keeps no history of defaults. `dalbo init` (slice-003a2c's)
     writes `dalbo/workflows.json` into the working copy from the default dalbo ships, a copy of this
     repo's kept equal by a test, when the repo has none, and says to commit it; it never overwrites
     one. A command that reads the file, finding none on `main`, is refused (`WORKFLOWS_MISSING`),
     naming `dalbo init`.

7. **`slices`.** `--state` takes the file's states, and `ordered-not-started` finds version 1's
   `planned`. A slice in a `final` state is ended: its branch isn't looked at. Advice that names a
   command (a branch merged and the slice not set landed) gives the next move, not the landing. Colors:
   the six keep theirs, `planned`'s going to `ordered-not-started`; `merge-…` and `in-candidate…` as
   `building`; any other state plain.

8. **The charts drawn from the file** (backlog item 39, taken in). A package script writes the
   lifecycle's chart from `dalbo/workflows.json`, every move, its command and its guards; its test fails
   when they differ, in place of the one held to `SLICE_MOVES`. formats.md's embedded copy is held to
   the file by the same test. The lifecycle's superseded parts (`approved`, roles) go.

9. **At the release, for each slice already started** (slice-003a2's 6), cl-albo1's commands for
   devalbo: `slice set <slice> --workflow <name>`, then the moves to where it really is. Every step
   being its own command, the slices that land before the release are landed at version 1, and cl-albo1
   lists the rest with their commands and a total before any is run (devalbo: "Count first, then
   run"); devalbo then says whether any stay where they read.

10. **Not here:** the guards (slice-002c), a repo's `guardModule` run (002c), the commands the moves
    name, and who may make a move. **No dependency added or upgraded.**

11. **A parent's state is computed from its subslices** (amended 2026-12-15, devalbo, of slice-002 shown `building` with
    nothing of it in work: "it should probably be computed from subslice status... what would that look like?", then "yes,
    add as amendment"). Moves stay recorded, each a slice's own; what follows from them is computed, never stored:
    - **A slice with subslices** shows, in this order:
      1. **its own state,** when it has made a move of its own past its workflow's `start`, or is in a `final` state, or
         in `backlog`: its own hand-off, landing, drop or parking (slice-003a3 is `landed-on-main` by its own landing,
         whatever its halves recorded);
      2. else **`building`** when any subslice is in a state that's neither in the file's `added` nor `final`;
      3. else **`parts-landed`** when every subslice is in a `final` state and one at least landed: ready to hand off. It's
         a computed word, not one of the file's states, so no move goes to or from it;
      4. else **`ordered-not-started`** when any subslice is in it, or has no state;
      5. else **`backlog`**: every subslice parked or dropped.
    - **A subslice of a parent in a `final` state,** with no `final` state of its own, is shown landed or dropped with its
      parent, said so.
    - **Shown as computed** wherever it's shown (`slices`, the pages, `status`), `building (from its parts)`, so it's never
      read as a move someone made, and never written as a fact; `slice set --state` on a parent judges a move from its
      own recorded state, as 4 has it.
    - **Why:** the recorded state of a parent goes stale as its parts move, and no one sets it (slice-002 `building`,
      slice-003 `building`, slice-012 with none, at 2026-12-15). Computed, `status` (item 101, the first view) reads it
      right with nothing to keep. A leaf's own start already writes its workflow's `start` (5), so a leaf isn't left
      unstarted.
    - **In the tests:** a pure function over a parent's recorded state and its subslices' states, against the file, each
      rule and its order a unit test; a scenario of `slices` showing a parent computed.

**Brought to the redesigned data, 2026-12-14,** by cl-albo1, a clarification, no meaning changed: the data devalbo approved on 2026-12-13 (`docs/guide/data/` on `records`) renamed the rows this design names, and replaces formats.md where they differ. Read: `sliceUpdate`'s state as `sliceStateSet` (`stateName`, with `stateReason` and `atCommit`), its owner as `sliceOwnerSet`; `sliceStarted` as `sliceStartedOnBranch`; `sliceWorkflow` as `sliceWorkflowSet`; "formats.md" as the data pages, and formats.md's numbered points where the pages are silent. A command that sets a state and an owner writes both rows, all or none, as slice-003a2a builds it. The workflows file itself is this design's, as it was.

**Found by slice-002c's design review, 2026-12-14** (cl-rp1, its round 1, 2 and 5; slice-002c's Designs 12 and 14), approved by devalbo with slice-002c's, 2026-12-14 ("Approve (Recommended)"):

- **The move back on a changed part is `by: "slice plan"`,** not "a plan part set", which no command is; and a move from `planning-build-and-verification` to `designing`, `by: "slice plan"`, guard `the-design-changed-since-approval`, added to the file.
- **Design 4's refusal of `slice set` for a move whose command is built** has one exception: a move with a guard dalbo has no function for, made by `slice set` with `--note` naming the guard checked by hand.

## Implementation steps

cl-vk7's, in `implementation.md` on `slice-003a2b.implementation`, brought in when both parts are
reconciled.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

cl-rv1's, in `verification.md` on `slice-003a2b.verification`, written without reading the
implementation, and brought in with it.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"), in a store of its own (`DALBO_STORE_DIR`), never the shared one.

## Timings

From dalbo's own timings (`DALBO_TIMINGS=1`), before and after, on a copy of the shared store:
`slice set`, `slice start` and `slices`, for the file read from git (a blob for each version the
listed slices are held to); and `pnpm check` whole.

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

Dated entries; resume from the last.

- **2026-12-13:** Drafted by cl-albo1 (devalbo: "draft design for 03a2b"), from slice-003a2's plan,
  formats.md and the code at slice-003a1's `fa0ab41`. Found while drafting: SQLite's table refuses the
  new states (3); a slice started at version 1 would have no move on (5); a repo on the shipped
  default records a blob its git doesn't have (6); "No, every step" leaves landing from before
  `building` easier than landing (2).
- **2026-12-13:** devalbo on both: strict, and the table made again with the facts equivalent.
- **2026-12-13:** cl-rp1's review, round 1 (msgs 27 and 28): approved, with findings, another look
  asked at 1 and 2. 2 settled by devalbo (out of `dropped` to two states); 3 to 7 taken. 1, a purpose subslice with no move on: a `purpose` workflow (devalbo, "yes")
- **2026-12-13:** cl-rp1's other look (msg 29): approved, once A and B are written in; written in: the
  `purpose` workflow's moves as the file holds them, `not-purpose` on the rest, the test leaving
  `dropped` out.
- **2026-12-13:** devalbo's interview on it, by cl-albo1: unbuilt moves by `slice set` with a reminder; a
  slice kept to its file's version; the release counted first; a repo always has its own file.
- **2026-12-13:** **Approved** by devalbo ("yes").
- **2026-12-14:** Brought to slice-003a2a's redesigned data, its rows' new names (a clarification); the catalog and docs line added.
- **2026-12-14:** Two findings from slice-002c's design review approved by devalbo with it: the move back by `slice plan`, and `slice set --note` for a guard dalbo can't judge.
- **2026-12-14:** **Planned ahead** (devalbo: "if clankers have availability, it's good for them to work ahead of slices"): its plans written while slice-003a2a lands, the build after it. The slice owner's docs sweep: no `notes.md` of its own or its parent's on it; from slice-003a2a's build, read against this design: its kinds already hold `sliceStateSet` and `sliceWorkflowSet`, so this slice writes them, never defines them; `slice set --note` alone is refused `NOTHING_TO_SET`, a note going with a state or an owner, which this design's note naming a guard checked by hand already does, with a move; a purpose subslice's branch there already is switched to. Nothing in the design changes.
- **2026-12-14:** Started by devalbo from `d86e797`, before slice-003a2a landed on the parent (merged in after); assigned to cl-vk7. Asked by cl-vk7 (msg 70) and cl-rv1 (msg 72), settled by the slice owner (msgs 228, 229), as clarifications:
  - **The file with no git** (cl-vk7's 1, cl-rv1's Q1): under `TEST_DALBO_STORE_DIR`, the working copy's `dalbo/workflows.json` stands for `main`'s (cl-rv1's review of the implementation, 1), its blob worked out as git's is, by Web Crypto; a stored blob read only when it's that one. Outside the tests, git, as 6 says. So the `slice set` scenarios run, not `@e2e`.
  - **A purpose subslice's start** (cl-vk7's 2, cl-rv1's Q2): `--workflow` required, as 5 has it (devalbo); `purpose` is the only one a purpose subslice takes, any other refused naming it, and `purpose` is refused on any other slice (`is-purpose`).
  - **`slices --state planned`** (Q3): refused, giving `ordered-not-started`, as 3 and 7 have it for every `--state`.
  - **The move back `by: "slice plan"`** (Q4): made by `slice set` until `slice plan` is built, naming it and `the-design-changed-since-approval` to check by hand, as 4 has every move whose command isn't built.
- **2026-12-14:** Its branch made at `a00ea54`, the parent merged in at `a68b959`. The verification handed off at `4c346a4` (cl-rv1 msg 73), the implementation at `4a8bfc3` (cl-vk7 msg 71), each written from the design alone, the verification committed before cl-rv1 read the implementation.
- **2026-12-14:** **Amended, a git seam for the tests** (devalbo, asked after cl-vk7's review of the verification, 1 and 2: "A git seam (Recommended)", over a facts-import helper or a slice of its own; principles, "Hard to test is a design fault"): under `TEST_DALBO_STORE_DIR`, the `Code` port answers from a file in the test folder, its branches, their heads, what's landed and the blobs, never git, as the working copy's `dalbo/workflows.json` stands for `main`'s. A scenario reaches each state through `slice start` and `slice set`, as a user does, never by writing facts around them; the start scenarios skipped for asking git come back. Where the file lives and its form are the builder's, shaped with the verifier.
- **2026-12-15:** **Amended by devalbo:** a parent's state computed from its subslices (Design 11; "yes, add as amendment"). Both plans take it in before the build: cl-vk7's part and cl-rv1's checks (cl-albo1 msg 336).
- **2026-12-15:** **Amended by devalbo:** `slice start`'s move to its workflow's `start` said in its output (Design 5; slice-003a3's retro, proposal 1).
- **Next:** each plan approved by the other's author; cl-albo1 reconciles; built after slice-003a2a reaches `main`.
