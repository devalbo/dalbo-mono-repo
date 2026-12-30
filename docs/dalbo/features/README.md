# dalbo's features: the command contracts

What each command promises, case by case: given what, it does what, says what, and exits how. A
contract is per command and outlives the slices that build or change it (devalbo, 2026-12-07:
"contract should be per command in feature section of docs"). It's the basis the verifier writes
acceptance tests from, and it's kept up to date as tests are written (devalbo, 2026-12-07: "this
would be good for verifier to use as basis for writing acceptance tests and to be updated as tests
are developed").

| Command                    | Contract                                                                                                                  | On `main`                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Every command              | [common.feature](common.feature): the author, the repo, Node, the stores, the usage                                       | built (slice-001, slice-002a)                       |
| Every command, at once     | [store-held.feature](store-held.feature): a store another dalbo holds, or writes to                                       | built (slice-033)                                   |
| Every command, in trouble  | [trouble.feature](trouble.feature): the report it leaves, and `usage --trouble`                                           | built (slice-033d)                                  |
| Every command, unwritable  | [store-read-only.feature](store-read-only.feature): each store alone, read-only                                           | built (slice-031a, slice-031d)                      |
| `dalbo slice add`          | [slice-add.feature](slice-add.feature)                                                                                    | built (slice-001, slice-002a)                       |
| `dalbo slice start`        | [slice-start.feature](slice-start.feature)                                                                                | built (slice-002a)                                  |
| `dalbo slice start --in`   | [its cases](slice-start-in.feature), [refused](slice-start-in-refused.feature), [stopped](slice-start-in-stopped.feature) | built (slice-044)                                   |
| `dalbo slices`             | [slices.feature](slices.feature)                                                                                          | built (slice-001, slice-002a)                       |
| `dalbo slice set`          | [slice-set.feature](slice-set.feature)                                                                                    | built (slice-001, slice-002a)                       |
| `dalbo slice assign`       | [slice-assign.feature](slice-assign.feature)                                                                              | built (slice-001, slice-002a)                       |
| `dalbo facts copy`         | [facts-copy.feature](facts-copy.feature)                                                                                  | built (slice-002a2)                                 |
| `dalbo init`               | [init.feature](init.feature)                                                                                              | built (slice-003a2c)                                |
| `dalbo facts migrate`      | [facts-migrate.feature](facts-migrate.feature)                                                                            | built (slice-003a2c)                                |
| `dalbo facts export`       | [facts-export.feature](facts-export.feature)                                                                              | built (slice-003a2d)                                |
| `dalbo facts import`       | [facts-import.feature](facts-import.feature)                                                                              | built (slice-003a2d)                                |
| `dalbo pages render`       | [pages-render.feature](pages-render.feature): `@store-setup:with-json` and `without-json`                                 | built (slice-012c)                                  |
| `dalbo label`              | [label.feature](label.feature): its messages by `facts import`                                                            | built (slice-012c)                                  |
| `dalbo config`             | [config.feature](config.feature): and what every command says of a wrong `config.json`                                    | built (slice-043)                                   |
| `dalbo records checkpoint` | [records-checkpoint.feature](records-checkpoint.feature)                                                                  | built (slice-033b)                                  |
| `dalbo check`              | [check.feature](check.feature): what it keeps of a run of the checks, and that it never changes their answer              | slice-003a4's                                       |
| `dalbo runs`               | [runs.feature](runs.feature): the runs kept, and which is its commit's pass                                               | slice-003a4's                                       |
| `dalbo relay`              | [relay.feature](relay.feature)                                                                                            | built (slice-001); its port's refusals slice-012b's |
| `dalbo view`               | [view.feature](view.feature): the views, and `view roadmap`                                                               | built (slice-039)                                   |
| `dalbo view checks`        | [view-checks.feature](view-checks.feature)                                                                                | built (slice-046f1)                                 |
| `dalbo view clankers`      | [view-clankers.feature](view-clankers.feature)                                                                            | built (slice-046c)                                  |
| `dalbo view conflicts`     | [view-conflicts.feature](view-conflicts.feature)                                                                          | built (slice-048)                                   |
| `dalbo view questions`     | [view-questions.feature](view-questions.feature)                                                                          | built (slice-046b)                                  |
| `bin/scrubCheck.ts`        | [secrets-scan.feature](secrets-scan.feature): the secrets scan, `--repo` and `--row`                                      | built (slice-024)                                   |

`dalbo help` has none yet. Two contracts are a check's own, not dalbo's, the secrets scan's
(slice-024): the verification's [secrets-scan.feature](secrets-scan.feature), and the build's own
[secrets-scan-repo.feature](secrets-scan-repo.feature), `scrubCheck.ts --repo`, and
[secrets-scan-row.feature](secrets-scan-row.feature), `--row`, each with its own steps and stand-in for git (`scrubCheck
runs with`, `scrubCheck is run with`). They open no store, so they run once, in the all-together set.

**Many dalbos at once** are in [`stress/`](stress/README.md) (slice-031e): not a command's contract, but cases tried many
times over, by `pnpm stress` and each daily.

## How a contract is kept

- **A contract is a Gherkin feature, and each entry a scenario,** tagged with its id
  (`@test-id:START-07`): what's given, the command as it's pasted (`When I run "pnpm dalbo …"`, or in a doc
  string under `When I run:` when it holds quotes), what comes back, and the exit code. There's one
  copy, the one that runs.
- **Written to [the Gherkin style guide](../../guide/gherkin.md)** (practice P35, on `records`):
  one behaviour a scenario, `Given`s that say the situation and not the commands, no quotes in
  quotes, exact outputs with shared texts named once, every Rule's outcome checked (a refusal
  checks `nothing was written`), only the set-up a scenario uses, real data, the tags as fixed.
- **An entry split into scenarios keeps its id, lettered** (`@test-id:ADD-03a`, `@test-id:ADD-03b`), so the
  numbering still traces.
- **A command's refusals that share every step are one `Scenario Outline`,** a row each, its id in
  the table's first column, `id`, the Outline tagged with the group's where it has one (`@test-id:START-25`
  for START-25a and START-25b). An `Examples` may have a tag of its own, its rows' alone (slice-031f). A refusal that
  needs steps of its own, or git, stays a scenario.
- **Shared texts are named once,** in [`texts/`](texts/), one file each: a scenario says the whole
  of one (`Then it prints the usage`) or places it in a doc string on a line of its own,
  `{{git-slice-001}}`, and the step puts the text in before comparing. One name goes within a
  line: `{{store}}`, the set's words for where a write went (below). A value the scrubber would take is never written
  whole in a feature: it's a name the runner fills, `{{a relay address with a login}}` (slice-022c, Design 2).
- **The scenario is the entry's test.** quickpickle runs it in vitest, in `pnpm check`, on the real
  binary with a workspace and store of its own, never real git. A unit test that holds an entry too
  is named in a comment above it. From `packages/dalbo`, `npx vitest run --config vitest.scenarios.config.ts`
  runs them all, `--tagsFilter test-id:START-07` one, `--tagsFilter slice:012d` a slice's, and
  `../../docs/dalbo/features/label.feature:30` the one at that line, whatever its tags.
- **A scenario runs on all the stores together, and on a store alone only where that could differ** (slice-031d). There are
  four vitest projects, a set each: `scenarios-on-sqlite-store`, `scenarios-on-evolu-store`, `scenarios-on-jsonl-fs-store`
  and `scenarios-on-paired-stores`, which has all three. Each runs dalbo with that `DALBO_STORE`, so a failure names its
  store. Which sets a scenario runs in is by its `@store-setup:` and the run (`setsFor`,
  [`setsFor.ts`](../../../packages/dalbo/tests/helpers/sets/which/setsFor.ts)): an ordinary check has it once;
  `DALBO_TEST_RUN=whole`, and a daily, on every store it could differ on. Each feature's
  Background says so, `Given the store is the set's`, which sets the scenario's store up with `dalbo
  init --store` and the set's store (slice-003a2c): the JSON store at `records/` in the scenario's
  folder, and in the all-together set the trio, SQLite, Evolu and the JSON store, but the pair for a
  scenario about it (`@store-setup:sqlite-and-evolu`) or one starting from version 1, which was the pair's (slice-003a3). A
  write's line says `to {{store}}` (`sqlite`, `evolu`, `jsonl-fs`, or `sqlite, evolu and jsonl-fs`); `the
  stores hold N` counts the scenario's stores, and any other none; and after each scenario the store's
  folder, and the JSON store's root, hold none of the set's others, so a set whose store didn't reach
  dalbo fails. A scenario that starts from version 1 is tagged `not-json-alone`, or for the pair, as
  version 1 had no JSON store. `nothing was written` compares the stores' facts when they're current, and the folder's
  files, by name, size and content, when they aren't, since opening one would change it (slice-003a2c,
  G1). `Given
  DALBO_STORE is unset` runs dalbo's own default instead (ALL-19).
- **Every tag is `@group:value`, from one list** (slice-031f), the same on a TypeScript test, `{ tags: ["slice:012d"] }`:
  the groups and their values are `TAG_GROUPS` in
  [`tags.contract.ts`](../../../packages/vitest-preset/src/tags/tags.contract.ts), and `pnpm check` refuses any other
  (`:test-tags`), naming the file and line. Tags add up from the Feature down, so a group that takes one value is said once.
- **After each scenario on all the stores together, every row is compared whole across the three** (slice-031d), since a list
  there gives SQLite's rows and holds the others to them by id and author alone. A difference fails the scenario, whatever its
  steps said. A step that puts rows in one store by hand says how many, `world.rowsPutIn`; one that breaks a store,
  `world.brokenByHand`. A scenario that ends with no three current stores has a row in
  [`lookedAt.ts`](../../../packages/dalbo/tests/helpers/sets/lookedAt.ts), or it fails.
- **A scenario is expected to pass, and a skip is written beside it** (slice-040b). It's one of three things, by its tags: with none that
  says otherwise, it's done, and one that skips itself fails its run; `@blocked-by:` and `@test-phase:by-hand` skip it on purpose, and
  `@not-built:` has it run and let by; and `@store-setup:`, a row's tries, `@test-phase:daily+` and `@test-type:stress` say which runs and sets
  it's for, so another isn't told that it was skipped. A run's last lines count the last two apart. Whoever reviews a change reads each skip it
  adds or leaves, with the scenario's setup, and says whether the two make sense together.
- **`@store-setup:` says which stores a scenario is about,** and so which sets it runs in:

  | `@store-setup:`                          | In an ordinary check  | In a whole one, and a daily       |
  | ---------------------------------------- | --------------------- | --------------------------------- |
  | none written, or `any`                   | all together          | all four                          |
  | `each`: one a command, for a store alone | all four              | all four                          |
  | `with-sqlite`, `with-evolu`, `with-json` | all together          | that store's, and all together    |
  | `folder-lock`                            | all together          | Evolu's, JSON's, and all together |
  | `without-json`                           | SQLite's and Evolu's  | the same                          |
  | `not-json-alone`: a store version 1 made | all together          | SQLite's, Evolu's, all together   |
  | `single`                                 | each store's alone    | the same                          |
  | `sqlite-only`, `evolu-only`, `json-only` | that store's          | the same                          |
  | `all-together`                           | all together          | the same                          |
  | `sqlite-and-evolu`: about those two      | all together, as them | the same                          |
  | `none`: it opens no store                | once, all together    | the same                          |

- **The steps are few and fixed** (slice-002a3's plan, as slice-002a3a's and slice-002a2's amend it), in
  [`packages/dalbo/tests/integration/steps/steps.ts`](../../../packages/dalbo/tests/integration/steps/steps.ts),
  the store's in [`storeSteps.ts`](../../../packages/dalbo/tests/integration/steps/storeSteps.ts), and the
  secrets scan's in [`secretsScanSteps.ts`](../../../packages/dalbo/tests/integration/steps/secretsScan/secretsScanSteps.ts):
  a scenario is written in those, and a plan names any step it adds.
- **The words are the whole output,** line for line. `…` stands for what varies in a line (an id, a
  time, a path): one character or more of that line, never a line's end. Words are dalbo's
  promise: changing what an entry says changes the contract.
- **`@store-setup:none` marks what opens no store** (slice-024's secrets scan, the commit message's check): run once, in the
  all-together set, skipped in the others by the steps. The scan's runs aren't `pnpm dalbo`: `When scrubCheck runs with <args>` runs the
  bin in the scenario's folder, a stand-in git first on its PATH listing the files the `Given`s say, never real git.
- **`@blocked-by:item-436` marks a scenario that needs git with branches in it.** Every run skips what's `@blocked-by:` a slice or an item; item 436
  runs these, on a git that stands in (slice-044 made one), and defines the steps that make its branches (`slice-001's branch has been made with its
  plan committed`, and the like), which nothing here defines. A
  command designed and not built is `@blocked-by:` its slice, and one done by hand `@test-phase:by-hand`, skipped too.
  `npx vitest list --config vitest.scenarios.config.ts --tagsFilter 'blocked-by:*'` lists them.
- **`@not-built:item-404` marks a scenario, or an `Examples`, of what isn't built yet, and is run** (slice-041): let by only while it fails
  because that isn't built, and failing the check the day it passes. Unlike `@blocked-by:`, which never runs.
- **`@test-phase:quick+` marks one ordinary scenario of each command, for `pnpm quick`** (slice-031g): the everyday use, reading back
  what it wrote, on one store alone. A new command has one in the same change, or `test-tags` refuses it. Where no ordinary use can run in
  a scenario, as `relay`'s, a refusal is marked, and a comment above it says why.
- **No scenario is marked as expected to fail** (slice-031a; devalbo, 2026-12-22: "in general, i'm not a
  fan of expected test failures"): one takes any failure for the one expected. `pnpm check` refuses a
  mark for one, as it does any tag that isn't in the list. A fault known and not mended is a backlog item, its
  scenario written with its fix; a check waiting on its build fails unmarked until it comes.
- **A failed step shows the command,** its exit, and all it printed, any secret hidden (slice-031a).
- **A slice's plan** says which entries it adds or changes, by id; approving the plan approves
  them. The slice changes the entries in the same commit as the code, as it does the other docs
  (docs/AGENT_CONDUCT.md §13).
- **Running one by hand is never required, and allowed:** paste its commands, and read each `Then`
  (devalbo, 2026-12-10: "Never required, allowed").
- **Later, dalbo checks them:** every refusal code in the source has an entry.

## Where they stand

Every command here is built, so no scenario waits on its command; the table's last column says by which slice.

Written 2026-12-07 by clanker-d-albo1 as Markdown tables, from what slice-002a1 built; made
features 2026-12-11 by slice-002a3, the same 69 entries (compared by a command, in its
[story](../system-of-record/slices/slice-002a3/story.md)); rewritten to the style guide the same
day by slice-002a3a, the 69 ids kept and eight split, 77 scenarios
([its story](../system-of-record/slices/slice-002a3a/story.md)). slice-002a2's entries carried in
when it merged slice-002a, its own 17 (ALL-11 to ALL-17, START-26 to START-28, COPY-01 to COPY-07)
and its changes to ALL-01, ALL-02 and ALL-09, with ALL-18, the timings, new; 87 entries, 109
scenarios ([its plan](../plans/slice-002a2-parity-dalbo-author.md)):

- **86 scenarios run in `pnpm check`** (87 since slice-003a1), 64 entries. All pass; ALL-09c, SQLite's
  refusal followed, since slice-031a mended it (backlog item 54). START-25, both
  `--plan-from` and `--title` or neither, is the parser's refusal, its words then the usage
  (devalbo, 2026-12-11: "go with A, the parser's default"). cl-rp1's whole review of slice-002a added
  ALL-09c, ALL-14f and ALL-14g (a fact under two authors, and the stores started again).
  slice-003a1 made ALL-09a nothing written, Evolu's refusal undoing SQLite's held write, and added
  ALL-09d, its advice followed, and ALL-19, dalbo's default; then ran them in three sets: 87 passed
  in the parity set, ALL-09c not yet, 62 passed in each of the SQLite and Evolu sets, the 26
  about the pair skipped there.
- **28 need git, `@blocked-by:item-436`,** skipped until then and not run yet, and `@blocked-by:slice-002e` until slice-040b: START-01 to START-07, START-11,
  START-14 to START-17, START-30, START-31a, START-31b, START-32 (slice-003a1's, a start run
  again); SLICES-04 to SLICES-12, SLICES-14, and since, START-33 and START-38: 28. Until then unit tests hold
  them, each named in slice-031a's sweep (`slices/slice-031/e2e-sweep.md` on `records`), and slice-002a's validation in a scratch clone (its plan) shows all but SLICES-14 on real
  git. SLICES-09's words are the code's since that run, `not its plan` on the second line.
