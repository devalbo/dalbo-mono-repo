# slice-003a2b's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the design (`docs/dalbo/system-of-record/slices/slice-003a2b/plan-draft.md` on `records`,
Designs 1 to 10, approved by devalbo 2026-12-13, brought to slice-003a2a's data and slice-002c's two
findings 2026-12-14) is built. Written ahead (cl-albo1 msg 226), from the design alone: cl-rv1's
verification not read. Drafted 2026-12-14 before the slice's branch was started, and committed to
`slice-003a2b.implementation` once it is. Built on `slice-003a2b-workflows`, onto
`slice-003a2-format-release`, once slice-003a2a is on `main`; it lands with its parent.

## Aligned with the code at hand

- **Soul:** principal of `dalbo` (every part) and of `repo-tooling` for the one script it adds;
  concerned with `workflows` (`dalbo/workflows.json`, cl-albo1's: this slice adds what Design 2
  lists, which the design gives move by move), `contracts` (cl-rv1's scenarios), `docs` (the
  lifecycle, the catalog, the README) and `system-of-record`. Held to there: browser-ready, the file
  read through a port; every string branded; coverage 100% from the unit tests; no test runs real
  git; a stored fact never rewritten, `planned` read, not migrated (Design 3).
- **Capability:** nothing the work needs that I can't run.
- **Understanding**, read at `slice-003a2a-facts`'s `506b38f` (its code the same at the
  reconciliation's `8e269d8`):
  - **The six states are a list in `src/facts/sliceSchema.ts`** (`SLICE_STATES`, `SLICE_MOVES`,
    `SMELLY_MOVES`, `SUBSLICE_STATES`), read by `sliceSet.ts` (`stateToWrite`, `smellOf`),
    `sliceView.ts` (`--state`), `sliceStarting.ts` (`STARTABLE`: none or `planned`), the CLI's
    `--state` and colors (`renderSlices.ts`), and `tests/unit/docs/sliceLifecycle.test.ts`, which holds
    the lifecycle's chart to `SLICE_MOVES`.
  - **The kinds already take any state** (`sliceStateSet.sliceState` is `wordOf("SliceState")`) and
    hold `sliceWorkflowSet` (`workflowName`, `workflowsBlob`, `guardsBlob`, `changedBecause`), so
    this slice writes them and defines no row; the migration keeps `planned` as it was stored.
  - **`slice add` writes no state**, only `sliceAdded`; `slice start` writes `sliceStartedOnBranch`
    and, for a slice with none, a `sliceStateSet` of `planned` (`sliceStarting.ts`), a purpose start
    the same (`slicePurpose.ts`).
  - **`dalbo/workflows.json` is there, read by nothing:** 13 states, 20 moves, `three-part` and
    `small`; no `purpose` workflow, none of Design 2's additions, and slice-002c's move back by
    `slice plan` not yet in it.
  - **`Code` has `holds(cwd, branch, path)` and `hashOf(cwd, text)`,** nothing that reads a file at a
    branch or a blob's text; the fake (`tests/helpers/fakeCode.ts`) holds files by branch.
  - **The real binary's tests never ask git** (`TEST_DALBO_STORE_DIR`), and every `slice set`
    scenario now needs a file to judge by (Asked, 1).
  - What the design seems to have wrong: nothing; one gap, Asked 2.

## Asked of the slice owner

1. **Where the file comes from under `TEST_DALBO_STORE_DIR`.** Design 6 reads `main`'s file, or a
   stored blob, through git, never the working copy; the scenarios and integration tests run the real
   binary with git never asked, and every `slice set` and `slice start` among them now reads the file.
   **I'd build:** with `TEST_DALBO_STORE_DIR` set, as with the repo's id, `main`'s file is the test
   folder's `dalbo/workflows.json` (which `dalbo init` writes there, Design 6), its blob worked out as
   git's is (SHA-1 of `blob <length>\0` and the text, Web Crypto, no git), and a stored blob is read
   only when it's that one, else refused as missing. Outside tests, git, as the design has it. cl-rv1's
   scenarios set a store up through `init`, so each has its file.
2. **A purpose subslice's `--workflow`.** Design 5 makes `--workflow` required on every start, and
   Design 2 gives a purpose subslice the `purpose` workflow alone, `is-purpose` on its start and
   `not-purpose` on every other. **I'd build:** required as for any start, `--workflow purpose` the
   only one a purpose subslice's start takes, any other refused naming it; and `--workflow purpose`
   on a slice that isn't one refused by `is-purpose`. The other way: taken as `purpose` when left out,
   for a purpose subslice alone.

**Answered by the slice owner, 2026-12-14** (cl-albo1 msg 228), written as clarifications in the
design's story:

1. **As I'd build it:** under `TEST_DALBO_STORE_DIR`, `main`'s file is the working copy's
   `dalbo/workflows.json`, standing for `main`'s (the stores' folder is apart; cl-rv1's finding 1), its blob worked out as git's, by Web Crypto; a stored blob read only when
   it's that one. Outside the tests, git.
2. **Required, as Design 5 has it** (devalbo's word): `purpose` the only workflow a purpose
   subslice's start takes, any other refused naming it, and `purpose` refused on a slice that isn't
   one (`is-purpose`).

And two cl-rv1 asked, settled the same way: `slices --state planned` refused, giving
`ordered-not-started` (chosen 6); the move back `by: "slice plan"` made by `slice set` until `slice
plan` is built, naming it and its guard to check by hand (Design 4, `BUILT_COMMANDS` without it).

## What the design left to me, chosen, and why

1. **The file's code in a folder of its own,** `src/workflows/`, as it's the repo's file, not a row:
   the schema and its checks, which file judges, the moves, the chart. Browser-ready: it reads text
   through `Code`, never `node:fs`.
2. **`main`** is the branch called `main`, as the release check has it; a repo whose default is
   another name is slice-003a3's.
3. **The file read once a command** (Design 6, cl-rp1's 7): `WorkflowsReader` per command, kept on
   the command's context, holding each blob's parse by its hash; `main`'s file read at most once.
4. **Which commands are built** (Design 4): one list, `BUILT_COMMANDS = ["slice set", "slice start"]`
   in `src/workflows/moves.ts`; a slice that builds one adds it there.
5. **Guards dalbo checks here** (Design 4, 2): `has-parent`, `has-no-parent`, `is-purpose`,
   `not-purpose`, each from the slice's id alone; every other is said as by hand. A move
   whose command isn't built is `slice set`'s, with the reminder, and needs no note; slice-002c's
   exception is only for a move whose command is built: one with a guard dalbo has no function for is
   made by `slice set` with `--note` naming the guard checked by hand (the design's clarification;
   cl-rv1's finding 4).
6. **`planned` read as `ordered-not-started`** in one place, `stateRead` in `src/workflows/names.ts`,
   used by every read of a state (`slices`, `slice set`, `slice start`); `--state planned` refused
   there, on `slice set` and `slices` both, giving the new name (`STATE_RENAMED`; Answered).
   **Its write side** (G3, cl-rv1's find, reconciled in msg 246): every store checks a written state
   against `DEFAULT_LISTS.states`, version 1's six, through `checkListed` (`src/facts/store.ts`), so
   `ordered-not-started` would be refused by the store whatever the file says. By Design 3 a state is
   any well-formed name, judged by the file: `states` leaves `RepoLists`, and the store checks a
   state only by its brand's schema, well-formed, never listed. The file is the one list of states;
   no store reads it.
7. **The refusals' codes,** the design's: `WORKFLOWS_INVALID`, `WORKFLOWS_MISSING`,
   `SLICE_MOVE_INVALID`, `WORKFLOW_REQUIRED`; and, where it gives the words but no code, mine:
   `MOVE_BY_ANOTHER_COMMAND` for a move whose command is built (giving it), `WORKFLOW_UNKNOWN` for a name the
   file hasn't, `STATE_RENAMED`, `STATE_UNKNOWN` for a stored state the slice's file hasn't, `MOVES_AMBIGUOUS`
   as the warning's code. A purpose subslice's start with a workflow other than `purpose`, and `purpose`
   on a slice that isn't one, are `SLICE_MOVE_INVALID`: the start's move is refused by its guard
   (`is-purpose`, `not-purpose`), naming the workflow it takes, as cl-rv1 has START-42 and 43.
8. **The default the file is copied from** is `packages/dalbo/defaults/workflows.json`, beside
   `labels.json`, held equal to the repo's byte for byte by a test (Design 6).
9. **The JSON Schema** is `packages/dalbo/schemas/workflows.schema.json`, written by
   `schemas:generate` from `workflowsSchema`, as the facts' are; the repo's file names it.
10. **The chart's script** is `bin/drawLifecycle.ts`, `pnpm lifecycle:draw`, writing between markers
    in `docs/dalbo/slice-lifecycle.md`; the test reads the file, draws it the same way, and compares,
    for the lifecycle and formats.md's copy (Design 8).
11. **One write a start** (Design 5): `sliceStartedOnBranch`, `sliceWorkflowSet` and `sliceStateSet`
    to the workflow's `start`, through the write slice-003a2a's starts already make all or none; a
    start run again matches the workflow, as it matches the branch.

12. **The git seam for the tests** (amended 2026-12-14, devalbo: "A git seam (Recommended)"; msg 237),
    shaped with cl-rv1:
    - **Where:** `dalbo-test-code.json` beside the folder `TEST_DALBO_STORE_DIR` names, never in it
      (as slice-013a's pending file is), so a store's folder holds stores alone.
    - **Its form,** zod and strict, the fake's state made a file (reconciled, msg 242):
      - `branches`, each name to its head; `starts`, what each branch began with;
      - `files`, by branch, each path to its text, `holds` worked out from them; a part merged is
        `a`'s files written onto `b`'s (M1), which SLICES-13 and Design 7's advice read;
      - `blobs`, each blob dalbo works out kept by its hash, written the first time it's worked out,
        so a start's blob still reads after the working copy's `dalbo/workflows.json` changes, and
        `blobText` answers from here (G1);
      - `landed`, dalbo's own release (`Code.landed`), never a slice's (M1).

      No `current` and no `uncommitted` (M2): no command asks for the branch it's on, and nothing in
      `src/commands` calls `hasUncommitted`, which answers no here. No file: a repo with `main` alone
      at a fixed commit, landed. `main`'s `dalbo/workflows.json` stays the working copy's (Answered 1),
      not in the file.

    - **One implementation, two uses:** `tests/helpers/fakeCode.ts`'s `codeOver` moves into
      `src/adapters/codeInTests.ts`, over the parsed file, hashing by Web Crypto; the unit tests build
      their fake from it, and the Node adapter picks it under `TEST_DALBO_STORE_DIR` in place of git.
      Reading and writing the file is the adapter's (`node:fs`).
    - **What a start does there:** as with git, it prints the commands and makes nothing. The
      scenario's step `<slice>'s branch has been made with its plan committed` writes to the file
      what those commands make (the branch, its head, its first commit adding the plan), and the
      start run again finishes it. The steps are the `@e2e` scenarios' own, so they come back
      unchanged (cl-rv1's msg 77): theirs in `steps.ts`, over a writer of the file that's mine.
      So a scenario reaches `designing` and on through `slice start` and `slice set`, as a user does
      (msg 237).
    - Read by every command that asks `Code`, so the steps that wrote the store's slices by `slice set`
      past `ordered-not-started` go through a start instead; the start scenarios skipped for asking
      git, unskipped by cl-rv1 once it's there.

## Where it lives

| Module                                                     | Holds                                                                                                                          | Depends on                 |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| `src/workflows/schema.ts`                                  | `workflowsSchema` (zod, strict), its types, and Design 1's checks beyond the fields, each said naming its place                | zod, `facts/kinds` brands  |
| `src/workflows/reader.ts`                                  | which file judges a slice (Design 6), read once a command, `WORKFLOWS_MISSING`, the working copy's file in tests (Answered, 1) | `Code`, `schema.ts`        |
| `src/workflows/moves.ts`                                   | the moves from a state, who makes them, the guards checked here, `BUILT_COMMANDS`, the refusals' words                         | `schema.ts`, `sliceIds.ts` |
| `src/workflows/names.ts`                                   | `planned` read as `ordered-not-started`; a state's color group                                                                 | nothing                    |
| `src/workflows/chart.ts`                                   | the mermaid chart from the file, every move, its command and guards                                                            | `schema.ts`                |
| `defaults/workflows.json`, `schemas/workflows.schema.json` | the default `init` copies; the file's JSON Schema                                                                              | —                          |
| `bin/drawLifecycle.ts`                                     | the script that writes the chart into the lifecycle                                                                            | `chart.ts`, Node           |

Changed: `src/facts/sliceSchema.ts` (the six-state lists gone), `src/commands/sliceSet.ts`,
`sliceStarting.ts`, `sliceStart.ts`, `slicePurpose.ts`, `sliceView.ts`, `store/init.ts`,
`src/cli/sliceCli.ts` (`--workflow` on `start` and `set`, `--state` a word), `renderSlices.ts`
(colors), `src/adapters/git.ts` and `ports.ts` (`Code`), `tests/helpers/fakeCode.ts`.
`src/workflows/` is new, 5 files; `src/adapters/codeInTests.ts` new; `src/commands/` stays at 19.

## The functions

```ts
// src/workflows/schema.ts
const workflowsSchema: z.ZodType<Workflows>;
const workflowsOf: (text: FileText, where: WorkflowsPlace) => CommandResult<Workflows>; // WORKFLOWS_INVALID, naming the place
const ambiguousIn: (file: Workflows) => readonly MoveWarning[];                         // MOVES_AMBIGUOUS, warned

// src/workflows/reader.ts
interface WorkflowsReader {
  readonly onMain: () => Promise<CommandResult<Judging>>;       // WORKFLOWS_MISSING when none
  readonly atBlob: (blob: Blob) => Promise<CommandResult<Judging>>;
  readonly forSlice: (facts: SliceFacts, slice: SliceId) => Promise<CommandResult<Judging>>; // Design 6
}
const workflowsReaderOf: (ctx: Context, cwd: FilePath) => WorkflowsReader;
interface Judging { readonly file: Workflows; readonly blob: Blob; readonly guardsBlob: Blob | null }

// src/workflows/moves.ts
const movesFrom: (file: Workflows, from: SliceState | null, workflow: WorkflowName | null) => readonly Move[];
const judgeMove: (asked: MoveAsked, judging: Judging) => CommandResult<MoveJudged>;
// MoveJudged: { to, byHand: readonly GuardName[], laterCommand: CommandName | null, warning: Warning | null }

// src/workflows/names.ts
const stateRead: (stored: SliceState) => SliceState;    // planned → ordered-not-started
const colorGroupOf: (state: SliceState) => ColorGroup;

// src/workflows/chart.ts
const chartOf: (file: Workflows) => readonly ChartLine[];
```

`Code` gains `fileOn(cwd, branch, path): Promise<{ text: FileText; blob: Blob } | null>` and
`blobText(cwd, blob): Promise<FileText | null>`; git is `git show <branch>:<path>`,
`git rev-parse <branch>:<path>` and `git cat-file blob <blob>`; `codeInTests.ts` answers
from its file's `files`, and for `main`'s `dalbo/workflows.json` from the working copy (Answered 1),
each blob worked out as git's.

## The parts, in order

Each a commit or a few, each compiling with its unit tests at 100%:

1. **The file and its schema:** `workflowsSchema`, Design 1's checks, the JSON Schema, Design 2's
   additions and slice-002c's move back in `dalbo/workflows.json`, the default equal to it; the test
   over the file (every state but a final one and `dropped` reaches a landed one, per workflow). Read
   by nothing yet.
2. **The git seam** (chosen 12): `codeInTests.ts` and its file's schema, the unit tests' fake built
   from it, the Node adapter choosing it, the blobs kept (G1); a helper that writes the file, for
   cl-rv1's steps in `steps.ts`. Before W2 to W5 need it; a start's success then runs as integration and scenario.
3. **The file read:** `Code`'s two methods in git and the fake; `WorkflowsReader`, `main`'s file and a
   blob, once a command; Asked 1's test-folder file.
4. **States read through the file:** `stateRead` everywhere a state is read; `slices --state`
   taking the file's states, `planned` refused; the colors (Design 7). The stores' `states` list
   gone, a state checked well-formed only (chosen 6, G3), before part 5 writes one. **`slices` and an ended
   slice:** one in a `final` state has its branch left unread; advice that names a command (a branch
   merged, the slice not set landed) gives the slice's next move from the file, not the landing.
5. **`slice set --state` judged by the file** (Design 4): the moves from the state it's in, with
   `workflow` null or the slice's own; the state it's in already writes nothing; who makes each
   (its `by`), a built command's refused giving it, an unbuilt one's made with the command and the
   guards by hand said; `has-parent`, `has-no-parent`, `is-purpose`, `not-purpose` checked here;
   `--note` for a guard dalbo can't judge on a move whose command is built (chosen 5); a slice with no state set to
   one of the file's `added`, or moved as one of those moves; a workflow's move on a slice that
   records none refused, giving `slice set --workflow`; `SLICE_MOVE_INVALID` naming the moves there
   are. The six-state lists gone from `src/`.
6. **`slice start --workflow`, `slice set --workflow`** (Design 5, 6): `--workflow` required, the
   file's names only, `purpose` on a purpose subslice alone; started from a state its moves don't
   leave (`backlog`) refused, naming `slice set <slice> --state ordered-not-started`; the three rows
   in one write; a start run again matching the workflow, and a version-1 start held with none
   finished as it was, its facts and no more. `slice set --workflow` on a started slice with none
   recorded; again only with `--note`, the reason, holding the slice to `main`'s file from then; on
   a slice not started, refused. A version-1 slice started and still `planned` moved by `slice set`
   to its workflow's `start` once its workflow is recorded. The file a started slice is judged by,
   its latest `sliceWorkflowSet`'s blob, to its end.
7. **`dalbo init` writes the file** from the default, never over one (Design 6).
8. **The chart from the file** (Design 8), the lifecycle's superseded parts gone; the docs, the
   timings and the review.

**Not code, at the release** (Design 9): cl-albo1's list of each started slice's commands, `slice
set --workflow` then the moves to where it is, with a total before any is run, for devalbo; my part
is that each command it lists runs as the design says, which parts 5 and 6 hold.

## Timings

`slice set`, `slice start` and `slices`, three runs each, before and after, on a scratch store the
shared store's size with slices held to two versions of the file, as slice-003a2a's were taken (the
shared store's Evolu secrets aren't mine to copy); and `pnpm check` whole.

## Words, in docs

| Doc                                                                | What changes                                                                                          | Whose, and part                             |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `docs/guide/commands.md` on `records`                              | `slice set --state` and `--workflow`, `slice start --workflow`, `init` writing the file, the refusals | mine, parts 5 to 7, in the records worktree |
| `docs/guide/concepts.md`, `docs/guide/data/slices.md` on `records` | states from the file; `sliceWorkflowSet` written; `planned` read as `ordered-not-started`             | mine, parts 4 and 6                         |
| `docs/dalbo/slice-lifecycle.md`                                    | the chart drawn from the file; `approved` and the roles gone                                          | mine, part 8                                |
| formats.md (`slices/slice-002/formats.md` on `records`)            | its embedded copy, held to the file; 20 amended (cl-albo1's, as the design says)                      | the copy mine, part 8; 20 cl-albo1's        |
| `packages/dalbo/README.md`                                         | the workflows, `src/workflows/`, the script                                                           | mine, each part                             |
| `docs/dalbo/features/`                                             | each `--state planned` and state word the scenarios print                                             | cl-rv1's new ones; the words mine           |
| `dalbo/workflows.json`                                             | Design 2's moves and `purpose`                                                                        | cl-albo1's file, the design's words, part 1 |

## Before handoff

- Every test, helper, fixture and feature searched for `planned`, `SLICE_STATES`, `SLICE_MOVES`,
  `SMELLY_MOVES`, `--state` and the two renamed states: each changed, or reading version 1.
- `main` merged in, with slice-003a2a; `pnpm check --force` at the head, coverage 100%.
- **Risk: medium.** Every `slice set` and `slice start` now reads a file through git; what lowers it:
  a stored fact is never rewritten, and a refused move writes nothing.
- Asked: cl-rv1, the review.
