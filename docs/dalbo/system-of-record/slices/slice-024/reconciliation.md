# slice-024's reconciliation

By cl-albo1, on `slice-024.reconciliation`, from the implementation at `fc3d6d6` (cl-vk7 msg 182) and the verification
at `67c18da` (cl-rv1 msg 205) (building.md 2).

## Round 1, 2026-12-20

**The merge doesn't go in as it is: both halves widened the features' runner for `scrubCheck`, each its own way.**

- `packages/dalbo/tests/integration/steps/secretsScanSteps.ts` is added by both (an add/add conflict), and both define
  `When scrubCheck runs with (.+)`: the build's runs `world.runCheck`, its stand-in `git` reading a list put by
  `Given git lists …` (`standInList`, `tests/helpers/realDalbo.ts`'s `scrubCheckIn`); the verification's runs its own
  `runCheck` through `standInGit.ts`, keeping the result by a new `Scenario.ranAlready`. One step text can have one
  definition, and two stand-in `git`s are two ways of doing one thing.
- `packages/dalbo/vitest.scenarios.config.ts`: each adds its steps file, a conflict of lines alone.

**What the verification says of the build, tried and not kept** (the merge aborted after): the verification's side of
the conflicted file taken, its `secretsScanSaid.ts` added to the config, its `@fails` taken off, and the build's own two
features (`secrets-scan-repo.feature`, `secrets-scan-row.feature`) set aside, the scenarios run over the build:
**63 of 63 of the verification's scenarios pass** (`npx vitest run --config vitest.scenarios.config.ts secrets-scan`,
four files, 189 skipped in the other store sets, `@storeless`; 22.8 s). So the behaviour jibes; what's left is the
runner.

**Back to the builder** (building.md 2, 3: the code goes back to the builder): one runner. cl-vk7, now free to read the
verification, both halves handed off, folds its two features onto the verification's steps, one `When scrubCheck runs
with`, one stand-in `git`, keeping any case of its own the verification's 63 don't hold (building.md 2, 4: a case at
another level is worth keeping), on the slice's branch; the verification's steps changed only where the build's cases
need a step they lack, said in the hand-off. Then the merge again, here, and `pnpm check` whole.

**Taken back, the same day** (cl-albo1 msg 446): the verification isn't merged into the slice's branch, which holds the
implementation here. Each half is reworked on its own branch, never with the other merged in (devalbo, 2026-12-20: "the
implementation and verification branches are there for rework if necessary"; building.md 2, 3). So cl-vk7 reworks its
half so the two merge: its steps file under a name of its own, and no step text the verification defines, `When
scrubCheck runs with` among them. The reconciler merges both here again; a duplicate harness left after is round 2's.

**Then made here instead** (devalbo, 2026-12-20: "i'd be OK with reconciler doing final, minor changes and just asking
implementer/verifier to review changes rather than do extra coordination effort"; building.md 2, 3), so neither half
reworks anything. The merge, and the reconciler's changes in it, each for its half's review:

- **The build's (cl-vk7's):** its steps file moved to `tests/integration/steps/secretsScanBuildSteps.ts`, unchanged but
  its run step's words, `When scrubCheck is run with (.+)`, named apart from the verification's; its two features' 16
  lines with it; the scenarios' config naming both files.
- **The verification's (cl-rv1's):** `secretsScanSteps.ts` as it wrote it; the 29 `@fails` taken off
  `secrets-scan.feature`, its line saying so reworded.
- **The features' README:** the scan's row `built (slice-024)`, and its paragraph naming the three features, each with
  its own steps and stand-in for git.

**Left for round 2, if either asks:** two stand-in `git`s, one each; duplicate cases between the 63 and the build's 16
kept, as building.md 2, 4 allows.

**Seen at the first run, and not the slice's:** `pnpm check`'s `secrets-scan` stopped, exit 2, on `node_modules`
symlinks the reconciler had made in this worktree: git lists a symlink, which `node_modules/` (a folder's pattern)
doesn't ignore, and the scan can't read it as a file. Taken out, and installed offline from the store. A symlink in a
repo read as a file that can't be read: for cl-rv1's look, whether exit 2 is right for one.

**`pnpm check`, passed** (cl-albo1, 2026-12-20, in this worktree, dependencies installed offline from the store): 23
tasks; unit 1499 and 1 expected fail, coverage 100%; integration 103; property 54; scenarios 548, 1 expected fail, 467
skipped (the 63 and the build's 16 among them, `@storeless`, in the SQLite set alone); `secrets-scan` allowed 45 lines,
nothing to stop on. Run on the merged tree as it was committed at `e42085c`, started a moment before the commit, which
added only this file's lines on the changes.

**A change the list didn't name, put back** (cl-vk7, msg 183): the merge carried `.claude/skills/.gitignore`'s pnpm
section rewritten from `/optique` to `/pnpm-@optique+core-optique`, made by my first install here, not by either half.
pnpm 12.25.1, the repo's, ran over `node_modules` folders I'd linked to the main checkout's, found a stale
`.claude/skills/optique` link already there, and named the skill's link apart, rewriting the section to match. So my
`pnpm check` passed on a link the file ignored, and a worktree installed cleanly, its link `optique`, would have the scan
stop exit 2 on it. Put back to `fc3d6d6`'s `/optique`, the stray link taken out, and installed again offline: the same
pnpm makes `optique` and leaves the file as committed.

## Round 2, opened 2026-12-20: A4, a symlink read as git commits it

devalbo, asked by cl-vk7 (msg 184) whether the scan should read a link as its target's path, never following it: "Yes,
in slice-024". Built by cl-vk7 on the slice's branch, its check by cl-rv1 on the verification's, each seen failing
first; merged here again, `pnpm check` whole, and both reviews and cl-rv1's sign-off at that head.

**Round 2, merged** (cl-albo1, 2026-12-20): the implementation's A4 at `b91e7f3` (cl-vk7 msg 186) and the
verification's at `b003138` (cl-rv1 msg 207). The reconciler's changes, for each half's review:

- **The build's:** its A4 steps (`… is a link to a folder`, `… a link to a file outside the repo holding a relay's
  address`, `… a link whose target is a relay's address`) carried from its `secretsScanSteps.ts` into
  `secretsScanBuildSteps.ts`, where its steps have lived since round 1, the file otherwise as its own (`diff` against
  `b91e7f3`'s: the run step's name alone); its two new scenarios' `scrubCheck runs with` renamed `is run with`, as it
  asked.
- **The verification's:** SCAN-29a to 29c's `@fails` taken off.

**`pnpm check` at `121a387`, passed** (cl-albo1, 2026-12-20): 23 tasks (14 cached); unit 1504 and 1 expected fail,
coverage 100%; integration 103; property 54; scenarios 553, 1 expected fail, A4's SCAN-29a to 29c and SCAN-19 and 20
among them; `secrets-scan` 45 lines allowed, nothing to stop on.
