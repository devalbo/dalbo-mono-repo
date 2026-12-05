# dAlbo's origin record (it was `slik`, and `dbfc`, devalbo's brute-force checker)

> **The origin record**, devalbo's `docs/SLIK.md` (and `DBFC.md` before it), brought here on
> 2026-12-05 as written then, but for the name. Where it and the pages beside it differ, they
> describe the tool as built.

One tool for every check, with optional per-package config.

**Using dalbo?** Read [`packages/dalbo/docs/`](../README.md): usage, intent, best
practices, adding a check, and a guide for bfg-mono-repo. This page is the design record.

Design for review (2026-12-02). Built in devalbo first (`packages/dalbo`), shaped so it can be
pulled out and shared with bfg-mono-repo later. It lands **before M1** of
devalbo's `docs/ASTRO-UPGRADE.md`, so `apps/site` and every lab package start out under it.

## Why

bfg-mono-repo shows the cost of checks with no tool of their own: 64 packages carry 878 scripts, of
which **851 are copies** (`layer-rule`, `doc-links` and `typecheck` are each copied into 62–63
packages). On top of that: a 478-line `turbo.json` plus 33 per-package ones, nine `*.approved.json`
files, a package registry, and a check that exists only to catch a package missing a script it
should have copied. The checks themselves are good. The plumbing around them is all hand-maintained.

## Goals

1. **One CLI.** `dalbo` runs everything; `dalbo lint coverage` runs named checks; `dalbo --pkg lab-bft`
   runs one package; `dalbo --set package-gates` runs a set.
2. **Defaults by package kind.** A package declares its kind (`site`, `lab-app`, `library`,
   `tooling`) and gets that kind's checks with no further config.
3. **Optional per-package config** that holds **only the differences**: a looser limit, a disabled
   check, a coverage exclusion. **Every difference carries a `why`**; one without a reason fails.
4. **Local, rolled up.** Exceptions live in their package. `dalbo exceptions` (and a committed,
   generated `docs/quality/exceptions.md`) lists every one repo-wide, for review in one place.
5. **Every check proves it can fail.** Each check ships with a fixture package that must fail it
   (bfg's idea). The tool's own tests run the fixtures.
6. **Task times by package, across all runs** (see Timing history).
7. **Wrap, don't reimplement.** Checks call the real tools (tsc, oxlint, oxfmt, stylelint, Vitest,
   knip, syncpack, linkinator) and keep their native reports (SARIF/JSON), per TOOLING.md.

## Runner: moon spike first, turbo as the fallback

**moon** ([task inheritance](https://moonrepo.dev/docs/concepts/task-inheritance)) defines tasks once
per kind (`.moon/tasks/*.yml`, scoped by tags or layer). Every project inherits them, and an
optional `moon.yml` per project includes, excludes or overrides them. That's goals 2 and 3 natively, and
it removes the script copying, because a moon task carries its own command. turbo can't do that: it
only runs a task in a package whose `package.json` has the script.

**Spike: done 2026-12-02, moon 2.6.8.** This was a throwaway workspace (in the session scratchpad, not
this repo) with a spike-quality `check` CLI; two `lab-app` packages (the real BFT codec + tests from
`legacy/`, and a small wordle scorer with a coverage exception); and an Astro `site` package.

| Claim                                                                          | Result                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tasks inherited by tag (`inheritedBy: { tags: [...] }` in `.moon/tasks/*.yml`) | ✅ Each package's `moon.yml` is one line (`tags: ["lab-app"]`); an untagged package gets no tasks                                                                                                                                                                                                  |
| Per-project opt-out and override                                               | ✅ `workspace.inheritedTasks.exclude` drops a task; a same-name task with `options.mergeInputs: append` extends inputs. moon also adds the task file itself as an input, so editing a check's definition invalidates its cache                                                                     |
| Every check runs even when some fail                                           | ✅ `taskOptions: { allowFailure: true }` in the kind file. The verdict comes from `dalbo` reading `.check/*.json`, not moon's exit code                                                                                                                                                             |
| Cache hit restores the result file and replays logs                            | ✅ A deleted `.check/typecheck.json` came back with its original `durationMs`. **Failed tasks are never cached**, so a failing check always reruns                                                                                                                                                 |
| Run report for the timing history                                              | ✅ `.moon/cache/runReport.json`: per task the target, `duration`, `status` (`passed` / `failed` / **`cached`**) and operations. **Overwritten every run**, so `dalbo record` collects it after each run. A spike recorder + `times` report worked (median/p95, hits counted apart)                  |
| TS 7.1 beta + content mapper as a moon task                                    | ✅ The `site` kind runs `astro sync` and then `tsc --runExternalCode`; it caught an unchecked index in `.astro` frontmatter                                                                                                                                                                        |
| oxlint type-aware as a moon task                                               | ✅ Runs with the root config. Legacy BFT has **38 findings** and **92.9% lines / 85.1% branches**, input for its port interview                                                                                                                                                                    |
| Layer constraints                                                              | ✅ `constraints.enforceLayerRelationships: true`; a `library` depending on an `application` fails with a clear error                                                                                                                                                                               |
| Dependency cycles                                                              | ✅ **Refused** when the project graph is built (`project_graph::would_cycle`); the docs didn't say this outright                                                                                                                                                                                   |
| Deps inferred from `package.json`                                              | ✅ **Only with the JavaScript toolchain enabled** (`.moon/toolchains.yml`). With it, moon also **runs `pnpm install` automatically** before tasks (it can be turned off)                                                                                                                           |
| Toolchain pinning                                                              | ✅ With `node.version: 26.14.0` / `pnpm.version: 12.25.1`, tasks ran on Node 26 from proto while the shell was on Node 24. That fixes the bfg (24) vs devalbo (26) drift. Cost: **~374 MB in `~/.proto`** (proto + node + pnpm)                                                                    |
| Docker                                                                         | ⚠️ `moon docker scaffold` is useful: it copied only the site and its deps. **`moon docker file` is not usable**: it starts `FROM scratch` and then curls, pipes an unpinned remote script into bash, and guessed `typecheck` as the build. Keep our own Dockerfile; maybe use `scaffold` inside it |
| Overhead                                                                       | ✅ 0.36 s for a fully cached run (0.55 s via `npx`)                                                                                                                                                                                                                                                |

**Notes for the real build:**

- `.moon/cache` and `.check/` must be gitignored. (Docker was dropped afterwards, decision 0006, so
  the scaffold findings above are on record only.)
- Tasks call the check CLI through `$workspaceRoot/...`; the real one should be the `dalbo` bin of
  `packages/dalbo`, declared as an `implicitDeps` or a dependency so the project graph shows it.
- Not covered by the spike: behavior in git worktrees (each has its own `.moon/cache`; the history store is
  shared by design), and `moon ci` in GitHub Actions.

**Verdict: moon holds up.** Every claim the design rests on worked, apart from the generated
Dockerfile, which we don't need.

**If moon holds up:** keep it, and the spike's numbers become the case for moving bfg.
**If not:** same design on turbo. `dalbo` **generates** each package's scripts and `turbo.json` from
the kind defaults and local config, and fails if they've been edited by hand. turbo has no plugin
API, so generating its config is the only way to extend it.

Either way `dalbo` owns the parts no runner has: kinds, exceptions with a reason, the rollup, the
fail-fixtures, the timing history, and reports.

## Config (as built in v0)

**One source of truth per question.** Which checks run where is moon's: a package's kind is its
moon tag (`tags: ["lab-app"]` in its `moon.yml`), and `.moon/tasks/checks.yml` (tags `tool`,
`library`, `lab-app`, `site`) and `.moon/tasks/css.yml` (`lab-app`, `site`) say which checks each
kind inherits. There is **no `checks.config.ts`** and no `kind` field in `package.json`. The
design had both, and they would have duplicated moon.

The package's own policy sits in `package.json` under `"check"`, and only differences go there:

```jsonc
// packages/lab-svg-grayscale/package.json
"check": {
  "except": [
    { "check": "coverage", "files": ["src/arduino/templates.ts"],
      "why": "generated C template text; covered by the converter's output tests" },
    { "check": "css", "why": "no stylesheets of its own" }
  ],
  "coverageMinimum": 100
}
```

- **Every exception needs a `why`**; a blank one fails the manifest (`MANIFEST_INVALID`).
- **File exceptions** (`files`) only for checks that can take them: `lint` (oxlint
  `--ignore-pattern`) and `coverage` (`--coverage.exclude`). On any other check they're refused.
- **A whole-check exception** (no `files`) skips the check and records a **pass** whose
  `exceptionsApplied` carries the reason, so the skip appears in the verdict, the rollup and the
  history instead of vanishing. (Dropping the moon task too, with `workspace.inheritedTasks.exclude`,
  is allowed but not needed.)
- `coverageMinimum` defaults to 100. Coverage measures `src/**/*.{ts,tsx}` only: `.astro` files hold
  no logic (decision 0003), and vitest can't parse them anyway.
- `limits` (looser size/complexity limits) is deferred until bfg's limits are adopted.

Exceptions roll up into `dalbo exceptions`. The committed `docs/quality/exceptions.md` is still to
come.

**Sites** also get `build` (`astro build`) and **`e2e`** (Playwright, its JSON report at
`.check/playwright.json` via the site's own config; `.moon/tasks/site.yml`), e2e depending on build.
The build's inputs include the lab packages' sources, since it bundles them. e2e holds moon's
`mutex: "preview-port-4329"`, because Playwright serves the build on that one port; other checks
still run in parallel.
`verdict` judges check tasks by their result files and any other task (a build) by moon's status,
so a failed build fails the run.

**CLI as built:** `dalbo [all] [--force]` (moon runs every check, then `record`, then `verdict`),
`dalbo run <check>` (what the moon tasks call), `record`, `times [--project p] [--task t]`,
`verdict`, `exceptions`, and `hooks install`. The `--pkg`/`--set` filters from the goals map onto
moon targets (`moon run lab-bft:lint`), so they wait until someone misses them.

## Merges: `dalbo candidate` and `dalbo land`

bfg's candidate/land pattern (its `pnpm candidate` / `pnpm land`), cut to its core for v0 (the user,
2026-12-02). A merge into `main` is a transaction. It's built as git objects, checked in a worktree
of its own, and landed by a fast-forward. Nothing is ever staged in main's folder, so there's no
half-done merge to undo.

```sh
pnpm candidate --message "<the merge's one line>" <branch>... [--worktree <folder>]
pnpm land [--worktree <folder>]
```

`dalbo candidate` stops at the first refusal:

| Step        | Refuses (error code)                                                                                                                                                     | Changed by then                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Read     | a `--message` that isn't one line, no `main`, an unknown branch (`BRANCH_NOT_FOUND`), a commit on a branch with a body (`MESSAGE_NOT_ONE_LINE`)                          | nothing                                                                                                                                                 |
| 2. Build    | a conflict, naming the branch and files (`MERGE_CONFLICT`). `git merge-tree --write-tree` branch by branch, then `git commit-tree` with `main` and every tip as parents  | nothing but loose objects                                                                                                                               |
| 3. Worktree | a folder that isn't a detached, clean worktree of this repo (`WORKTREE_UNUSABLE`). Default `<main's folder>-merge`, made the first time, then switched to each candidate | `refs/merge/candidate` → the merge                                                                                                                      |
| 4. Check    | `pnpm install --frozen-lockfile` failing (`INSTALL_FAILED`), or `dalbo all` failing there (`CHECK_FAILED`)                                                                | the same; the worktree is at the merge                                                                                                                  |
| 5. Record   | —                                                                                                                                                                        | a row in `docs/merge-record.md` (onto, branches with tips, check time, day), committed on top of the merge; `refs/merge/candidate` → that record commit |

The merge commit is exactly the tree that was checked; the record commit only adds its row.
`refs/merge/candidate` sits outside branches and tags, so nothing pushes it.

`dalbo land`, from main's folder (or the folder `--worktree` names), refuses unless that folder has
`main` out (`NOT_ON_MAIN`) and is clean (`TREE_DIRTY`), there's a candidate (`NO_CANDIDATE`), its tip
is a record commit, which is only written after a pass (`CANDIDATE_UNCHECKED`), and the merge went
onto the `main` there now (`MAIN_MOVED`). Then `git merge --ff-only` moves main, its index and its
tree in one step, and the candidate ref is deleted.

**Left out of v0** (bfg has them): risk ratings and `merge:classify`, the checks note on branch tips,
the loadlock, `--retry` / `--record` for a second attempt (moon's cache already skips what passed),
attempt counting, and fixture-bundle runs. **Tests use fakes only** (the user, 2026-12-02): the
`MergeGit` port's CLI adapter is checked by the arguments it hands git, and the commands run
against an in-memory repo (`tests/helpers/fakeRepo.ts`). No test runs git.

## Checks: v0 and later

**v0 (needed for M1):** `typecheck` (tsc 7.1 + content mapper for `.astro`), `lint` (oxlint
type-aware), `format` (oxfmt), `css` (stylelint), `test` + `coverage` (Vitest, default 100%, per
bfg's practice; the 80% in `docs/principles` is older than that).

**Then, each as it's needed** (from the 2026-12-02 bfg review):

| Check                                                                                 | Source                                                          | When                                                         |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| bfg's lint rules + size/complexity limits (no custom plugins)                         | bfg `oxlint-config` base + `limits`                             | v0 lint config, if the spike stays on schedule; otherwise M2 |
| `exceptions-reasoned` (lint-disables and coverage exclusions approved, with a reason) | bfg approvals, made local                                       | v0: it's the tool's core rule                                |
| `one-version` (pnpm catalog, `catalogMode: strict` + syncpack)                        | bfg                                                             | once there are ≥3 packages (M2)                              |
| `dead-code` (knip)                                                                    | bfg                                                             | M2                                                           |
| `doc-links` (linkinator)                                                              | bfg                                                             | with the first package README                                |
| `layer-rule` / package boundaries                                                     | doctrine PROJECT_LAYOUT; moon constraints or `turbo boundaries` | first package with layers (M2)                               |
| commit messages (subject only, commitlint)                                            | bfg                                                             | v0: a commit-msg hook (see open questions)                   |
| bfg oxfmt style (`proseWrap: always`, sorted imports, jsdoc)                          | bfg `oxfmt-config`                                              | v0                                                           |

## Timing history

**Goal:** how long each task takes, per package, across **every run**: local runs in the main
checkout, agent worktrees, and CI.

- **Capture.** Every `dalbo` run turns on the runner's own run report (moon's run report, or
  `turbo --summarize`) and **appends the native record unchanged**, tagged with
  `{source: local|worktree|ci, worktree, machine, commit, checkVersion}`. Nothing is pruned.
- **Store.** Per machine, **outside the repo**:
  `~/.local/share/check-history/<repo-id>/` (append-only JSONL, or SQLite if querying needs it),
  shared by every worktree on the machine, so agent worktrees land beside the main checkout.
  `<repo-id>` comes from the repo's root commit, so every clone and worktree agree on it.
- **CI.** CI writes its records as a build artifact; `dalbo times import <artifact>` appends them,
  tagged `ci`.
- **CLI view.** `dalbo times` prints a table of package × task with runs, median, p95 and trend, with
  **cache hits counted separately** so a 2 ms hit doesn't hide a 40 s miss. Filters: `--pkg`,
  `--task`, `--since`, `--source`.
- **Dashboard.** `dalbo times --html` generates a local page from the same store: trend per package
  and task, the slowest tasks, cache hit rates. It's generated locally because the data never
  leaves the machine.

## Open questions

- ~~Name~~: **`dalbo`**, said "slick" (2026-12-03). It was **`dbfc`**, devalbo's brute-force
  checker, from 2026-12-02, but that was awkward to type. `dalbo` takes one left key, then three
  right. As a "slice kit", it also fits where the tool is heading: slices, backlogs and agents'
  work, as well as checks. `@devalbo/dalbo` is free; the bare npm name `dalbo` is taken by an old
  animation library, which only matters if it's published unscoped.
- ~~Commit messages~~: **subject-only, enforced by commitlint** (`body-empty`, `footer-empty`, as in
  bfg) from 2026-12-02; this drops the `Co-Authored-By` line. **dalbo installs its own hook** (no hook
  manager): `dalbo hooks install` sets `core.hooksPath` to the tracked `.githooks/` folder, whose
  `commit-msg` runs commitlint. The root `prepare` script calls it, so every install (worktrees
  included) gets the hook. The M0 commit was reworded to subject-only before the branch was pushed.
- ~~Fixtures~~: the usual convention, **`packages/dalbo/tests/fixtures/<check>/<case>/`**
  (as in ESLint plugins, typescript-eslint and oxlint). They aren't workspace or moon projects
  (`packages/*` is one level deep), so a fixture built to fail never trips a real run; dalbo's own
  tests run each check against its fixtures and pass only when they fail as expected.

## Check result contract

Neither runner knows what a check _found_; to both, a task is a command that exits and leaves
files. So every check writes one standard result file, `.check/<check>.json`, declared as the
task's **output**, so it's cached and **replayed on a cache hit**:

```json
{
  "check": "coverage",
  "package": "lab-svg-grayscale",
  "status": "pass",
  "counts": { "lines": 100, "branches": 100 },
  "exceptionsApplied": [
    {
      "files": ["src/arduino/templates.ts"],
      "why": "generated C template text; covered by converter output tests"
    }
  ],
  "reports": ["coverage/coverage-summary.json"],
  "tool": { "vitest": "5.1.2" }
}
```

- `status`: `pass` | `fail`. `counts` is check-specific numbers worth trending.
- `exceptionsApplied`: the package's exceptions this run used. These feed the rollup and the history.
- `reports`: paths to the tool's **native** outputs (SARIF, Vitest json-summary). Results point at
  them; they are never re-encoded.
- `dalbo` appends each result to the history beside the runner's timing record, so the history
  can show results over time (coverage trend, exception count, which checks fail most), not just
  durations.

## Worked examples

> Written before v0 to compare the runners. Where they mention `checks.config.ts`, a `kind` field
> or `tag-<kind>.yml` files, read the "Config (as built in v0)" section instead.

Real pieces of this repo: `typecheck` (the site variant needs `astro sync` + the content mapper),
`test`/`coverage` for brute-force-transfer (codec tests), an svg-grayscale coverage exception, and
the repo-wide `format`. The package names assume those apps survive their port interviews. moon
syntax is v1-style, to be confirmed by the spike.

### The check implementation (runner-agnostic)

The runner only ever calls `dalbo run <name>`.

```ts
// packages/dalbo/src/checks/typecheck.ts
export const typecheck = defineCheck({
  name: "typecheck",
  scope: "package",
  run: async (pkg) => {
    if (pkg.kind === "site") await pkg.exec("astro", ["sync"]); // generates .astro/types.d.ts
    const tsc = await pkg.exec("tsc", ["--noEmit", "--runExternalCode", "--pretty", "false"]);
    const errors = parseTscDiagnostics(tsc.stdout);
    return result({
      status: errors.length === 0 ? "pass" : "fail",
      counts: { errors: errors.length },
      details: errors,
    });
  },
});
```

```ts
// packages/dalbo/src/checks/coverage.ts
export const coverage = defineCheck({
  name: "coverage",
  scope: "package",
  run: async (pkg) => {
    const exempt = pkg.exceptions("coverage"); // package.json "check.except", each with a `why`
    await pkg.exec("vitest", [
      "run",
      "--coverage",
      "--coverage.reporter=json-summary",
      ...exempt.flatMap((e) => e.files.map((f) => `--coverage.exclude=${f}`)),
    ]);
    const summary = await pkg.readJson("coverage/coverage-summary.json");
    const below = metricsBelow(summary.total, pkg.config.coverageMinimum);
    return result({
      status: below.length === 0 ? "pass" : "fail",
      counts: { lines: summary.total.lines.pct, branches: summary.total.branches.pct },
      exceptionsApplied: exempt,
      reports: ["coverage/coverage-summary.json"],
    });
  },
});
```

```jsonc
// packages/lab-svg-grayscale/package.json: only how it differs
"check": {
  "kind": "lab-app",
  "except": [{ "check": "coverage", "files": ["src/arduino/templates.ts"],
               "why": "generated C template text; covered by converter output tests" }]
}
```

### turbo wiring (fallback)

Every package carries the scripts, which `dalbo` **generates** and keeps from hand edits:

```jsonc
// packages/lab-brute-force-transfer/package.json (generated)
"scripts": { "typecheck": "dalbo run typecheck", "lint": "dalbo run lint",
             "test": "dalbo run test", "coverage": "dalbo run coverage" }
```

The root `turbo.json` says how to cache and order the tasks, not what they run:

```jsonc
{
  "tasks": {
    "typecheck": {
      "inputs": ["$TURBO_DEFAULT$", "$TURBO_ROOT$/tsconfig.base.json"],
      "outputs": [".check/typecheck.json"],
    },
    "coverage": {
      "inputs": ["src/**", "tests/**", "package.json", "$TURBO_ROOT$/checks.config.ts"],
      "outputs": [".check/coverage.json", "coverage/coverage-summary.json"],
    },
    "//#format": {
      "inputs": ["$TURBO_DEFAULT$", "$TURBO_ROOT$/.oxfmtrc.json"],
      "outputs": [".check/format.json"],
    },
  },
}
```

```jsonc
// apps/site/turbo.json: a wiring difference (not a policy one)
{
  "extends": ["//"],
  "tasks": { "typecheck": { "inputs": ["$TURBO_EXTENDS$", "src/content/**", "astro.config.ts"] } },
}
```

Run: `turbo run typecheck coverage --summarize`. Timing comes from `.turbo/runs/<id>.json`, results
from `.check/*.json`.

### moon wiring (spike)

```yaml
# .moon/tasks/tag-lab-app.yml: inherited by every project tagged lab-app
fileGroups:
  sources: ["src/**/*"]
  tests: ["tests/**/*"]
tasks:
  typecheck:
    command: "dalbo run typecheck"
    inputs: ["@group(sources)", "@group(tests)", "tsconfig.json", "/tsconfig.base.json"]
    outputs: [".check/typecheck.json"]
  coverage:
    command: "dalbo run coverage"
    inputs: ["@group(sources)", "@group(tests)", "package.json", "/checks.config.ts"]
    outputs: [".check/coverage.json", "coverage/coverage-summary.json"]
```

```yaml
# .moon/tasks/tag-site.yml: the site kind adds css (and e2e), and widens typecheck's inputs
tasks:
  typecheck:
    command: "dalbo run typecheck"
    inputs: ["src/**/*", "astro.config.ts", "/tsconfig.base.json"]
    outputs: [".check/typecheck.json"]
  css:
    command: "dalbo run css"
    inputs: ["src/**/*.{css,astro}", "/.stylelintrc.json"]
    outputs: [".check/css.json"]
```

```yaml
# packages/lab-brute-force-transfer/moon.yml: all it needs
tags: ["lab-app"]
```

```yaml
# packages/lab-our-positions/moon.yml: a task-level wiring difference
tags: ["lab-app"]
tasks:
  typecheck:
    inputs: ["/apps/site/astro.config.ts"]
    options:
      mergeInputs: "append"
```

Run: `moon run :typecheck :coverage`, or `moon run lab-brute-force-transfer:coverage`.

### Adding a check (e.g. `doc-links`)

| Step                                                             | turbo                                                                           | moon                                                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Write the check (wrapping linkinator), and its must-fail fixture | same                                                                            | same                                                                                          |
| Add it to the kinds in `checks.config.ts`                        | same                                                                            | same                                                                                          |
| Wire it into the runner                                          | Regenerate scripts into every package of those kinds, plus a `turbo.json` entry | One task per `.moon/tasks/tag-<kind>.yml`                                                     |
| A package opts out                                               | `except` entry with a `why`; the generator leaves out its script                | The same `except` entry; `dalbo` writes `workspace.inheritedTasks.exclude` into its `moon.yml` |
