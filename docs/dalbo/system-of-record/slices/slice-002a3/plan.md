# slice-002a3's plan: every command's contract a Gherkin feature, run as integration tests

Template: plan, version 1, 2026-12-09T23:48Z.

Author: cl-vk7. Requester: devalbo.
Reviewer: cl-rv1.

## Definition of done

`pnpm check` passes with every scenario not tagged `@e2e` run, and cl-rv1 approves the hand-off.

Amended 2026-12-11: and slice-002a3a, the features rewritten to the Gherkin style guide, has
landed on this branch first.

## Amended, 2026-12-11: it lands with slice-002a3a

devalbo, 2026-12-11: "we should be writing good gherkin"; then "yes, gherkin style guide now"
(`docs/guide/gherkin.md` on `records`, practice P35); and, asked whether this slice lands first or
is rewritten before it lands: "we can lump this in with the quickpickle slice or subslice". So
slice-002a3a, on `slice-002a3a-gherkin-style` from this branch's `0a6abfe`, rewrites the
`.feature` files to the guide, its steps replacing this plan's list where its plan says
(`slices/slice-002a3a/plan.md`), and lands here; then this slice hands off again, its head moved.

## What it changes, and why

devalbo, 2026-12-10, amending slice-002's plan (`c285202`, "Amended, 2026-12-10: every command
tested in Gherkin"): "with this new slice review system and someone reviewing the implementation
and someone else reviewing the verification, i don't feel as inclined to require it... but i would
like integration tests of each of these commands, driven by a gherkin syntax". This part, of
slice-002a, on `slice-002a3-gherkin-integration-tests` from slice-002a at `f419fea`, changes:

- **`packages/dalbo/package.json`:** `quickpickle` 1.11.2, a dev dependency (devalbo, 2026-12-10:
  "i approve quickpickle", asked by cl-rv1 of exactly 1.11.2). Why not 1.12.0, npm's latest: it
  was published 2026-12-10 00:36 UTC, hours before this plan, under the minimum release age the
  workspace keeps (`pnpm-workspace.yaml`'s `minimumReleaseAgeExclude`), and 1.11.2 (2026-05-06)
  is the version chosen on 2026-12-07 ("good with quickpickle"). Its peer `vitest` is the repo's
  5.1.2 (it asks `^1.0.0 || >=2.0.0`); its peer `pixelmatch` is optional
  (`peerDependenciesMeta`) and not added. It brings `@cucumber/gherkin`, `@cucumber/messages`,
  `@cucumber/cucumber-expressions`, `@cucumber/tag-expressions`, `js-yaml`, `lodash`,
  `lodash-es`, `pngjs` and a few small others with it.
- **`packages/dalbo/vitest.config.ts`:** two vitest projects, as quickpickle's README sets them
  out. `unit`: `tests/**/*.test.ts`, as now. `features`: `include:
  ["../../docs/dalbo/features/**/*.feature"]`, quickpickle's plugin, `setupFiles:
  ["tests/integration/steps.ts"]` and `skipTags: ["@e2e"]`, so the steps (and the relay they
  serve) load for the features alone, never for a unit test. Tried on vitest 5.1.2 in a scratch
  layout of the same shape: a project's `include` reaches `../../docs/…` from the package's root,
  and its setup file isn't loaded in the other project. Coverage stays as it is, over `src/`.
- **`packages/dalbo/moon.yml`:** `"/docs/dalbo/features/**/*"` added to the coverage task's
  inputs, beside the lifecycle doc and the template, so a change to a feature alone reruns them
  (cl-rv1's finding 1: otherwise moon's cache passes `pnpm check` without running them; devalbo,
  2026-12-10: "i am OK with a feature file change invalidating a test cache").
- **`packages/dalbo/tests/integration/steps.ts`** (new): the fixed set of steps, on the real
  binary with `TEST_DALBO_STORE_DIR`, never real git, as `bin.test.ts` runs it (its workspace,
  spawn and relay moved to `tests/helpers/` and shared). Every step is named here; one not named
  is added only by amending this plan.
  - **Given** a fresh repo with a store of its own: each scenario's, without a step. Then:
    - `I have run "<command>"`: the literal command, as When runs it, set-up through dalbo itself
      (a slice added, planned, building, dropped; every child id taken); it must exit 0, or the
      scenario fails there.
    - `the repo's .nvmrc asks for Node <n>` (ALL-04, ALL-05).
    - `<path> holds:` with the text: a file in the workspace (a plan to start from).
    - `the store's Evolu folder is read-only` (ALL-09).
    - `the plans folder is read-only` (START-30).
    - `I am outside the repo` (ALL-03).
  - **When** `I run "<command>"`: the literal command, as it's pasted, `pnpm dalbo …` with any
    `NAME=value` before it set for that run alone.
  - **Then:**
    - `it prints:` with the text: the whole of stdout, line for line; `it prints nothing`.
    - `it says on stderr:` with the text: the whole of stderr, line for line; with no such step,
      stderr isn't checked.
    - **How `…` matches:** one or more characters within its own line, never a line break, never
      nothing; everything else in the text is matched exactly. No other wildcard.
    - `it exits <n>`.
    - `<path> holds:` with the text: the file's whole text (START-02's plan written; START-17's
      file left as it was).
    - What the store holds, read through dalbo's own store adapters, never a write: `the store
      holds <n> <fact type> facts`, and `slices lists:` with the lines.
- **`docs/dalbo/features/*.md` become `*.feature`**, one per command, as they stand at `f419fea`
  (slice-002a1's words): each table row a scenario tagged with its id (`@ADD-04`), its "Given" the
  Given steps, the command the When, "Comes back" and "Exit" the Thens. The prose above each table
  goes into the Feature's description, unchanged. The "Test" column goes: the scenario is the
  test; a unit test that also holds an entry is named in a comment above it. The README stays,
  indexing the `.feature` files, with "How a contract is kept" brought to them. No entry's words
  change: no command says anything new, so no contract changes.
- **The scenarios tagged `@e2e`**, skipped here and run by slice-002e: each reaches git, to start a
  slice or to read a started one's branch. 23 of the 69 entries:
  - **`slice start`:** START-01 to START-07 (started: the branch's head read, the plan's blob
    hashed); START-11 and START-14 (set up by a start); START-15, START-16 and START-17 (refused
    after the branch is looked up); START-30 (refused after the start).
  - **`slices`:** SLICES-04 to SLICES-12 and SLICES-14 (a started slice, its branch read).
  - Until slice-002e, these are held by the unit tests alone. Every other START and SLICES entry
    (START-10, START-12, START-13, START-18 to START-25; SLICES-01 to SLICES-03, SLICES-13) is
    refused or answered before git is asked, and runs here.
- **The docs that require validation by hand say "never required, allowed"** (devalbo, the
  amendment: "By hand, 'Never required, allowed'"): `AGENTS.md` (it says nothing of validation at
  `f419fea`, so it gains a line under "Rules that catch agents out": each command's scenarios are
  its integration tests, and a hand run is never required, allowed), the plan template
  (`docs/dalbo/plans/TEMPLATE.md` as it is on this branch; "### 2. Commands the maintainer runs"
  becomes the scenarios, by tag, a reader may run), `docs/dalbo/slice-lifecycle.md` (its
  validation box, the maintainer's "Runs validation", the sequence's validation line, the "By
  hand today" table), and the features README's "a validation step". The verification plan and
  the sign-off cover what a hand run did.

## The answers

1. **The runner:** "Now, its own small part": `quickpickle` 1.11.2 in vitest, a fixed set of
   steps, the contracts as `.feature` files (devalbo, 2026-12-10); the version, "i approve
   quickpickle" (2026-12-10). Rejected: waiting for slice-002e, as decided 2026-12-07 ("yes, with
   2e"), now moved forward; 1.12.0, too new (above).
2. **The tier:** "Integration, e2e later": the real binary with `TEST_DALBO_STORE_DIR`, never real
   git; slice-002e's e2e tier runs the same `.feature` files with real git, fenced off (devalbo,
   2026-12-10). Rejected: real git here; it stays e2e's alone (AGENTS.md).
3. **By hand:** "Never required, allowed": a plan has no required commands for devalbo; devalbo
   may still run a scenario's commands, reading each `Then` (devalbo, 2026-12-10). Rejected:
   validation by hand as a required step.
4. **slice-002a2 after this:** "Its commands become Gherkin tests": its ten validation steps
   become its scenarios, no hand run (devalbo, 2026-12-10). Done in 002a2, once 002a3 has landed
   on slice-002a and 002a2 has merged it; not here.
5. **`slice start`'s and `slices`' scenarios that need git:** written now, tagged `@e2e`, skipped
   here, run by slice-002e (proposed; agreed by cl-rv1, 2026-12-10). Rejected: a stand-in `git` on
   `PATH` answering from a script (it isn't real git, but it's a second git to keep true to the
   real one, and e2e is where git is decided).
6. **The `.md` contracts replaced, not kept beside** (proposed; cl-rv1, 2026-12-10: "one copy, the
   one that runs"). Rejected: Markdown kept for reading beside the `.feature` files (two copies
   drift, and a `.feature` file reads as plain text).
7. **The plan's place:** on the slice branch, at `docs/dalbo/system-of-record/slices/slice-002a3/`
   (devalbo, 2026-12-10: "part's plans and main docs should sit on slice branch").

## How it's checked

- **The unit tests at 100% coverage**, as now: this part changes no `src/` file except as moving
  `bin.test.ts`'s helpers needs, so coverage holds as it is. The step definitions are test code,
  outside coverage, as the other helpers are.
- **Every scenario passes in `pnpm check`**, on Node 26, each in a fresh workspace and store, the
  `@e2e` ones skipped; a change to a feature alone reruns them (moon's inputs, above). Each
  contract entry that wasn't run when it was written (ADD-05, ADD-07, ALL-05, ALL-09, ALL-10, and
  the others its contract says) is run for the first time by its scenario; one that comes back
  otherwise than its entry says is raised to devalbo, never quietly rewritten to pass.
- **No entry lost in the conversion:** the ids in the `*.md` tables at `f419fea` (69) and the
  `@<ID>` tags in the `.feature` files are compared as sets, by cl-vk7 reading both, and must be
  the same; each scenario has exactly one id tag, and no id is tagged twice. The result, with the
  23 `@e2e` ids, goes into the features README's "Where they stand".
- **A scenario fails when dalbo's words do:** one entry's words changed on a scratch copy, its
  scenario fails, naming the line; one word, and `…` stretched over a line break, each tried; then
  put back.
- **`bin.test.ts` stays**, on the shared helpers, until 002a2 turns its validation into scenarios.
- **Its cost:** each scenario spawns the binary once or more, each run opening both stores, about
  46 scenarios run here. `pnpm check`'s time before and after is recorded in the review's back and
  forth. More than two minutes added is too much; then the scenarios of a feature run concurrently
  (quickpickle's `concurrentTags`, each scenario already in its own workspace and store), feature
  files already running in parallel as vitest's files do. If that isn't enough, it's raised to
  devalbo before landing.
- **By hand:** nothing required. devalbo may run any scenario's commands, reading each `Then`.
