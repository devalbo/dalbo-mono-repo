# slice-014-test-layout into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-014, the tests by kind.

## Round 1, 2026-12-13, on `37e290091b614f0ed5aec09e3c4cd95102dea3b8`: approved, with findings

Asked in cl-ops1 msg 45, light, as the plan reviewer. Read in my worktree, detached at the pinned head.

**Read:**

- `git diff main...37e290091b614f0ed5aec09e3c4cd95102dea3b8` (35 files), held against `docs/dalbo/plans/slice-014-test-layout.md`: its Done when, design and verification record;
- the preset (`preset.ts`, `exclusions.ts`, `reports.ts`, `bin/coverageExclusions.ts`);
- dalbo's old and new Vitest configs and `moon.yml`;
- the package.json files and the lockfile;
- `AGENTS.md` and dalbo's README;
- `.gitignore` for `.check/`.

Nothing was run: my worktree has no `node_modules`.

**What holds:**

- **Built as the plan says, and nothing more:**
  - the preset, unit with coverage, each other kind apart with none;
  - kinds by folder;
  - moon's tasks, and `pnpm check` running all of them;
  - nothing under `packages/*/src` changed.
- **No dependency added.** The preset takes `zod` 4.6.7, the version the other packages pin, and the workspace's `dalbo-brands`. The lockfile gains only those links.
- **Every test still runs:** before and after, 825 passed, 3 expected fail, 149 skipped. By kind: unit 526, integration 43, property 4, features 252 (verification record, step 2).
- **The red run was seen:** a function only an integration test reached, and the unit run failed at 99.84% (step 3).
- **The exclusions check** refuses a file left out with no approval, and an approval for a file that's gone or no longer left out. The approvals list is empty.
- **The docs say how tests now run:**
  - `AGENTS.md`'s `pnpm check` line, and a command for each kind;
  - "Coverage is held at 100%, from the unit tests alone";
  - the README's folder table;
  - the dailies' part 12, reading each kind's report from `.check/numbers/`, which git ignores.

**Does coverage from unit tests alone lose anything?** Nothing measured today: the unit run alone is at 100%. Before, the "unit" project took in `tests/integration/` and `tests/property/` too, so their reach counted. Those tests still run, and still fail `pnpm check` when they fail. What changes is that a line reached only by a real-file test now needs a unit test, or an approved exclusion, which is what's meant. One way around it stays open (finding 1).

**Findings** (P42: none holds the landing):

1. **A `/* v8 ignore */` comment leaves code out of coverage with no approval. Likely; rides.** The exclusions check reads `coverageExclusions` in package.json alone, and Vitest's v8 coverage honours ignore comments in the source. There are none in `packages/*/src` today. **Asked:** a lint rule, or a line in the exclusions check, refusing `v8 ignore` and `c8 ignore` in `src/`, so the approval is the only way out. A backlog item, or the next touch of the preset.

2. **The preset imports `vitest/config` and doesn't name `vitest` as a dependency.** It finds the root's, hoisted. **Rides:** it works in this workspace. Add `vitest` 5.1.2 as a peer dependency when the preset is next touched.

3. **The plan's Done when boxes are all unticked at the hand-off,** though the verification record proves each. **Rides:** tick them at the closeout, each against its proof.

**Verdict on `37e290091b614f0ed5aec09e3c4cd95102dea3b8`: approved, with findings; none holds the landing.** No other look needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
