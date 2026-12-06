# slice-002a: plan template and slice start

Branch `slice-002a-template-start`, from `slice-002-slice-start`, merged back into it when it
lands (`landed-on-parent`). Built by clanker-d-albo-vk7, signing as `cl-vk7`. Coordinated by
clanker-d-albo1 (`cl-albo1`). Decided by devalbo.

This plan was generated from its parent's (devalbo, 2026-12-06: "i am ok if subslice plans get
"auto-generated" after initial planning and subslices get auto prepped as well"). It holds no
design of its own: the design is the parent's, approved there, and this file is the part's record
and story.

**State: generated 2026-12-06 from slice-002's approved plan. Changes to the design are amendments
to slice-002's plan, agreed with devalbo through cl-albo1, never made here.**

## Why this part

The first of slice-002's three parts: every slice after it begins with one command (slice-002's
plan, Interview 1).

## Goal, design and contracts

In slice-002's plan, on this branch: `docs/dalbo/plans/slice-002-slice-start.md`, "Goal" and
"Design and contracts (slice-002a)" §1–§5. In short:

- `dalbo slice start <slice> --plan-from <file> [--short <name>] --author <agent>`, run once by
  the maintainer: checks, the plan filled in and hashed, `sliceStarted` recorded, and the git
  commands printed by `Code`'s by-hand implementer.
- `sliceStarted { repo, slice, branch, plan, planBlob, from, at }`, to both stores. The commit is
  inferred from git when asked, never stored.
- The `Code` interface: intents only; the git adapter resolves them; the `Git` port's reads move
  into it.
- `slices` says when a started slice's branch isn't made, or holds another plan.

## Implementation steps

slice-002's "Implementation steps (slice-002a)", 1–6, in order, each committed on this branch once
`pnpm check` passes, with a row in the verification record below.

## Validation

slice-002's "Validation". The commands for devalbo are written at step 6, from its outline, and
given to devalbo through cl-albo1.

## Timings

The store engines (a write to both, a list) and `slice start`'s git reads, end to end, as
slice-001's were timed.

## Verification record

| Step | Commit                                       | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Came back                                                                                                                                                                                                                                                                                             |
| ---- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `44c62ea`                                    | `planFile.test.ts` on the real `TEMPLATE.md`: its headings; the template refused as it is (title unfilled); a plan before its id and one `slice start` filled in; CRLF, `###` and fenced `##` lines; each section missing, renamed, moved, added; a bad title line, branch line, short name; the two lines naming different slices; a template with no headings throws. `pnpm check` on Node 26.14.0; the unbranded search over the new files                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 152 tests, coverage 100% (710/710 statements, 270/270 branches, 217/217 functions, 677/677 lines); `pnpm check` passed. Unbranded search: brand definitions only (`PlanText`, `PlanLine`, `PlanHeading`, `PlanTitle`, `ShortName`, `PlanMatched`) and the tests' raw text, parsed into brands at once |
| 1b   | `748bb64`                                    | The amendment (slice-002's plan, Interview 3, `1ce160e`, merged in at `21f7768`): a heading with one note in brackets at its end read as the template's (`## Interview (devalbo's answers, 2026-12-06)`, `## Closeout (filled in when …)`); refused: a note mid-heading, two notes, an empty note, a nested one, a renamed heading with a note, a note with no space before it; step 1's "renamed" case made a real rename (`## Questions`). `pnpm check` on Node 26.14.0; the unbranded search over the changed files                                                                                                                                                                                                                                                                                                                                                                                         | 154 tests, coverage 100%; `pnpm check` passed. Unbranded search: as step 1's                                                                                                                                                                                                                          |
| 2    | `dd631a8`                                    | `sliceSchema.test.ts`: `Commit` and `Blob` in full (SHA-1, SHA-256), refused short, upper case, too long; `BranchName` as git allows (`main`, `feature/x.y`) and refused (`-main`, `a..b`, `main.lock`, spaces, `:` and `~`); `sliceStarted` read, and refused with a bad branch, a short hash, an empty source, a field it doesn't know. The store contract round-trips a start through the memory, SQLite and Evolu stores; the SQLite and Evolu tables hold its fields; the migration makes `slice_started` (`plan_blob` in snake case) and changes no other table. `slices` shows a start and its plan in place of `slice add`'s, and holds to the first start of two. `pnpm check` on Node 26.14.0; the unbranded search over what changed                                                                                                                                                                | 164 tests, coverage 100% (732/732 statements, 279/279 branches, 220/220 functions, 698/698 lines); `pnpm check` passed. Unbranded search: brand definitions only (`Commit`, `Blob`, `PlanSource`; `BranchName`'s spans lines)                                                                         |
| 3    | this commit (its hash filled in with step 4) | `git.test.ts`, every intent on processes answering git's commands from a script (no real git): the repo's identity (the oldest root; none throws), its folder, git's own words when it fails; uncommitted changes or none; `hashOf` given the text on stdin; `whereWorkStarts` by the branch's full ref, null when it isn't there, git's words on any other failure; `sliceStart` missing, onto missing, empty, began (first commit, parent, the files added, a path with a space), a first commit with no parent and output it can't account for both throwing; `startSlice` keeping the plan in staging and printing the maintainer's four commands, a path with `'` quoted. `node.test.ts`: stdin given to a process, a file written with its folders. The `Git` port gone; `repoOf` and the store folder through `Code.repoIdentity`. `pnpm check` on Node 26.14.0; the unbranded search over what changed | 174 tests, coverage 100% (792/792 statements, 298/298 branches, 238/238 functions, 755/755 lines); `pnpm check` passed. Unbranded search: brand definitions (`ToolInput`, `ShellWord`); git's own literal arguments, parsed as they go (`Runner`); the fake's and the tests' raw text, parsed at once |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 1: `ShortName` came in step 1, not step 2.** Reading a plan's branch line needs it, so it
  was defined with the reader (`src/commands/planFile.ts`), with `PlanTitle`. cl-albo1 agreed it as
  a difference here (2026-12-06: "ShortName moving into step 1 is fine as a difference in your
  plan"). Step 2 brings `BranchName` and the hashes.
- **Step 1: the template's headings are bare, and an interview is a table.** Settled with
  cl-albo1 before the template was written (2026-12-06): "Every section still there, in order, none
  added or renamed"; "The template's headings are bare names; what a heading explained goes in the
  section's first lines"; "The Interview section is one table, a row per answer: When | Asked |
  Answered, in their words | Leads to. Several interviews are rows with different dates." So
  slice-002's "Decided before this plan" isn't a section of the template: answers carried from
  earlier plans are rows of the Interview table, with their dates. The message I had began partway
  ("Every section still there…"); if what came before it said otherwise, it's an amendment to
  bring back here.
- **Step 2: a column is named in snake case.** `planBlob` is the first fact field of two words,
  and the SQLite tables named a column by its field as it is, so its column would have been
  `planBlob` while its table and its CHECK were snake case (`slice_started`,
  `slice_started_plan_blob`). Columns are now named as tables are (`columnNameOf`: `plan_blob`);
  the store reads and writes through Drizzle's mapping from field to column, so nothing else
  changed, and every column before it is one word, so no table but the new one is in the migration.
- **Step 2: a brand for where a plan came from.** Design §4 names the brands for the branch, the
  title, the short name and the hashes; the fact's `from` (the file given to `--plan-from`) needed
  one too: `PlanSource`, the path as given.
- **Step 2: the view holds to a slice's first start.** A slice starts once, and `slice start`
  will refuse a second; should two be written anyway (two stores, two machines), `slices` shows the
  first, as the decision that holds.
- **Step 3: `startSlice` is given a staging folder.** Design §3 has `slice start` write the
  filled plan into its store folder for the printed `cp` to copy; the copy is only needed because
  the write is by hand, so the by-hand implementer makes it, into a folder the command names
  (`SliceStartAsked.staging`, the store folder's `starting/`). A later implementer that writes git
  itself takes `planText` and ignores it.
- **Step 3: `sliceStart` asks against the branch the slice started on.** Design §2 has
  `sliceStart(branch)`; git keeps no record of where a branch began, so its first commit is the
  oldest on it, by first parents, that the branch it started on (`main`, or its parent's) doesn't
  have: `sliceStart(branch, onto)`. It answers `missing`, `onto-missing` (nothing to tell its
  first commit by), `empty`, or `began` with the commit, its parent and the files it added.
- **Step 3: two ports widened.** `Processes.run` takes text for stdin (`hash-object --stdin`
  needs it; stdin is now always a pipe, closed at once when there's none), and `Files` gains
  `writeText`, which makes its folders, for the staging copy.
- **Step 1: generated subslice plans.** 002a's own plan isn't the template ("Why this part",
  "Goal, design and contracts"); it stays as it is, as it was started by hand. 002b's and 002c's
  plans are to be generated from `TEMPLATE.md` once 002a has landed on slice-002's branch
  (cl-albo1, 2026-12-06).

## Closeout (filled in when the part ends, landed or not)

As slice-001's: the branch and its commits, the final `pnpm check`, the validation, changes from
the plan, the merge into slice-002's branch, the landing (`landed-on-parent`), every fact about
the part from the store, the docs review, and what's left (which becomes subslices).

## The story so far (dated; resume from the last entry)

- **2026-12-06:** Generated by cl-albo1 from slice-002's approved plan, for clanker-d-albo-vk7.
- **2026-12-06:** clanker-d-albo-vk7 began: read AGENTS.md, the conduct doc, the lifecycle,
  slice-002's plan and this one. devalbo assigned 002a to cl-vk7 and set it `building`. Told
  devalbo and cl-albo1 what step 1 would produce; cl-albo1 answered with how headings and the
  interview read (What went differently).
- **2026-12-06:** Step 1: `docs/dalbo/plans/TEMPLATE.md`, and `src/commands/planFile.ts`, which reads
  a plan against it (headings from the template itself, exactly and in order, outside fenced
  blocks; the title filled in; the slice and short name the title and branch lines name, agreeing),
  refusing with `PLAN_INVALID`. moon reruns coverage when the template changes.
- **2026-12-06:** cl-albo1: the amendment's first rule hadn't reached me. A heading matches
  when it's the template's, or that heading followed by one note in brackets at its end
  (slice-002's plan, Interview 3, amended at `1ce160e`; devalbo merged it into this branch,
  `21f7768`). Step 1 checked exactly, so step 1b fixes it: `headingMatches` in `planFile.ts`, the
  template's usage note, and tests for notes that count and ones that don't. "Decided before this
  plan" as dated Interview rows: held as it is until cl-albo1 says (asked of devalbo). `Commit`
  moving into `sliceSchema.ts` for step 2: agreed.
- **2026-12-06:** cl-albo1, through devalbo: clankers talk only through devalbo (no messages
  between sessions); both Interview 3 amendments stand (the bracketed note, built in 1b; no
  "Decided before this plan", carried answers dated Interview rows: devalbo, "yes"); slice-002's
  parts added: slice-002b decisions, slice-002c approval, slice-002d roles. devalbo merged
  slice-002's branch in at `0c38ca0` (`4e06767`).
- **2026-12-06:** Step 2: `Commit` moved from the ports into `sliceSchema.ts`, with `Blob`,
  `BranchName` and `PlanSource`; the `sliceStarted` fact in both stores, its SQLite migration, and
  columns named in snake case; `slices`' view showing a slice's start and its started plan.
  **The migration reaches the shared store** the first time a dalbo with it opens the store
  (`~/.local/share/dalbo/<repo-id>/`, shared by every worktree), adding the `slice_started` table;
  so I don't run `pnpm dalbo` from this worktree, and validation uses a store of its own.
- **2026-12-06:** cl-albo1, through devalbo: clankers may merge their slice's parent into their
  own branch, in their own worktree, between steps (AGENTS.md, conduct §3). I merged
  slice-002's branch at `92a7dbd` in: `c8039f8`. Step 2 and the merge agreed, its three
  differences standing. The shared-store catch became a lifecycle rule (`73ddc57`): a branch that
  changes the schema runs its dalbo only with `DALBO_STORE_DIR` set until it lands.
- **2026-12-06:** Step 3: the `Code` interface replaces the `Git` port (Design §2): its intents in
  `ports.ts`, resolved in git by `gitCodeByHand` (`src/adapters/git.ts`), whose `startSlice` keeps
  the plan in staging and prints the maintainer's commands; the fake's `Code` answers from fixed
  state (branches, how each began, uncommitted or not) and records each start it's asked for.
- **Next:** merge `73ddc57`; then step 4, `slice start`.
