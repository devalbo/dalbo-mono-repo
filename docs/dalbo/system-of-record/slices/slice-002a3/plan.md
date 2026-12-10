# slice-002a3's plan: every command's contract a Gherkin feature, run as integration tests

Template: plan, version 1, 2026-12-09T23:48Z.

Author: cl-vk7. Requester: devalbo.
Reviewer: cl-rv1.

## What it changes, and why

devalbo, 2026-12-10, amending slice-002's plan (`c285202`, "Amended, 2026-12-10: every command
tested in Gherkin"): "with this new slice review system and someone reviewing the implementation
and someone else reviewing the verification, i don't feel as inclined to require it... but i would
like integration tests of each of these commands, driven by a gherkin syntax". This part, of
slice-002a, on `slice-002a3-gherkin-integration-tests` from slice-002a at `f419fea`, changes:

- **`packages/dalbo/package.json`:** `quickpickle` 1.11.2, a dev dependency (approved 2026-12-07:
  "good with quickpickle"). Its peer `vitest` is the repo's 5.1.2 (it asks `^1.0.0 || >=2.0.0`);
  its peer `pixelmatch` is optional and not added. It brings `@cucumber/gherkin`,
  `@cucumber/messages`, `@cucumber/cucumber-expressions`, `@cucumber/tag-expressions`, `js-yaml`,
  `lodash`, `lodash-es`, `pngjs` and a few small others with it.
- **`packages/dalbo/vitest.config.ts`:** quickpickle's plugin; the `.feature` files in
  `docs/dalbo/features/` included beside `tests/**/*.test.ts`, so `pnpm check` runs them; the
  step definitions as a setup file.
- **`packages/dalbo/tests/integration/steps.ts`** (new): the fixed set of steps, on the real
  binary with `TEST_DALBO_STORE_DIR`, never real git, as `bin.test.ts` runs it (its workspace,
  spawn and relay moved to `tests/helpers/` and shared):
  - **Given** a fresh repo with a store of its own (each scenario's, implied by the Background);
    and the few a contract needs to set up, each named in this plan before it's added: "the repo's
    `.nvmrc` asks for Node <n>" (ALL-04), "`<path>` holds:" with the text (a plan to start from),
    "the store's Evolu folder is read-only" (ALL-09), "outside the repo" (ALL-03).
  - **When** `I run "<command>"`: the literal command, as it's pasted, `pnpm dalbo …` with any
    `NAME=value` before it set for that run alone.
  - **Then** `it prints:` (stdout) and `it says on stderr:`, each with the text, `…` matching what
    varies within a line (an id, a hash, a time, a path), as the contracts write it; `it exits
    <n>`; and what the store holds, read through dalbo's own store adapters, never a write:
    `the store holds <n> <fact type> facts` and `slices lists:` with the lines.
- **`docs/dalbo/features/*.md` become `*.feature`**, one per command, as they stand at `f419fea`
  (slice-002a1's words): each table row a scenario tagged with its id (`@ADD-04`), its "Given" the
  Given steps, the command the When, "Comes back" and "Exit" the Thens. The prose above each table
  goes into the Feature's description, unchanged. The "Test" column goes: the scenario is the
  test; a unit test that also holds an entry is named in a comment above it. The README stays,
  indexing the `.feature` files, with "How a contract is kept" brought to them. No entry's words
  change: no command says anything new, so no contract changes.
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
   steps, the contracts as `.feature` files (devalbo, 2026-12-10). Rejected: waiting for
   slice-002e, as decided 2026-12-07 ("yes, with 2e"), now moved forward.
2. **The tier:** "Integration, e2e later": the real binary with `TEST_DALBO_STORE_DIR`, never real
   git; slice-002e's e2e tier runs the same `.feature` files with real git, fenced off (devalbo,
   2026-12-10). Rejected: real git here; it stays e2e's alone (AGENTS.md).
3. **By hand:** "Never required, allowed": a plan has no required commands for devalbo; devalbo
   may still run a scenario's commands, reading each `Then` (devalbo, 2026-12-10). Rejected:
   validation by hand as a required step.
4. **slice-002a2 after this:** "Its commands become Gherkin tests": its ten validation steps
   become its scenarios, no hand run (devalbo, 2026-12-10). Done in 002a2, once 002a3 has landed
   on slice-002a and 002a2 has merged it; not here.
5. **Not asked yet, proposed: `slice start`'s scenarios that need git.** `slice start` asks git
   (`git rev-parse`, the branches) and the integration tier may not run real git, so the START
   entries that reach git can't pass here. Proposed: each is written now, tagged `@e2e`, and the
   integration tier skips that tag (quickpickle's `skipTags`); slice-002e runs them. A START
   entry refused before git is asked runs here, untagged. Rejected: a stand-in `git` on `PATH`
   answering from a script (it isn't real git, but it's a second git to keep true to the real
   one, and e2e is where git is decided).
6. **Not asked yet, proposed: the `.md` contracts replaced, not kept beside.** One copy of each
   contract, the one that runs. Rejected: Markdown kept for reading beside the `.feature` files
   (two copies drift, and a `.feature` file reads as plain text).

## How it's checked

- **The unit tests at 100% coverage**, as now: this part changes no `src/` file except as moving
  `bin.test.ts`'s helpers needs, so coverage holds as it is. The step definitions are test code,
  outside coverage, as the other helpers are.
- **Every scenario passes in `pnpm check`**, on Node 26, each in a fresh workspace and store, the
  `@e2e` ones skipped. Each contract entry that wasn't run when it was written (ADD-05, ADD-07,
  ALL-05, ALL-09, ALL-10, and the others its contract says) is run for the first time by its
  scenario; one that comes back otherwise than its entry says is raised to devalbo, never
  quietly rewritten to pass.
- **A scenario fails when dalbo's words do:** one entry's words changed on a scratch copy, its
  scenario fails, naming the line; then put back.
- **`bin.test.ts` stays**, on the shared helpers, until 002a2 turns its validation into scenarios.
- **Its cost:** each scenario spawns the binary, each run opening both stores; `pnpm check`'s
  time before and after is recorded in the story.
- **By hand:** nothing required. devalbo may run any scenario's commands, reading each `Then`.
