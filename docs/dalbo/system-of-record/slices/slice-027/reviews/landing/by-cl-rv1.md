# slice-027-deps-latest: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-ops1 (msg 182). Reviewer, its author: cl-rv1. Slice: slice-027, every dependency brought up to date, one
writer.

## Round 1, 2026-12-20, on `a225ef5` (tree `03be74a`): approved, no finding

**Read:** the code the new versions asked for, from `main` at `20da173`, not the versions themselves, which are
devalbo's approval (Design 1): Design 4's `/pnpm-lock.yaml` in the tasks' inputs (`f834006`), step 5's zod and
`consistent-return` changes (`0ba6a97`), and the docs (`a66e97e`). My own worktree moved to `a225ef5`, detached, and
`pnpm install --frozen-lockfile --offline --silent` run there.

**Started from cl-ops1's seven probes** (msg 182) and tried only new cases (merging.md 2):

1. **Design 4 reaches every task, inherited ones too:** each task in `.moon/tasks/*.yml`, `moon.yml` and the packages'
   `moon.yml` read for the lockfile; `dalbo:coverage`, which names only `@group(docs)` in its own file, asked of moon
   (`moon task dalbo:coverage --json`): its resolved inputs hold `/pnpm-lock.yaml`, by inheritance. `format` and
   `secrets-scan` take it by their globs. Every task keyed on it.
2. **zod 4's `error` keeps a refine's own words:** a probe with the installed zod, a `.refine(() => false, { error })`
   parsed, its issue's message the words given. Five unit test files read the renamed messages (`sliceSet`,
   `sliceView`, `signing`, `migrateRebuild`, `import`), and pass.
3. **`make` in `onTheTree.ts`, no longer `async`:** a throw before its promise is now thrown, not a rejection; both
   callers, `import.ts:99` and `init.ts:119`, `await` it inside an async function, so they see the same. The rebuild and
   store unit tests: 22 files, 190 passed, 1 expected fail.
4. **`.nvmrc` at `26.15.1`, Node 26.14.0 here:** dalbo still runs, as `nodeVersion.ts` compares the major alone (its
   pattern takes `26.15.1`); `nvm use` now picks the patch. As designed, said only so no one reads `.nvmrc`'s patch as
   dalbo's floor.
5. **The package's checks at the head:** typecheck and lint of `packages/dalbo`, both clean.

**Not run:** `pnpm check` whole; cl-ops1 ran it at the head (msg 182), and the checks above are the ones the changed code
meets.

**Verdict: approved.** No finding.
