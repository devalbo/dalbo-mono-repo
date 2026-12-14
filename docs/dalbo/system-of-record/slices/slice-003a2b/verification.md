# slice-003a2b's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the design alone: the plan on this branch, `docs/dalbo/plans/slice-003a2b-workflows.md` at `a00ea54`
(approved by devalbo 2026-12-13, with 2026-12-14's clarification and slice-002c's two findings), and the four
questions below as cl-albo1 settled them (msg 229), written in the design's story on `records`
(`slices/slice-003a2b/plan-draft.md`) after `a00ea54`. Asked in cl-albo1's msg 227. Where a check names a
file, the code is this branch's at `a68b959`, slice-003a2a merged in (`0c28396`), the code I signed off at
`8e269d8`. Written ahead, while slice-003a2a landed (devalbo: "if clankers have availability, it's good for
them to work ahead of slices"); cl-vk7's implementation not read.

## The tests already in the area, read

Searched at `8e269d8` for `SLICE_STATES`, `SLICE_MOVES`, `SMELLY_MOVES`, `sliceStateSchema`, the six
states by name, `slice-lifecycle` and `workflows.json`: 30 test files and 4 features.

- **Replaced:**
  - `tests/unit/docs/sliceLifecycle.test.ts`: holds the lifecycle's diagram to `SLICE_MOVES`. Its place is
    taken by the chart drawn from the file and held to it, formats.md's copy too (Design 8). The builder's.
  - `slice-set.feature`, the scenarios that pin version 1's moves, each rewritten as below (W3):
    - SET-01, any move the lifecycle allows.
    - SET-03a and 03b, a landing from `backlog` or `planned`, warned.
    - SET-04a, `building` back to `planned`.
    - SET-04b, `dropped` back to `backlog`.
    - SET-07, `landed-on-parent` at the top.
    - SET-08a, out of `dropped` to a landing.
    - SET-08b, out of a landing.

    The file has no `building` to a landing, no `building` back to `ordered-not-started`, and no landing
    from before `building` ("let's be strict").

  - `tests/unit/commands/sliceSet.test.ts`, `tests/unit/facts/sliceSchema.test.ts`: the six-state table and
    its moves; the builder's to replace with the file's.
- **Extended:**
  - `slice-start.feature`: every start gains `--workflow`, a purpose start `--workflow purpose` (Q2), and each start's lines its
    `sliceWorkflowSet` (Design 5). START-13, "a slice past planned", becomes a slice in a state its
    start's moves don't leave, naming `slice set <slice> --state ordered-not-started` (Design 4). START-33
    and START-38, a purpose start, its state `building`, the `purpose` workflow's `start` (Design 2).
  - `slices.feature`: SLICES-03a, `--state` with the file's states; SLICES-13, a slice in a `final`
    state not looked at (Design 7).
  - `common.feature`: its five `planned`s, each where it's a stored state read back (shown as
    `ordered-not-started`) or a state given (refused, naming the new one).
  - `tests/property/importRoundTrip.test.ts`: generates states from `SLICE_STATES`; it gains any
    well-formed `StateName`, since the store takes any (Design 3). The builder's, as the list goes.
  - `tests/property/rebuildKeepsFacts.test.ts`, `classifierAccounts.test.ts` (mine, slice-003a2a's):
    version 1's `planned` stays a stored state; each reads it back as Design 3 says (W6).
- **Leveraged as they are:** `slice-add.feature` and `slice-assign.feature`: no state is set by them;
  they hold that nothing else moved. `facts-migrate.feature` and the migration's integration tests
  (V12 to V16, V28, V29): the store taking any state is slice-003a2a's migration (Design 3, "made again by
  slice-003a2a's migration"), held there already.
- **To read, at the build:** `tests/unit/cli/renderSlices.test.ts` and `tests/unit/adapters/paint.test.ts`
  (colors, Design 7); `tests/integration/bin.test.ts` and `steps.ts` (`planned` in steps); `tests/helpers/
  factStoreContract.ts`. Each kept or changed by the builder with the code it pins.

## What's new, and where it's tested

| What the design adds or changes                                                       | Covered already, by       | Where it's best tested, and why                                                                |
| ------------------------------------------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------- |
| The file's schema and its refusals, `WORKFLOWS_INVALID` (1)                           | none                      | unit, each refusal once; a scenario, any command refused on a bad file, nothing written (W1)   |
| The file's additions: the `purpose` workflow, `dropped`'s two moves, the renames (2)  | none                      | unit, over the file: a way to a landed state from each state, `dropped` left out (Done when 2) |
| A state is any well-formed name; `planned` read as `ordered-not-started` (3)          | none                      | unit; scenarios (W2); integration on a migrated version-1 store (W6)                           |
| `slice set --state`: a move the file has, by whom, the unbuilt command's reminder (4) | SET-01 to 09, old moves   | unit, over the whole file (Done when 3); scenarios, one of each kind (W3)                      |
| `slice start --workflow`, required; `sliceWorkflowSet` and the state in one write (5) | START-*, with no workflow | scenarios (W4); the rows through `facts export` (W5)                                           |
| `slice set --workflow`, then again with `--note` (5)                                  | none                      | scenarios (W4)                                                                                 |
| Which file judges: the slice's blob, else `main`'s, never the working copy's (6)      | none                      | unit, with the fake's files by branch; e2e by hand (E1), as git is asked                       |
| `dalbo init` writes the file, never over one; none on `main` refused (6)              | INIT-01 to 03, no file    | integration, the file on disk (W7); `WORKFLOWS_MISSING` a unit test and E1                     |
| `slices`: `--state`, `final` ended, advice naming the next move, colors (7)           | SLICES-03a, 13            | scenarios (W2); colors the unit tests'                                                         |
| The chart and formats.md's copy held to the file (8)                                  | the lifecycle test        | unit (Done when 10)                                                                            |
| Two moves by one command from one state whose guards could both pass, warned (1)      | none                      | unit, with a file made for it (cl-vk7's 3)                                                     |
| A blob read once a command (6, cl-rp1's 7)                                            | none                      | unit, a fake `Code` counting its reads (cl-vk7's 5)                                            |
| A version-1 start run again, finished as it was, its facts and no more (5)            | none                      | integration over the seam (W4), and E1 (cl-vk7's 4)                                            |
| `SLICE_STATES`, `SLICE_MOVES`, `SMELLY_MOVES` gone from `src/`                        | none                      | the search at the sign-off                                                                     |

## Holes in the existing tests

None left. How a scenario gets the file with no git was one, closed by Q1's answer.

## Questions, settled by cl-albo1 (msg 229), written in the design's story

- **Q1. The file with no git:** under `TEST_DALBO_STORE_DIR`, `main`'s file is the working copy's
  `dalbo/workflows.json`, its blob worked out as git's. So a scenario writes the file it needs into its
  workspace, and W1 to W5 run as scenarios and integration, not `@e2e`.
- **Q2. A purpose start:** `--workflow` stays required (Design 5, devalbo's word). `--workflow purpose` is
  the only one a purpose subslice's start takes, any other refused naming it; `purpose` refused on a slice
  that isn't one.
- **Q3. `slices --state planned`:** refused, giving `ordered-not-started`, as `slice set`'s is.
- **Q4. The move `by: "slice plan"`** (slice-002c's finding): made by `slice set` until `slice plan` is
  built, naming it and `the-design-changed-since-approval` to check by hand.

## Acceptance criteria

The plan's Done when, each with its checks:

1. The file's moves, the `purpose` workflow, each refusal: the unit tests'; W1.
2. A way to a landed state from each state but a final one and `dropped`: the unit tests', over the file.
3. Every move made by whom Design 4 says, every pair with no move refused: the unit tests', over the
   file; W3, a scenario of each kind.
4. An unbuilt command's move by `slice set`, naming it and the guards: W3.
5. Version 1's states read as Design 3 says: W2, W6.
6. `slice start` with and without `--workflow`, one write, run again: W4, W5.
7. `slice set --workflow`, then with `--note`: W4.
8. A slice held to its start's file after `main`'s changes: the unit tests'; E1.
9. `dalbo init`'s file, never over one, none on `main` refused, the default equal to this repo's: W7;
   the unit tests' for equality; E1.
10. The chart and formats.md's copy: the unit tests'.
11. The three tables gone from `src/`: the search at the sign-off.
12. The catalog and concepts: read at the sign-off, `docs/guide/commands.md` against `help`.
13. The timings: the builder's record, read.
14. Reviewed and `pnpm check`: the sign-off.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes;
what's marked the unit tests' is theirs to show. Past them:

- **Integration** (`tests/integration/workflowsHeld.test.ts`, mine): through the real binary on real
  stores, the rows read back by `facts export`, by the data pages' columns:
  - **W5:** `slice start --workflow small` writes `sliceStartedOnBranch`, `sliceWorkflowSet` (the workflow,
    the file's blob, `guardModule`'s blob none) and `sliceStateSet` to the workflow's `start`, in each store
    of the pair, at one time; run again after a refusal, none twice. The blob is the working copy's file's,
    worked out as git's (Q1), the test working it out itself, git not asked.
  - **W6:** a version-1 store with a slice `planned`, migrated (slice-003a2a's two runs): `slices` shows it
    `ordered-not-started`, `--state ordered-not-started` finds it, the stored row still `planned`.
  - **W7:** `dalbo init` in a folder with no `dalbo/workflows.json` writes it, byte for byte the default,
    and says to commit it; with one there, changed, leaves it as it was.
- **Property:** none of mine. The file-wide laws (a way out of each state, every pair judged) are over one
  file, the unit tests' over the whole of it; through the binary they'd cost a spawn a case.
- **Conformance:** the file's JSON Schema beside the facts' (Design 1): `dalbo/workflows.json` valid
  against it, the builder's, as the facts' schemas are.
- **Browser:** none new; the `Code` port's text and blob are behind the adapters.
- **Repo:** `dalbo/workflows.json` and the lifecycle doc: the unit tests' (Design 8).
- **e2e:** E1, by hand until slice-002e (below).
- **Misbehaviour:** a file that doesn't parse, any command refused, nothing written (W1).

## The commands (scenarios, mine)

Each in the user's words, a workspace with this repo's `dalbo/workflows.json` as the design leaves it
(Q1: under `TEST_DALBO_STORE_DIR` it stands for `main`'s), `@fails` until its code is there.

- **W1. A bad file** (Design 1): `dalbo/workflows.json` with a move to a state it hasn't; `slices`,
  `slice set` and `slice start` each refused `WORKFLOWS_INVALID`, naming the place, exit 2, nothing
  written. A file with a state given twice, the same.
- **W2. Version 1's `planned`, and the file's states** (Designs 3, 7): a slice whose stored state is
  `planned` listed `ordered-not-started`; `slices --state ordered-not-started` finds it; `slice set
  --state planned` refused, giving `ordered-not-started` (and `slices --state planned` too, Q3); a stored
  state the file hasn't shown as stored, and a move from it refused naming the file.
- **W3. `slice set --state`** (Design 4), one of each kind:
  - a move the file has, `slice set`'s own: `backlog` to `ordered-not-started`, written; and back;
  - a move whose command isn't built, `building` to `merge-requested-awaiting-review`: written, then
    "dalbo handoff will make this move when it's built; until then, check by hand:
    check-passed-at-head, a-review-asked";
  - a move whose command is built, `ordered-not-started` to `designing`: refused, giving `slice start`.
    slice-002c's exception, such a move made by `slice set --note` when a guard on it is one dalbo can't
    judge, has no move in this slice's file to show it (`slice start`'s guards are none or
    `is-purpose`, which dalbo checks): the unit tests', with a file made for it;
  - a move the file hasn't, `building` to `landed-on-parent`: `SLICE_MOVE_INVALID`, naming the moves from
    `building`;
  - a move of one workflow on a slice that records none: refused, giving `slice set --workflow`;
  - `has-parent` checked: `landed-on-parent` at the top refused, with no reminder for it;
  - a landing by hand, four `slice set`s, each written, each naming its unbuilt command; three into a
    parent with no review asked;
  - out of `dropped`, to `backlog` and to `ordered-not-started`, each warned `a-smelly-move`; to any other
    state refused;
  - `planning-build-and-verification` back to `designing` on a `three-part` slice, `slice plan`'s, not
    built (Q4): written, naming `slice plan` and `the-design-changed-since-approval`;
  - out of a landing: refused, no move;
  - no state yet: to `backlog` or `ordered-not-started` written; to `building` refused;
  - the state it's in already: nothing written, as now (SET-09).
- **W4. The workflow recorded** (Design 5):
  - `slice start` with no `--workflow`: `WORKFLOW_REQUIRED`, naming `three-part` and `small`; with
    `--workflow none-such`: refused, naming the file's.
  - From `backlog`: refused, naming `slice set <slice> --state ordered-not-started`.
  - `slice set <slice> --workflow small` on a slice started at version 1: written; again with
    `--workflow three-part` and no `--note`: refused; with `--note`: written. On a slice not started:
    refused, giving `slice start`.
  - A slice started at version 1 and still `planned`, its workflow then recorded: `slice set` moves it
    to the workflow's `start`.
  - A purpose start (Q2): with `--workflow purpose`, `building`, its workflow `purpose`; with no
    `--workflow`, `WORKFLOW_REQUIRED`; with `--workflow small`, refused, naming `purpose`. `--workflow
    purpose` on a slice that isn't a purpose subslice, refused.
  - Every start, its success too, runs as a scenario over the git seam (M3; the amendment below).

## By hand, once

- **E1. A slice's life by the file** (e2e, until slice-002e): in a scratch clone, a scratch `HOME` and a
  `DALBO_STORE_DIR`, deleted after:
  - A version-1 store with a slice started and `planned`, and one `building`, migrated (slice-003a2a's two
    runs), then `slice set --workflow` on each, and each moved to where it is.
  - A new slice added and `slice start --workflow three-part`ed: `designing`. Then `slice set` through
    `planning-build-and-verification` (`slice approve`'s, by hand), building, handed off, reviewed, in a
    candidate, landed, each naming its command.
  - `dalbo/workflows.json` changed on `main` after the start, a move taken away: the slice still judged by
    its blob; a new slice by `main`'s; a change in the working copy alone judging neither.
  - The file removed from `main` in the clone: `WORKFLOWS_MISSING`, naming `dalbo init`; `dalbo init`
    writes it.
  - Logged with the sign-off.
- **The release's count** (Design 9): cl-albo1's list of started slices, their commands and the total,
  read against `slices` on a copy of the shared store before devalbo runs any. Its rehearsal, as
  slice-003a2a's H1 was, if devalbo wants one.

## What it changes that it didn't say

To be looked for at the sign-off. Said already: every state's name in what `slices` prints (`planned` as
`ordered-not-started`); `slice set`'s moves, stricter, and its new reminder line; `slice start` needing
`--workflow`, and writing the state on every start; `planned` refused as a value; `dalbo init` writing a
file into the working copy; the lifecycle doc redrawn; the two `handed-off-*` states renamed. Each told to
cl-albo1 for the hand-off: every clanker's `slice set` and `slice start` commands change.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it checks is
  broken. W1 to W7 mine, on `slice-003a2b.verification`, merged in at the reconciliation, each `@fails` or
  `it.fails` until its code is there.
- Nothing regressed: the search for the six states, the three tables and the lifecycle doc, with what
  matched run; `pnpm check` at the head.
- E1's result named, never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, by cl-rv1, naming each run, in `docs/dalbo/system-of-record/slices/slice-003a2b/reviews/
  sign-off/`.

## Written, 2026-12-14, ahead of the build

On `slice-003a2b.verification`, each failing today, as it should, its reason read once unmarked:

- **Scenarios** (`@fails`, 15, failing in every store's set): `slice-set.feature` SET-10 to SET-16 (W1, W2,
  W3); `slices.feature` SLICES-15 to 17 (W1, W2, Q3); `slice-start.feature` START-39 to 43 (W4, Q2). Where the
  design gives the words, they're its own (`WORKFLOW_REQUIRED`, `SLICE_MOVE_INVALID`'s "from dropped: …");
  where it doesn't, `…` holds their place, for the reconciliation to settle.
- **Integration** (`tests/integration/workflowsHeld.test.ts`): W6 and the version-1 half of W4, `it.fails`,
  on a version-1 pair rebuilt by `facts migrate`'s two runs; W7, `init` writing the file, `it.fails`; and
  "never over one there", a plain `it`, holding before the build as after.

**A hole, found writing them:** a start's success asks git for its branch, and `slices` asks git of a
started slice (`olderStores.ts` says so), so no scenario can get a slice to `designing`, `building` or past
it. Q1 closes the file's half, not this one. So W5 (the start's three rows), and W3's moves from `building`
on (the unbuilt command's reminder, `has-parent`, a landing by hand, `slice plan`'s move back, out of a
landing), are E1's until it's closed. A version-1 store rebuilt carries a slice to `building` with no git
(as W4's integration does), at two `facts migrate` runs a case. Decided by devalbo as cl-albo1 msg 237 has it, "a git seam", which I had come to ask, under the
testability duty (msg 234): under `TEST_DALBO_STORE_DIR`, `Code` answered from the working copy, as Q1 has
the file, so a start runs in a scenario.

## Amended, 2026-12-14: the git seam, and cl-vk7's review

**The seam** (devalbo, cl-albo1 msg 237: "A git seam (Recommended)"; cl-vk7's chosen 12): under
`TEST_DALBO_STORE_DIR`, `Code` answers from a file beside the store's folder, never git. With it:

- **W2 to W4's `<slice> is <state>`** reached through real `slice start` and `slice set` over the seam,
  never facts written around them (cl-vk7's 1).
- **W5 in integration,** as written: a start's success over the seam, its three rows by `facts export`, run
  again none twice (cl-vk7's 2, answered by the seam rather than moved to the unit tests).
- **W4 gains a version-1 start run again** (cl-vk7's 4): a version-1 pair with a slice started and held with
  no workflow, rebuilt, `slice start` run again: finished as it was, its facts and no more.
- **The `@e2e` start scenarios** skipped for asking git, unskipped once the seam is there, their steps over
  it.

cl-vk7's 3 and 5 are rows in the table above, the unit tests'; 6, the words, put right.

**From the reconciliation** (cl-albo1 msg 242, `34899567`):

- **M1:** `branch <a> has been merged into <b>` writes `a`'s files onto `b`'s in the seam's file, which `holds`
  reads; SLICES-13 (a slice in a `final` state not looked at) and Design 7's advice read through it. The seam's
  `landed` is dalbo's own release, the release check's alone.
- **M2:** no `current` field and no uncommitted step: `I am on main` does nothing over the seam, kept for its
  words.
- **G1:** every blob dalbo records kept by its hash in the seam's file, so **Done when 8 is a scenario too:**
  the working copy's `dalbo/workflows.json` changed after a start, a move taken away, the slice still judged by
  its start's blob, a new slice by the changed file. E1 keeps git's half.
- **G2:** each new scenario's first line names its code, the design's or the implementation's chosen 7
  (`STATE_RENAMED`, `MOVE_BY_ANOTHER_COMMAND`, `WORKFLOW_UNKNOWN`); a purpose workflow refused, as a move,
  `SLICE_MOVE_INVALID`, my reading, for cl-vk7 to say if chosen 7 has another.
