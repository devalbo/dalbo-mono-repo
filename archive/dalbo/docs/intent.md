# Intent and goals

## The problem it solves

In a monorepo with no checker of its own, each check's plumbing is copied into every package. In
bfg-mono-repo (counted 2026-12-02), 64 packages carried 878 scripts, and **851 were copies**: the
same `layer-rule`, `doc-links` and `typecheck` scripts in 62–63 packages each. Around them sat a
478-line `turbo.json`, 33 per-package ones, nine `*.approved.json` files, a package registry, and a
check whose only job was to catch a package that forgot to copy a script. The checks themselves were
good. The plumbing was all maintained by hand, and every new package or check multiplied it.

dalbo's answer: **define each check once, give it to packages by kind, and let a package say only how
it differs, and why.**

## Goals

1. **One command.** `dalbo` runs every check. Single checks and single packages are moon targets
   (`moon run <project>:<check>`).
2. **Checks by kind.** A package's kind is its moon tag (`tool`, `library`, `lab-app`, `site`). The
   kind decides which checks it gets, with no per-package config.
3. **Only differences are configured, and every difference has a reason.** A package's
   `package.json` `"check"` key holds exceptions and a coverage minimum, nothing else. An exception
   without a `why` is invalid, and the run stops.
4. **Exceptions are visible.** A skipped check still writes a result that says why. `dalbo
   exceptions` lists every exception in the repo in one place for review.
5. **Every check proves it can fail.** Each check has a fixture package built to fail it, and
   dalbo's own tests run the real tool against it. A check that can't fail checks nothing.
6. **Timing across every run.** Every task's duration, cache hit or miss, and finding is appended to
   a history on the machine, shared by every clone and worktree of the repo. `dalbo times` shows
   median and p95 per task, with cache hits counted apart.
7. **Wrap the real tools, don't reimplement them.** tsc, oxlint, oxfmt, stylelint, Vitest and
   Playwright do the checking. Their native reports are kept as they are, and dalbo points at them.
8. **Merges are transactions.** A merge into `main` is built as git objects, checked in a worktree
   of its own, and landed by a fast-forward, so `main`'s folder never holds a half-done merge.

## Non-goals

- **Not a task runner.** moon schedules, caches, orders and parallelises. dalbo only defines what a
  check does and how its result reads.
- **Not a linter or test framework.** It adds no rules. A rule belongs in the tool's config
  (`.oxlintrc.json`, `.stylelintrc.json`, `vitest.config.ts`).
- **No dashboard service.** Timing history stays on the machine, in a file.
- **No auto-fixing.** Checks never write source files. `pnpm format` writes; the `format` check only
  reports.

## The rules dalbo follows itself

dalbo is held to the same checks it runs, and the same doctrine as the code it checks:

- **Expected failures are values; bugs throw.** Commands return
  `CommandResult<T> = {success: true, data} | {success: false, error: {code, message}}`, with a
  fixed set of error codes. Only a programming error throws.
- **Schemas at every boundary.** `package.json` policy, result files, moon's run report and each
  tool's report are parsed with Zod. A malformed one is `REPORT_INVALID` or `MANIFEST_INVALID`, not a
  crash later on.
- **Everything outside dalbo is a port.** Processes, files, git and the environment come in through a
  `Context`, so every command runs in unit tests against fakes. **No test runs git**, not even in a
  temp repo: merges are tested against an in-memory repo, and the git adapter by the arguments it
  hands git.
- **100% coverage**, the same default every package gets.
