# dalbo for bfg-mono-repo

dalbo was built in devalbo first, so it could be tried on a small repo before bfg-mono-repo
considers it. This page maps bfg's pieces onto dalbo's, and says plainly where dalbo falls short.

**Sources.** bfg's numbers come from a review on 2026-12-02, corrected by a bfg agent's review of
bfg's `main` at d45466ee7 on 2026-12-03. Check them against bfg as it is now before relying on them.

**Verdict for now: don't trial dalbo in bfg yet.** It lacks stages, ratcheted approvals and a load
lock across processes, so it can't stand in for what bfg runs. A trial would only compare moon with
turbo on a much smaller set of checks. [roadmap.md](./roadmap.md) plans each gap. The one useful
step today needs none of them: compare `dalbo times` with turbo's summaries on a single package.

## bfg's baseline

- **63 packages** (64 with the root), **878 scripts, 851 of them identical copies**.
- A **478-line root `turbo.json`** and **30 per-package** ones.
- **Nine `*.approved.json` files.**
- **About 60 checks** (`tooling/scripts`' `checks/names.ts`).
- **Stages (slice-281):** the static checks all run, each to its end. Builds and tests start only if
  every static check passed. A stage that didn't run is reported as skipped, never as a pass.
- **A load lock across processes:** one heavy slot and two quick slots per machine, shared by every
  worktree's run, with a queue, a wait for the machine's load, and reports of a holder that looks
  stuck. **slice-282** (half built) adds a worker pool across processes: about 80% of the cores,
  claimed by each task when it starts and released when it ends.
- **Caching:** turbo's cache is shared by every worktree.

## What maps onto what

| bfg today                                               | dalbo                                                                                                                             |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| A check's script copied into every package (851 copies) | One moon task per check, inherited by kind (a tag). A package's `moon.yml` is usually one line.                                  |
| A root `turbo.json` plus 30 per-package ones            | `.moon/tasks/*.yml` per kind, plus a package's `moon.yml` only where its wiring differs.                                         |
| A check that a package hasn't forgotten a script        | Not needed: a package can't forget an inherited task. It opts out with a reasoned exception.                                     |
| Approvals that **skip** a file or check                 | `package.json` `"check".except`, each with a required `why`. `dalbo exceptions` rolls them up.                                    |
| Approvals that are **ratchets** (most of them)          | **No equivalent.** A ratchet is a count per package and smell (`raw-type: 1737`) that may only go down. Exceptions can't say it. |
| Fixtures that prove a check fails                       | The same idea: `tests/fixtures/<check>/<case>/`, run against the real tool by dalbo's tests.                                      |
| Node versions drifting between machines                 | moon's toolchain pins Node and pnpm through proto for every task.                                                                |
| `pnpm candidate` / `pnpm land`                          | `dalbo candidate` / `dalbo land`: the same transaction, cut to its core (below).                                                   |
| Task timings                                            | `dalbo times`: a history of every run on the machine, shared across worktrees, with cache hits counted apart.                     |

## Where dalbo differs, and falls short

### How a run runs

- **No stages.** Every dalbo task has `allowFailure: true`, so every check runs every time, and tests
  run even when lint failed. moon doesn't gate one set of tasks on another set's results.
- **Skips:** a whole-check exception records `skipped`, which is never counted as a pass (fixed
  2026-12-03; before that it recorded a pass). Skips are listed in the verdict, with their count.
- **No test kinds.** bfg runs unit, integration, property, conformance and browser tests as separate
  turbo tasks, placed by a repo test. dalbo runs tests only through `coverage`.
- **No quick mode.** bfg's `--quick` (slice-190, slice-236) runs every check for the changed
  packages, typecheck for the packages that depend on them, and the integration and conformance
  tests they reach. `--uncommitted` leaves no checks note. moon's `--affected` gets partway.
- **Cache per worktree.** moon's local cache lives in each worktree, so each worktree's first run is
  a full one. With six or more worktrees, that's a regression from turbo's shared cache. A shared
  bazel-remote cache might close it (roadmap).

### Serialising and budgeting

- **moon's `options.mutex` holds within one moon process only.** It doesn't stop a second
  worktree's moon from running the same task beside it. An open moon issue,
  [#2802](https://github.com/moonrepo/moon/issues/2802), asks for machine-wide mutexes with a
  permit count.
- **moon has no counting semaphore**, in a run or across runs. `--concurrency` caps the number of
  tasks in one run, not the Vitest workers inside each, and knows nothing of other worktrees.
- **So dalbo needs a lock outside moon that every heavy task goes through**: bfg's load lock and
  slice-282's claims, or a port of them. None of the moon options does this.

### Checks

dalbo has 6: `typecheck`, `lint`, `format`, `css`, `coverage`, `e2e`. bfg has about 60. Missing:

- **Source-only:** closed-sets, code-smells, folder-sizes, complexity, tests-kept, tests-only,
  story-parity, lint-disables-approved, coverage-exclusions-approved, no-old-repo-paths,
  config-by-convention, no-dependency-cycle, commit-messages, layer-rule (moon's
  `enforceLayerRelationships` covers the package level only), doc-links, one version per dependency,
  dead code.
- **Against a build (the publish chain):** build-output, exports-resolve, types-resolve,
  package-lint, pack, tarball-contents, dev-profiles-left-out, consumer-installs, consumer-tree,
  consumer-imports, consumer-types.
- **Records that must stay current:** conformance-fixtures-current, spec-schema-current,
  wire-format-unchanged, package-graph-current, game-manifests.
- **Release:** on-main through not-on-origin, tag-command, and `publish:check`.

### e2e

dalbo's `e2e` builds the site and serves it on one fixed port. bfg's e2e has guards dalbo doesn't:
`--expect`, `--keep-in`, the main and branch servers, and refusing a server that started before a
dependency changed. A single fixed port doesn't fit dev servers the user runs.

### Reports

bfg's agents report from `checks:report`, the HTML run report, the closing lines and the live
status. dalbo writes `.check/<check>.json` and a verdict line; nothing feeds bfg's reports.

### candidate and land

Left out of dalbo's v0:

- risk ratings and `merge:classify`, and risk in the merge record
- the checks note on branch tips
- the docs-only waiver (slice-199)
- refusing a commit body, with its allow flag
- the load lock
- attempt counting, and `--retry` / `--record`. bfg's retry reruns only what failed, on the same
  candidate, records it as attempt 2, and refuses when stages were skipped. A cached moon rerun runs
  the same tasks but records no attempt and refuses nothing.
- fixture-bundle runs

### Rules that differ between the repos

- **Commit messages:** devalbo enforces them with commitlint from a tracked `.githooks/commit-msg`,
  installed by `dalbo hooks install`, which sets `core.hooksPath` (git config every worktree shares).
  bfg has its own `commit-messages` check and no `.githooks`, and its sessions don't write git
  config. In bfg, `hooks install` would stay off.
- **Real git in tests:** devalbo forbids it, even in temporary repos. bfg's release and merge
  integration tests use scripted temporary repos on purpose. dalbo's rule is devalbo's; it holds for
  unit tests in both.
- **Who runs the full check:** in bfg, senders run `--quick` only, and only clanker-1's candidate
  runs the full check. `candidate` is clanker-1's and `land` the user's.
- **Running tools directly:** bfg allows light checks (the compiler in one package, the formatter,
  one test file) and its agents compile after each step.
- **Inline lint disables:** bfg forbids them except those listed in `lint-disables.approved.json`,
  which a check enforces. dalbo only asks for a reason.
- **Tools:** both use tsc, oxlint, oxfmt, Vitest, Playwright, Zod at boundaries, jsdom and Testing
  Library. Whether bfg uses stylelint the same way is unchecked.

## Outside dependencies a trial would add

**moon, proto and commitlint** are new to bfg. Each needs the user's approval before a trial.

## Packaging

dalbo isn't packaged for another repo yet:

- Its moon tasks call `$workspaceRoot/packages/dalbo/bin/dalbo.ts` by path.
- It finds tools in the package's or the root's `node_modules/.bin`.
- Its kinds are devalbo's (`tool`, `library`, `lab-app`, `site`).

The design record, [the origin record](./design/000-origins.md), has the moon spike's results and a turbo
fallback if moon doesn't hold up in bfg.
