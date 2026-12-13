# Planning a slice

From a slice taken off the backlog to a plan approved whole, ready to build: its design first,
then its implementation and its verification, written apart and at once, then brought together
(devalbo, 2026-12-12: "i guess with independent implementation and verification, each of those
sets of changes could be done on their own branches"; then "we should define process first, then
refer clankers to it, then integrate it into dev process rather than ad hoc"). By kind of work,
never by clanker ([processes](README.md)). **By hand,** with `slice start`, built, for the
branches.

A plan has three parts ([concepts: plan, and its parts](../concepts.md#plan-and-its-parts)), **one
file each** (formats.md's answer 3, "One file per part", each approved by its own blob; devalbo,
2026-12-12: "i'm good with different subplan files"), from the templates in
`docs/dalbo/system-of-record/templates/`: its **design** (Goal, Done when, Design and contracts),
its **implementation** (the steps that build it), and its **verification** (what shows it holds),
in `docs/dalbo/system-of-record/slices/<slice>/` as `design.md`, `implementation.md`,
`verification.md`. Each has one writer; the maintainer approves the design before the other two
are written. A slice planned before this, with one plan file (slice-003a1), keeps its design and
story there and takes the other two as files of their own.

## 1. The design

1. **Started.** The maintainer starts the slice (`slice start`), its branch made onto its parent's;
   the plan written there from the template.
2. **Interviewed and designed** by the planner, on the slice's branch: every answer that decides it
   a row in its Interview, quoted and dated; the concept sweep run
   ([reviews](reviews.md#before-its-asked)).
3. **Reviewed:** the design alone, by the plan reviewer, then as the maintainer wishes, a fresh
   reader walking the maintainer through it ([reviews](reviews.md)).
4. **Approved** by the maintainer: the design, quoted in the plan's State line. From here it changes
   only by amendments agreed with the maintainer.

## 2. The implementation and the verification, apart and at once

**Why apart:** a verification written from the implementation checks what the builder chose to
build; one written from the design alone checks what was asked for, so a step that misses a
done-when line is found, not designed away ([principles: susfactor](../principles.md#susfactor);
the one relation, not the author validates the author). **Why at once:** neither waits on the
other.

1. **Two purpose subslices, onto the slice's branch** ([concepts: subslice](../concepts.md#subslice)),
   each its own branch, one writer, one file:
   - **`<slice>.implementation`,** owned by the builder: `implementation.md`, its steps, Timings,
     and what the design left to the builder to design (said what was chosen, and why).
   - **`<slice>.verification`,** owned by the verifier: `verification.md`, a step per done-when
     line, what each shows, the scenarios' tags. From the template's version 6 (devalbo, 2026-12-13): the existing
     tests read for what they already cover; integration weighed, the store and the system as they
     run; e2e weighed, several commands to an objective; and no check of the implementation's shape,
     only what's seen from outside, as good Gherkin says it. Property weighed with them (version 7).
     **Its integration, e2e and property tests are the verifier's to build** (devalbo, 2026-12-13:
     "the integration tests and e2e tests, and property tests... will ideally all be written in the
     implementation branch/effort"; then "rv1 should build the checks, shouldn't they?"): during the
     build, on the verification branch, from the slice's branch, merged in as each is ready, failing
     until the code they check is there. The unit tests are the builder's, with its code.

   Each writes its own file only: the slice's plan, its story and its State line, are the
   planner's, written as each part merges and through the reconciliation (cl-rp1's finding 2 on
   this process: a story entry on each side conflicts; the plan is the planner's file, never the
   scribe's). Either may be split, its owner proposing and the maintainer approving, each piece the
   same purpose. **By hand until 003a2:** the maintainer makes the two branches from the slice's
   branch head, named as their ids, with no slice facts, and logs each in `by-hand.md` with what
   its recording will need: id, parent, branch, base commit, owner. **At 003a2's release** the
   maintainer records each from that line (devalbo, 2026-12-12: "At the release"), as formats.md's
   answer 16 does for slices started before the workflows.

2. **The verifier reads neither the implementation nor any message about it** until both are
   merged (devalbo, 2026-12-12: "Rule + no redo"): its verification is written from the approved
   design and the code as it is, and a matter of the implementation goes to the builder alone. The
   builder may read the verification as it's written.
3. **Each part handed off** when written: committed, the format check passed, the maintainer told,
   naming the commit ([messages](messages.md)). **The verification first, or at once:** its
   hand-off commit is what shows, later, that it was written before the implementation was read.

## 3. Brought together

**Amended, 2026-12-13: a third purpose subslice, `<slice>.reconciliation`, owned by the planner**
(devalbo: "maybe there should be a slice purpose integration to bring together the implementation and verification branches (or maybe you can suggest better name than integration)"; the name, "reconciliation"; then "this can be the branch that gets integrated
into parent, also"). Its branch is made from the slice's branch once both parts are handed off; both
parts are merged into it, the verification first, so the order is in its history; the reconciliation's
file, `reconciliation.md`, and any fix made at 3.2 are committed there by the planner; the crossed
approval is given at its head; and it alone is merged into the slice's branch, once. So below, "the
slice's branch" in 1 is the reconciliation's branch, and 3.3 ends with that merge. First for
slice-003a2c.

1. **Merged** by the maintainer, each into the slice's branch, as a docs-only merge: the format check
   on the files it changes, no candidate and no full check (devalbo, 2026-12-12: "Format check
   only"; [merging](merging.md) asks more of a branch with code). **The order checked** (devalbo:
   "Order + mark"): whoever merges confirms the verification's hand-off commit came before the
   implementation was merged, and records it in the slice's `landing.md`, with the two commits;
   the planner carries it into the slice's story. **Once both are handed off, the reconciliation
   may begin before the merges** (devalbo, 2026-12-12: "Allow, and amend 3.1", for slice-003a1, the
   first): the order the merges show is shown by the hand-offs, and the merges change neither
   file.
2. **Reconciled, the planner running point** (devalbo, 2026-12-12: "there should be a little bit of
   ceremony bring the implementation and verification branches together and some clanker should
   run point to work through back and forth in case of mismatches in expectations"; then "yes,
   planner acts as reconciler"). The planner wrote the design, so what it meant is the planner's
   to say; it wrote neither part. **It isn't impartial** (cl-rp1's msg 22, 1): explaining the design
   is its author reading its own work. What holds it is that both parts' writers must say settled,
   and two rounds unsettled go to the maintainer. By hand until `dalbo
   reconcile` ([concepts: reconciliation](../concepts.md#reconciliation)):
   1. **The table:** `reconciliation.md` in the slice's folder, a row per done-when line: the
      implementation step that builds it, the verification step that proves it, and **match**,
      **gap** (one is missing) or **mismatch** (the two read the line differently).
   2. **A gap** goes to the part's writer, who adds the step; **a gap in the design itself**, a
      done-when line neither part can build or prove, goes to the maintainer as a design question
      (cl-rp1's msg 22, 4). **A mismatch** is a thread: in
      rounds through the maintainer, each side saying what it reads the line as, the planner what
      the design meant, until both say settled. A fix made here is marked "made at 3.2, after
      reading the other part". **This is the trial of the planning** (devalbo: "reconciliation will be where the real trial of
      how well the planning was done/contracts were specified"): the two parts, written apart, agree as
      far as the design's contracts were specified, and every gap and mismatch is a place they weren't.
      "What it took" names, for each, the contract it shows was underspecified and what the design
      should have said, for the next design to learn from. **A mismatch about how something behaves is tried, not read** (devalbo, 2026-12-13, asked
      whether a reconciliation runs tests: "yes, add it"): when the two parts disagree on what code,
      a library or a store does, rather than on what the design means, the planner settles it by
      running it, on scratch stores and copies, never the shared store, and the reconciliation records
      what was run and what came back. Reconciliation runs no tests otherwise: there's no code yet, and
      the build's red runs and the sign-off's are where they're run. **A settled mismatch is written into the design** (cl-rp1's msg 22,
      2): a dated clarification by the planner, beside the line it clarifies, linked to its row,
      so a later reader of the design meets it; a change of meaning is an amendment, quoted.
   3. **Two rounds unsettled** goes to the maintainer as a design question; the answer is an
      amendment to the design, quoted, and both parts follow it.
   4. **What it took,** kept at the table's end, every time (devalbo: "we should keep notes about
      what it takes to get reconciliation complete (best case is everything works with no
      issue)"): the rows matched first time, the gaps and mismatches, the rounds each took, any
      design amendment, and the time from the second hand-off to the last row matched (cl-rp1's
      msg 22, 3: the merges may come after). A
      reconciliation with nothing to do says so: that's the best case, and the count of them is
      how the process is judged.
   5. **Done** when every row matches; the planner says so to the maintainer.
3. **Approved, each by the other's author** (formats.md's `each-plan-approved-by-the-others-author`;
   devalbo, 2026-12-12: "i'm ok with builder approving validation and vice versa"): the verifier
   approves the implementation, the builder the verification; the maintainer may too. Recorded in
   the slice's story and State line, by the planner. Then the build starts, on the slice's branch,
   by the builder. **Where the branch is in the builder's worktree,** the planner writes its entries
   in a file of its own in the slice's folder on `records`, and the builder commits them verbatim,
   `plan: <planner>'s entries` (devalbo, 2026-12-12, slice-003a1's: "cl-vk7 commits my text"): a
   branch is checked out in one place.

## Exceptions

A slice too small for two subslices: the maintainer's call, recorded in the plan's story, with the
verifier still writing its verification before reading the implementation. **Open:** what counts as too
small.

## Smells

A verifier whose verification was written after reading the implementation, or a message about it:
**anchored validation**, a [process smell](../concepts.md#smell-and-its-types). Silent: git doesn't
record what anyone reads, so it's shown by order (3.1), declared by the verifier, and named in the
review, back to step 2.2. First seen in this process's own first use: cl-albo1's msg 79 told the
verifier the builder's first step (cl-rp1's finding 3).
