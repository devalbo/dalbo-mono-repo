# Roadmap: from devalbo's checker to one bfg could run

What dalbo needs before bfg-mono-repo could trial it, and what it should gain along the way. Written
2026-12-03 from a bfg agent's review ([for-bfg.md](./for-bfg.md) has the gaps). Nothing here is
started except where it says done. Each phase is a slice of its own, with its decision questions
for the user listed first.

## Principles the plan keeps

- **Wrap, don't rewrite.** Where bfg already has working code (its checks, its load lock, slice-282's
  pool), dalbo calls or ports it. A rewrite is a second thing to keep correct.
- **A skip is never a pass**, in a stage, a check or a retry.
- **Every new check gets a fixture that fails it.** That includes bfg checks brought in as wrappers.
- **Each phase is useful in devalbo too**, so it can be proved here first on a small repo.

## Done

- **The first agent skill: `dalbo-init`** (2026-12-03; design/008). Setting dalbo up in a repo, in
  order: check it runs, profiles, areas and principals, the roadmap of slices, first beliefs, slots,
  and the hooks (the maintainer's step), suggesting each for the maintainer to approve.
  `dalbo skills install` links dalbo's skills into `.claude/skills/`.
- **bfg's hand-offs** (2026-12-03; design/016, phase 1). `dalbo handoff` records the head by its
  full hash and its check (the passing `dalbo all` run at that commit, or `--docs-only`; refused
  otherwise), the user's words, tests searched and a merge note; `dalbo handoffs` shows each one's
  inferred state; `dalbo handoff show` gives its diff against main, the areas it changes, and
  whether its branch moved since. Next: reviews asked, and findings resolved with attribution.
- **Integration tests** (2026-12-03): the real binary spawned against a real store
  (`TEST_DALBO_STORE_DIR`), with no git; a closed pipe ends it quietly.
- **The roadmap, `dalbo next`, and areas of code** (2026-12-03; design/013, 015). The ordered slices
  are the roadmap (`dalbo roadmap`, `dalbo report roadmap`): placed ones first, the rest inferred from
  what each waits on; `dalbo next` gives the first ready slice. Areas of code (`dalbo area set`,
  `dalbo areas`, `dalbo report areas`) are named parts of the repo, made of moon projects and folders,
  each with one principal clanker; what a slice affects is an area, and task runs and smells map to
  areas when read. Next: hand-offs and merges by area (design/015, phase 2).
- **Clanker profiles; beliefs per clanker** (2026-12-03; design/014). Each clanker has a profile
  in dalbo (`dalbo profile set`: purpose, areas of concern; roles from `dalbo role`), and holds
  beliefs only once it has one. Beliefs are each clanker's own: refresh and drop act on yours,
  and `dalbo beliefs` shows them under each clanker's name and profile.
- **Beliefs as observations** (2026-12-03; design/014). A belief records how it was checked
  (required when verified), the values seen, and what it rests on (branches and files pinned to
  their commit, slots, other beliefs). Each is shown with what has happened since, from dalbo's
  facts and git read-only; the status report warns when something it rests on moved. The one-day
  ageing and the `stale` confidence are gone. Agents suggest belief changes; the maintainer
  approves.
- **Command lines read with Optique** (2026-12-03; usage.md, "Commands"). `@optique/core` 1.4.0,
  as in bfg's terminal client: each command declares its own words, so a misspelled or misplaced
  option is refused by name instead of ignored, and `--json` no longer swallows the word after it.
  Next: generate each command's usage from its parser, so the help can't drift from it.
- **Slices as bfg has them** (2026-12-03; design/013). `slice add` takes the next id
  (`slice-NNN`, or the parent's next child), dependencies are between added slices with loops
  refused (a parent waits on its children), `slice assign` says who builds one, and `dalbo roadmap
  [--agent a]` lists what's left, each ready or blocked. No estimates on slices.
- **Renamed: dbfc is slik** (2026-12-03), and **slik is dalbo** (2026-12-05, in its own repo;
  [README](../README.md#its-names)). Package, bin, store folders, environment variables and
  messages. A store from before moves with two `mv`s.
- **Skips are their own status** (2026-12-03). A whole-check exception records `skipped`. The
  verdict lists skips and counts them apart, and never counts them as passes.
- **Facts in a database, behind one writer API** (2026-12-03; usage.md, "Facts"). Typed facts,
  one Zod schema each, written once by content id, through a `FactStore` with two
  implementations held to one contract suite: SQLite (Drizzle on `node:sqlite`, CHECKs for every
  column type) and Evolu (each `--author` its own database, a shared group, a local relay).
  Next: `stage` facts for Phase 1, check results, and Phase 3's claims, which need SQLite: Evolu
  can't decide who gets a lock.
- **Runs, aborted ones included** (2026-12-03; usage.md, "Runs"; data.md). `dalbo all` writes
  `runStarted` before moon and `runEnded` after the verdict, and removes moon's old report first.
  A killed run shows as unfinished, a check that left no result as `missing`, and a run whose task
  facts didn't all arrive as incomplete. `dalbo runs` lists them.
- **Smells and run owners** (2026-12-03; usage.md, "Smells", "Runs"). Lint's smell pass against
  `.oxlintrc.smells.json`, recorded as `smell` facts for real lint runs; `dalbo smells`. Each run
  has an owner, and a run with no end is running, aborted or unfinished; `dalbo runs --running`.
- **Named slots, and one candidate per merge worktree** (2026-12-03; design/012). Any name is a
  slot (a lock until defined); `withSlot` holds one around any work, and `candidate` holds
  `worktree:<folder>` from prepare to record, so two candidates can't record a false pass in one
  worktree. `dalbo slots` marks the names not yet defined. **Categories:** `<category>:<thing>`
  names (`worktree:`, `schema:`, `port:`, or any prefix), defined as a whole with
  `dalbo slots set <category>: <n>`; `dalbo slots categories` lists them.
- **Hand-offs gate merges; beliefs age** (2026-12-03; design/012, 010). `candidate` refuses a
  branch not handed off at its tip, or sent back or rejected (`NOT_HANDED_OFF`). A belief not set
  or refreshed in a day is aged and the status report warns; `dalbo belief refresh` renews it.
- **Times, a trace, and the merge check on record** (2026-12-03; design/011). moon's zoneless
  times are read as UTC, task runs keep their start, and a wait that gives up is released.
  `dalbo report trace` gives every event with its actor, recipient and slice, and the links between
  them, enough to draw a graph. `candidate` and `land` record each attempt (numbered as bfg does),
  each stage's start and end, the check's run, the outcome and the landing; `dalbo report merges`
  and a status line show them.
- **The first review's answers** (2026-12-03; design/010). One squashed migration. Every fact
  about a repo names it (`repo`, from the root package.json's name), and reads and reports show
  this repo's unless `--repo` says otherwise. Beliefs are facts (`dalbo belief set|drop`,
  `dalbo beliefs`), leases renew (`dalbo renew`), and two reports more: `agents` and `beliefs`.
  Roles stay record only; skills will ship with dalbo; no status page on the site.
- **Reports with contracts** (2026-12-03; usage.md, "Reports"; design/009). `dalbo status` and
  `dalbo report status|runs|tasks|smells` render for the terminal (tables, sparklines, levels), or
  print the report object with `--json`. Each report is checked against its Zod contract before
  it's shown. The contracts are committed as JSON Schema in `contracts/reports/` with examples, and
  tests hold both to the code.
- **Coordination, comms, slots and locks** (2026-12-03; coordination.md). Slices (state, owner,
  plan, waits-on, affects, roadmap order), agent states, roles, hand-offs and verdicts, and
  messages with acks, as signed facts in the store. Comms mode: `dalbo comms send`, `inbox`, `ack`,
  `wait` (blocks until a message comes), `sent`, `thread`. Slots and locks: `dalbo slots`, `claim`,
  `release`, made atomic by `FactStore.exclusive` on SQLite. Claims end with their process or their
  lease, and waiters queue first come, first served. `dalbo all` waits for a `run` slot when one is
  defined. This is the start of Phase 3. Next: worker counts per claim, the machine-load wait, and
  stuck-holder reports.
- **Cache figures** (2026-12-03; usage.md, "The cache"). Tasks from moon's cache out of all, and
  the time it saved: each cached check's own time (its replayed `durationMs`) less the hit's. Not
  moon's `comparisonEstimate.gain`, which counts parallelism. `all` and `record` print them,
  `runEnded` keeps them, and each merge-record row has them, written by `candidate`.

## Phase 1: stages

**Gap:** every task has `allowFailure: true`, so tests run after lint failed, and nothing is skipped
for a reason.

**Plan:**

- Give each check a stage in the registry: `static` (typecheck, lint, format, css and the
  source-only checks), `test` (coverage and the test kinds), `browser` (e2e).
- `dalbo check` runs one moon run per stage. Within a stage, `allowFailure` stays, so every check
  runs to its end, as bfg's do.
- After each stage, dalbo reads that stage's verdict. If it failed, the later stages don't run. Their
  checks are written into the run record as `skipped: stage <name> failed`.
- The verdict fails when any stage was skipped, so a run with skipped stages can't pass.
- Write a run record (`.check/run.json`): its stages, each one's verdict and duration, and the
  attempt number. Phase 7's retry and reports build on it.

**Proof in devalbo:** a lint fixture that fails, showing that coverage was skipped and the run
failed.

## Phase 2: ratcheted approvals

**Gap:** most of bfg's approvals are maximum counts that may only go down. dalbo's exceptions only
skip.

**Plan:**

- Add a policy key beside `except`: `"limits": { "<check>:<counter>": <max> }`, for example
  `"code-smells:raw-type": 1737`. A check reports counts per counter. Above the limit, it fails.
- A new check, `limits-ratchet`, compares each package's limits with the merge base's, read through
  the Git port with no writes. It fails when:
  - a limit went up;
  - a limit is above today's count. The message is "lower it to N", so the sender lowers it in the
    same branch, as bfg's hand-offs do.
- `dalbo exceptions` lists limits as well, with each one's count today.
- **Migration:** a script converts bfg's `*.approved.json` into limits. It's a one-off, reviewed by
  hand.

**Decision for the user:** limits in `package.json`, beside `except` (one place per package), or kept
in `*.approved.json` files that dalbo reads (bfg's habit, smaller diffs)?

## Phase 3: a load lock across processes

**Gap:** moon's mutex holds within one process
([moon#2802](https://github.com/moonrepo/moon/issues/2802)). moon has no counting semaphore at all.
Worktrees and agents overload the machine.

**Plan:**

- Every heavy task's command goes through dalbo: `dalbo run <check>` claims workers before it starts
  the tool, and releases them when it ends, also when it fails or is killed.
- The pool is per machine, beside the timing history: the git common dir's parent, shared by every
  clone and worktree. Its size is a fraction of the cores (bfg: 80%).
- A task asks for N workers and passes what it got to the tool (Vitest's `maxWorkers`), so a long
  suite waits for its share instead of being fixed at one worker.
- Keep bfg's slots (one heavy, two quick), its queue, its wait for the machine's load before a run
  and before the browser stage, and its stuck-holder reports. Find dead holders by process id.
- ~~File locks only, so a crashed process frees its claim.~~ Built differently: slots and locks are
  facts in the machine's SQLite store (coordination.md). A claim ends with its process or its
  lease, so a crashed holder frees itself, and `dalbo all` already waits for a `run` slot.

**Decision for the user:** port bfg's load lock and slice-282's claims into dalbo as they are (after
282 lands), or keep them in bfg and have dalbo call them? Porting gives one implementation in both
repos. Calling avoids a copy until dalbo is packaged. Watch moon#2802: if moon ships machine-wide
mutexes with permits, the slots could move into moon, and only the worker claims stay dalbo's.

## Phase 4: quick mode

**Plan:** `dalbo check --quick [--base <ref>] [--uncommitted]`:

- every check for the changed packages (moon's `--affected` against the base);
- typecheck alone for the packages that depend on them (`moon query projects --downstream`);
- the integration and conformance tests the change reaches (after Phase 5's kinds);
- `--uncommitted` judges the working tree, and leaves no checks note.
- **On record for hand-offs:** a quick run is a run like any other in the store, so `dalbo handoff`
  can name the passing quick run at its head (design/012, section 3), as bfg's hand-offs quote
  their `merge:check --quick` line.

Quick runs go through Phase 1's stages and Phase 3's lock like any other run.

## Phase 5: test kinds

**Plan:**

- Split `coverage` into tasks per kind: `test-unit` (measures coverage), `test-integration`,
  `test-property`, `test-conformance`, `test-browser`.
- Each kind is found by folder (`tests/<kind>/`), so a package gets the tasks for the folders it
  has.
- A `tests-placed` check fails a test that sits outside a kind's folder, as bfg's repo test does.
- Integration tests may run real tools: bfg's scripted temporary git repos belong here. devalbo
  keeps its stricter rule (no real git in any test) as its own policy, not dalbo's.

## Phase 6: the missing checks

Brought in by wrapping bfg's existing script wherever one exists. dalbo runs it and reads a JSON
report it writes, and each one gets a fixture. In order:

1. **Source-only**, because they're cheap and run in the static stage: lint-disables-approved
   (inline disables only from an approved list), coverage-exclusions-approved, closed-sets,
   code-smells (with Phase 2's limits), folder-sizes, complexity, tests-kept, tests-only,
   story-parity, no-old-repo-paths, config-by-convention, no-dependency-cycle, commit-messages,
   doc-links, one version per dependency, dead code.
2. **Records that must stay current:** conformance-fixtures-current, spec-schema-current,
   wire-format-unchanged, package-graph-current, game-manifests.
3. **The publish chain**, as a `publish` stage after `test`: build-output, exports-resolve,
   types-resolve, package-lint, pack, tarball-contents, dev-profiles-left-out, consumer-installs,
   consumer-tree, consumer-imports, consumer-types.
4. **Release:** on-main through not-on-origin, tag-command, `publish:check`, behind the release
   command. These stay bfg's, called by dalbo's release step, not run in `check`.

## Phase 7: retry, e2e guards and reports

- **Retry:** `dalbo candidate --retry` reruns only what failed, on the same candidate, as attempt 2 in
  the run record. It refuses when stages were skipped.
- **candidate/land parity:** the docs-only waiver, refusing a commit body (with its allow flag),
  risk in the merge record, the checks note on branch tips, attempt counting.
- **e2e guards:**
  - a configurable server instead of one fixed port, so a dev server the user runs is used, not
    replaced;
  - `--expect` and `--keep-in`;
  - main and branch servers;
  - refusing a server that started before a dependency changed.
- **Reports:** dalbo writes its run record in the shape bfg's `checks:report`, HTML report, closing
  lines and live status read, or a small adapter converts it. Agents keep reporting the way they do
  today.

## Phase 8: a cache shared by worktrees

moon can use a self-hosted bazel-remote cache
([moon's remote cache guide](https://moonrepo.dev/docs/guides/remote-cache)). One per machine,
shared by every worktree, would bring back turbo's shared cache.

**Spike first:** by default moon only downloads from a remote cache outside CI. Check whether
`remote.cache.localReadOnly: false` (or its current equivalent) lets local runs upload, and measure
a second worktree's first run.

## Phase 9: packaging

- dalbo as a package with a `bin`, so moon tasks call `dalbo`, not a path into `packages/dalbo`.
- Kinds and their stages come from the repo's config, not devalbo's list.
- Tools are resolved through Node's module resolution, not `node_modules/.bin` guesses.
- `hooks install` becomes opt-in, and is off in bfg, which has its own commit-messages check and
  writes no git config from sessions.

## The trial, once phases 1 to 3 and 9 are done

1. Get the user's approval for moon, proto (and commitlint, if wanted) as outside dependencies.
2. Copy or install dalbo. Define bfg's kinds as tags with stages.
3. Bring in the static checks (Phase 6.1) and the limits.
4. Run dalbo beside turbo on the same commits. Compare verdicts (they must agree) and times.
5. Decide on the rest (test kinds, publish chain, retry, reports) from what the comparison shows.

**Now, needing none of the above:** compare `dalbo times` with turbo's summaries for one package's
tasks.

## Phase 10: estimates and agent skills

**Scope:** check runs only. Slices never carry an estimate (design/013).

**Gap:** agents ask (or guess) how long a run will take, whether a running one is stuck, and when a
queued one will start. The answers are in the store, but only as raw history, and summing task
times overstates a parallel run several times over.

**Plan** ([design/008](./design/008-agent-skills.md)):

- `--json` on every read command.
- `dalbo estimate`: a run's median and p90 wall-clock time from complete runs like it, the wait for a
  run slot, and `--run <id>` for a run going now.
- Claude Code skills (`dalbo-run-time`, then `dalbo-history` and `dalbo-coordination`) that teach
  agents which command answers which question, shipped in dalbo's `skills/`.
- Then accuracy: predict cache misses from moon's affected tasks, record `slotWait` and each run's
  `estimate`, and report how often runs land inside the p90.

**Decided** (design/010): skills ship with dalbo, in the package's `skills/`, linked into each
repo's `.claude/skills/` by `dalbo skills install`.

## Phase 11: the roadmap and task management

dalbo is heading toward being a roadmap and task tool as well as a checker (the reviewer,
2026-12-03). **Built** ([design/013](./design/013-slices-as-bfg-has-them.md)): bfg's ids and
sub-ids, taken by `slice add`; dependencies between slices, with loops refused; `slice assign`;
and `dalbo roadmap [--agent a]`, each slice ready or blocked.

**Decided: no estimates on slices**, in points or in time (the reviewer, 2026-12-03). Phase 10's
`dalbo estimate` is about check runs only.

**Goal: slices worked on in parallel, paused and switched between** (the reviewer, 2026-12-03).
Today an agent has one current slice and branch (its latest `agentState`), a slice keeps no branch
or worktree of its own, and no slice can be "paused". The proposal, for review before it's built:

- **Each slice keeps where its work is:** its branch and its worktree, written when work starts
  (`dalbo slice start <slice> [--branch b] [--worktree w]`), so switching back finds it.
- **`paused` becomes a slice state**, with a note on where it stopped (`dalbo slice pause <slice>
  --note "…"`, `dalbo slice resume <slice>`). This is a schema change: one migration, and the store
  carried across.
- **An agent may have several slices open**, each building or paused. `dalbo switch <slice>` makes
  one current (its `agentState`), leaving the others as they are.
- **A worktree is held by one slice at a time:** starting or resuming a slice claims
  `worktree:<folder>` (the slot categories), so two slices can't share a checkout, as git already
  insists for branches.
- **`dalbo roadmap --agent a`** shows each open slice's branch and worktree, and paused ones with
  where they stopped.

Still to plan, once it's asked for:

- **Offering work:** a coordinator offers a slice to an agent, the agent takes it (an ack), and the
  trace shows the hand-over.
- **Unassigning**, which an owner field that means "unchanged" when null can't say yet.
- **An agent's own order** of its slices, if the repo's one roadmap order isn't enough.

## Order and size

| Phase                    | Size   | Proved in devalbo first | Blocks a bfg trial |
| ------------------------ | ------ | ----------------------- | ------------------ |
| 1 Stages                 | Medium | Yes                     | Yes                |
| 2 Ratchets               | Medium | Yes (one counter)       | Yes                |
| 3 Load lock              | Medium | Yes                     | Yes                |
| 9 Packaging              | Small  | Yes                     | Yes                |
| 10 Estimates and skills  | Small  | Yes                     | No                 |
| 4 Quick mode             | Medium | Partly                  | No                 |
| 5 Test kinds             | Medium | Partly                  | No                 |
| 8 Shared cache           | Spike  | Yes                     | No                 |
| 6 Missing checks         | Large  | Source-only ones        | 6.1 only           |
| 7 Retry, guards, reports | Large  | No                      | No                 |
