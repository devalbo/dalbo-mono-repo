# Best practices

For people and agents working in a repo that dalbo checks. Each rule comes with its reason, so you can
tell when a case falls outside it. Some are devalbo's own policy rather than dalbo's, and say so;
bfg-mono-repo differs on those ([for-bfg.md](./for-bfg.md), "Rules that differ").

## Running checks

- **Run the check your repo asks for before you say work is done**, and report its verdict as it
  is. In devalbo that's `pnpm check`. (In bfg, senders run `--quick` and only the candidate runs the
  full check; dalbo has no quick mode yet.) If it failed, say which checks failed and quote the
  finding; don't summarise a failure as "mostly passing".
- **A skip is not a pass.** A whole-check exception records `skipped`, and the verdict counts skips
  apart ("1 skipped by exception"). Report them as skipped.
- **Take the verdict from dalbo or moon, not from the tool run directly.** `oxlint .` in a package
  skips the package's exceptions, the root config and the result file, so it can disagree with the
  real check. A light direct run (the compiler in one package, the formatter, one test file) is fine
  as a quick loop while you work. Don't report it as the check's result.
- **Trust the cache, but know what it keys on.** A task reruns when its inputs change (the
  package's `src/` and `tests/`, its configs, dalbo's own source). If a check reads a file that isn't
  an input, a stale pass can replay. Add the file to the task's inputs; don't make a habit of
  `--force`.
- **Failed tasks are never cached**, so a failing check always reruns. That's not something to
  work around.
- **Read the tool's own report for details.** The result file gives the verdict and counts. The
  file it names in `reports` has every finding, with file and line.

## Exceptions

- **An exception is a decision, not a fix.** Fix the finding when you can. Add an exception only
  when the check is wrong for that code, and say why in a sentence a reviewer can judge: what the
  code does, why the check can't apply, and what covers it instead.
  - Good: `"drives a real canvas; jsdom has none. Covered by the e2e test"`.
  - Not good: `"flaky"`, `"TODO"`, `"needed"`.
- **Keep exceptions as narrow as they can be.** Name files (for `lint` and `coverage`) rather than
  excepting the whole check, and put the code that can't be covered in a file of its own, so that
  file is all the exception names.
- **Never lower `coverageMinimum` to get a pass.** Uncovered code is either untested or
  unreachable. Test it, delete it, or move it into a file-scoped exception with a reason.
- **Inline disables are exceptions too.** Avoid them. If one is unavoidable, give it the same kind of
  reason, on the line above it, and get it approved. dalbo doesn't enforce this yet, and doesn't list
  disables in `dalbo exceptions`, so reviewers have to look for them. (bfg forbids them outright except
  from an approved list its check enforces; dalbo plans the same, roadmap Phase 6.)
- **Review exceptions as a set now and then** (`pnpm check:exceptions`). One reads fine alone; ten
  for the same reason means a rule or a design is wrong.

## Wiring

- **A new package needs only a `moon.yml` with its tag and layer.** If you find yourself copying a
  script or task into it, the kind is missing something. Fix the kind's task file instead.
- **Put a package-specific task change in its `moon.yml`, and a policy change in `package.json`.**
  Inputs, dependencies and commands belong to moon. What the package is excused from, and why, is
  dalbo's.
- **Shared resources get a moon mutex, within one run.** Tasks that use one fixed port, a device or
  a single database run one at a time with `options.mutex: "<name>"`, while everything else stays
  parallel. The mutex is held only inside one moon process: a second worktree's run doesn't see it
  ([moon#2802](https://github.com/moonrepo/moon/issues/2802)). moon also has no counting semaphore
  ("at most N at once"). `--concurrency` caps the tasks in one run, not the workers inside them, and
  knows nothing of other runs. A machine-wide budget needs a lock outside moon (roadmap Phase 3).
- **Pin the toolchain in moon** (`.moon/toolchains.yml`). Tasks then run on the repo's Node and
  pnpm whatever the shell has, so local, worktree and CI runs agree.

## Changing dalbo

- **A check that can't fail checks nothing.** Every new or changed check needs a fixture built to
  fail it, and a case in `tests/fixtures.test.ts`. See [adding-a-check.md](./adding-a-check.md).
- **Keep results small and stable.** Counts are numbers worth trending; details stay in the tool's
  own report. Changing a result's shape breaks the history's comparisons, so treat it like an API.
- **Report expected failures as `CommandResult` errors with a code, and throw only on bugs.** A
  missing config is an error code. An impossible state is an exception.
- **Never run real git in unit tests.** Use the fakes in `tests/helpers/`. Real git picks up the
  developer's config, hooks and global state, and can write to the repo under test. devalbo goes
  further, by its own policy: no real git in any test, not even a temporary repo. (bfg's integration
  tests use scripted temporary repos on purpose.)

## For agents

- **Check, then claim.** Run `pnpm check` (or the moon targets you touched) and quote the verdict
  line. If you couldn't run it, say so.
- **Exit code 2 means setup, not code.** Read the error code. `MANIFEST_INVALID` is usually an
  exception without a `why`, or a `files` list on a check that can't take one.
- **Don't add an exception to finish a task.** If a finding can't be fixed in scope, stop and
  report it with a proposed exception and reason for a person to approve.
- **Don't run `candidate` or `land` unless you've been told to merge.** They write git refs,
  worktrees and `main`.
- **Leave `.check/` and the history alone.** They're outputs. Editing a result file changes the
  verdict without changing the code.
- **Worktrees are fine.** The history is shared by every worktree on the machine, and a run from
  yours is tagged `worktree`. moon's cache is per worktree, so the first run there is a full one, and
  nothing stops several worktrees' runs from loading the machine at once.
- **Don't write git config.** `dalbo hooks install` (run by `prepare`) sets `core.hooksPath` only when
  it differs, and that's the one git write dalbo makes outside `candidate` and `land`. In a repo whose
  sessions write no git config, keep it off.
