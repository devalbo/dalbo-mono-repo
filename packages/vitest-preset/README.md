# dalbo-vitest-preset

The Vitest settings every package's tests share, so a package's `vitest.config.ts` is one line:

```ts
import { packageConfig } from "dalbo-vitest-preset";

export default packageConfig(import.meta.dirname);
```

It reads the package's package.json (`name`, `coverageMinimum`, `coverageExclusions`) and gives the **unit run**: `tests/unit/` alone, with coverage over `src/` held at the package's minimum on every
measure, into `.check/coverage/`. **Only unit tests count toward coverage.** Every other kind runs apart, from a folder of its own, its files together (one at a time until slice-022a), with none:
`packageIntegrationConfig` for `tests/integration/`, `packagePropertyConfig` for `tests/property/`. Each run writes a JSON report of its tests to `.check/numbers/<kind>-tests.json`, which the dailies
count by kind.

**No test may be expected to fail** (slice-031a; `src/expected/expectedFailures.ts`): every run asks Vitest of each test it collected, and one
marked, by `it.fails`, an option, or its `describe`'s, skipped or not, fails the run, named with its file.

**A test of what isn't built yet is tagged `not-built:`**, with the slice or the backlog item that brings it (slice-041; `src/expected/letBy.ts`): it's run,
and let by only while it fails because that isn't built. A step that finds a thing has no code throws `NothingBuiltError`; the package's steps have one
`After`, of a large `weight` so that it's the last, which asks `endOf` and `letBy`, puts the mark on the test's `meta` and then skips it. Every run ends with
how many wait for each thing, and fails, by name, for one that passed or skipped itself.

**A test is expected to pass, and a skip is written beside it** (slice-040b; `src/expected/skipsItself.contract.ts`): one that skips itself as it
runs, with nothing beside it to say so, fails its run, by name, and so does one that passes where what's beside it says that it isn't for this
run. A package whose steps leave tests out gives `packageIntegrationConfig`, or `settingsOf`, a `NotForThisRun`, which says by a test's project,
name and tags what's written, as `store-setup`; one that gives none has only tests that are for every run. Each run says at its end how many
were skipped, by what's written, and apart from them how many were for another run; a filtered run says none by tag, since it can't tell them
from what it left out. It says nothing of a test whose hook failed, or of what's skipped in a run that was stopped, as by `--bail`: both runs fail already. The run of every package
from the repo's root, `everyPackageConfig`, is judged as each package's own is. **A project with no name fails its run,** with a line for each of its files.

**A test skipped where it's written says why by a tag** (slice-040; `src/expected/writtenOff.ts`): one skipped or `todo`, by its own
name, an option or its `describe`'s, fails the run unless it has a tag the run is told to skip, as `blocked-by:`. A run asked
for some of its tests, by a name, a line or a tag, isn't held to it, since Vitest gives those left out the same mode. **None is
marked `only`:** `allowOnly` is false for every run.

A file left out of coverage is listed in `coverageExclusions`, and needs devalbo's approval, with why; `coverageExclusions.ts` holds every package and the whole list to that at once, a row for a package that's gone too (slice-023h).

**A test's temp folder** is `tempFolder("<prefix>-")`: made under the system's temp folder, and removed at its file's end by
`inTests/tempCleanup.ts`, the setup file every kind's run takes, each folder inside made writable first; a removal that fails
fails the file, saying which. **A run's own setup files are added to it,** never put in its place: `settingsOf` adds them, and a run with
`projects` of its own gives each `setupFilesWith(…)` (slice-031a). The lint refuses `mkdtemp` in a package's `tests/` (slice-022a, A13). **A test's own
timings:** `stopwatch()` times each step it's given, and `keepTimings` writes them to `.check/numbers/timings/<file>.json`,
a file per test file, never asserted on (slice-022a, Designs 1 and 4).

**A program a test starts that would run on by itself** is given to `endsWithSuite(spawn(…))`, which gives it back: killed with
SIGKILL if the suite's process goes before it does, as a killed suite can end nothing itself (slice-031h2). One that ends when its
own stdin closes needs no more.

**Every run's workers come from the computer's own count, one for all its projects** (slices 031h, 031h2; `src/pool/`):
`withWorkers` lays them over a config, in `packageConfig` and the others here, and in dalbo's scenarios' and stress's configs. Who has
which is `dalbo-shared-dalbo-folder`'s to say, in one record; what's here is what a suite asks for:

- **By its usual time,** its test files' times summed from its last whole run that passed, kept in `.check/numbers/<kind>-usual.json`; what
  each file takes to start isn't in it. A short one asks for a share by its time, and starts with one or more. A long one waits a tenth of
  its usual time before its least will do, and needs fewer the longer it waits (slice-031h4). One with no usual time yet asks for its least at once. None asks for more
  than its files.
- **A part of a suite,** a file or a `-t`, neither sets that time nor goes by it: it asks for up to a long suite's least, and starts with one or more.
- **A number typed** is that many or none: `--maxWorkers=6`, `--maxWorkers=50%`, or `VITEST_MAX_WORKERS`, which Vitest takes first. It
  waits for them; more than there can be is refused, naming both numbers, and so is more than one suite may have, naming the setting.
- **A run a person has open** has one worker till it's closed: a plain `vitest` in a terminal, or one started with `--inspect` or `--inspect-brk`.
- **A Vitest that a test starts** has one, the worker that's waiting for it, and asks for nothing. `pnpm tests:list` and knip ask for nothing either.

It keeps what it starts with, and says it: `4 of 13 workers`. A suite that waits says each minute how many it needs by then, and who has them. **A Vitest that settles
on more than it was given is stopped as it starts,** and a folder that can't be used fails the run, naming it: no run goes on uncounted.

**A suite says how far it has got** (`src/pool/progressTold.ts`): a file's tests found, a test ended, the coverage gathered. **One that
goes two minutes with nothing done fails, naming the files it was on,** since a test that hangs looks the same. A long test says each
piece it does with Vitest's own `annotate`: `it("…", async ({ annotate }) => { await annotate("3 of 40"); })`.

- **The machine's settings,** `~/.dalbo/settings.json`, `{ "pool": { "coresPercent": 95, "maxCoresAllowed": 8 } }`: the share of the
  cores that all suites may have, 95 with no file; and the most, if it's given. `maxWorkersPerSuite`, the most one suite may have, 70% of
  the workers unless it's set. One that waits asks for that many, for half of what it wants after 3 minutes, and for its least at the end.
  A number typed that's over it is refused, with the file to write for it. That has the settings this dalbo knows: any it passed over,
  as a newer dalbo's, was said as it was read, and is yours to keep.
- **The workspace's,** `check-workers.json` at the root: `longFromSeconds` and `leastForLong`, and `maxWorkersAllowed`, if it's given, the
  most all this repo's worktrees hold at once. It's in no task's inputs, on purpose: workers change how long a suite takes, not
  what it shows.
- Either one wrong fails the run, naming the file.

**The root's commands say which run they are** (`bin/checkRun.ts`): `check`, `check:all`, `quick`, `daily`, `e2e` and `stress` each make a run
in the record, with who, the branch and the commit, and every suite they start is in it. `DALBO_CHECK_FOR="slice-031h2's hand-off" pnpm check`
says what it's for. As it ends it names any of its suites that somebody ended as abandoned: that isn't a failed test.

**`pnpm workers:tidy`** ends the suites on this computer that have stopped, frees their workers, and says whose each was; where nothing is
abandoned it does nothing, so it's always safe to run. It takes up to two minutes, the time a suite has to show it's there.

**No test is let have over two minutes** (slice-031h2; `src/inTests/programLimit.ts`): one with a longer limit is refused as it
starts, by name, and so is a config whose `hookTimeout` is longer. Cut it into smaller tests. A limit of 0, none, is let be: it's for a test
that tells of its pieces, as a stress case tells of each try, and the suite's own two minutes hold it. A hook given a limit of its own, and
a step's in a feature, aren't seen, so those are for review.

**A test that starts a program has a minute at least** (slice-031h; `src/inTests/programLimit.ts`): one with less is refused as it
starts it, by name. `vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS })` gives a file's tests the minute. A program started in a hook, or
by `exec` through `promisify`, isn't seen, so those are for review.

**Property tests' seed:** `generated(cases, check)` runs a check a case a seed, from `DALBO_SEED` or 1, and names the seed
that fails, so `DALBO_SEED=<seed>` runs it first; `generatedAsync` for a check that waits; `seededRandom` alone. A package
runs its property tests by the tag `property` in its `moon.yml` (`.moon/tasks/property.yml`; slice-022c, Design 3).

**There are five kinds of test,** `testTypeSchema` in `src/tags/kinds.contract.ts` (slice-047g): `unit`, `property`, `integration`, `e2e`, dalbo
installed in another repo (slice-078), and `stress`. **A run of Vitest isn't a kind:** `vitestRunSchema` has the six runs, by each config's name, and `KIND_OF_RUN` the kind of each, the
scenarios' `integration`. Whatever else goes by a kind is made from one of the two, or held to it by a test, as moon's files are.

**A test of two things that must agree** is an integration test, in `tests/integration/pairs/`, and names the two by a tag, in the alphabet's
order: `{ tags: ["joins:checkpoints+its-fake"] }`. `test-tags` refuses one there that names none (`PAIR_NOT_NAMED`), one elsewhere that does
(`PAIR_OUT_OF_PLACE`), and one that names two.

**A test's tags** are one list for every kind of test (slice-031f): `@slice:012d` in a feature, `{ tags: ["slice:012d"] }` on a
`test` or a `describe`. The groups and their values are `TAG_GROUPS` in `src/tags/tags.contract.ts`; most tests need none.

- **`settingsOf` gives Vitest the list,** from the package's own tests and every package's `shared-test/`, so a run takes a
  filter: `npx vitest run --tagsFilter 'slice:012d'`, `'test-id:TX-02*'`, `'slice:012d && !test-id:TX-02'`. To see what's
  skipped, `npx vitest list --tagsFilter 'blocked-by:*'`; a skipped test that a `shared-test/` declares isn't shown.
- **`not-built:` never stops one:** it's run, and what lets it by is above. It's a scenario's or an `Examples`', and never beside a `blocked-by:`.
- **`guarantee:store/kept-whole`** says which promise a test tries (slice-062d), by its name in the list `test-tags` is given; a scenario has one, and its
  title is `<store>: `, or version control's `<system>: `, and the promise's words. **`also-in:STORE-01`,** on a TypeScript test, names the scenario that says the same. A test may have several.
- **A tag can stop a test:** `blocked-by:` anything and `test-phase:by-hand` never run, and `test-phase:daily+` and
  `test-type:stress` run in a daily alone. Which run it is, is `DALBO_TEST_RUN`: `check` where it isn't set, `quick`,
  `whole`, or `daily`; each moon task that runs Vitest names it as an input. A test run by its file and line runs whatever its tags.
- **The checks are one list,** `CHECK_LIST` (`src/daily/checkList.contract.ts`, slice-047a): a row each, with what it's for,
  what's under review, what its result is held to, and which of `check`, `check:all`, `quick`, `daily`, `e2e` and `stress` run it. The
  commands read it, so none has names of its own but `e2e` and `stress`.
  - **How thorough each command is, by the risk it accepts** (devalbo, 2026-12-26: "what level of risk is acceptable when
    transitioning between process stages?"):

    | Command     | Run before       | What can still be wrong once it has passed       |
    | ----------- | ---------------- | ------------------------------------------------ |
    | `quick`     | the next edit    | a break somewhere unlikely                       |
    | `check`     | review           | stores that differ, and a pass kept in the cache |
    | `check:all` | `main`           | what shows once in many tries                    |
    | `daily`     | the next day     | what no test covers                              |
    | `e2e`       | a landing        | all but the few ways it goes well for a stranger |
    | `stress`    | nothing: by hand | all that isn't many dalbos at once               |

  - **To add a check:** its row there, its task in moon's files, then `pnpm dev-checks:write`. A row that doesn't say when it runs
    doesn't compile, and one with no task, or a task with no row, fails a test by its name.
  - **In code a check is named by `devCheck("coverage")`,** and a word that isn't in the list doesn't compile.
  - **`dev-checks.json` at the root is where each runs,** by moon's files: a package gone from a check is a line in its diff. A
    package's task that only adds inputs to a shared one doesn't count, as moon runs nothing for it once the tag is lost, and
    passes (slice-038a).
- **`pnpm check`, `check:all` and `daily` are `dalbo check`** before `review`, `main` and `next-day` (slice-003a4), which starts `bin/checks.ts`, named
  in the root's `package.json`, and keeps the run. `bin/checks.ts` starts each step's program below, and tells dalbo how it goes, by a file of
  lines (`src/runs/told.ts`). **`pnpm check:direct` is the same with no dalbo,** for when dalbo is what's broken: `pnpm check:direct --before review`.
  What may be typed after is `dalbo check`'s own, `--stop-at-first-failure` and `--reviewing <what>`, and `--cached` for `check:all`: no word goes on to moon.
- **Before `review` and `main` it's `bin/check.ts`,** which has moon run what the list says.
  **They run in two stages** (slice-047b): `static`, every check that only reads, then `tests`, every one that runs dalbo. All of a stage
  runs whatever fails in it, so one run names all that's wrong, and no test starts on code the first stage failed. The last two lines say
  how each ended: `check: static: failed: root:format, dalbo:typecheck`, then `check: tests: not run, since static failed`.
  - **A check's stage is by its row's `underReview`,** `STAGE_OF` in `src/runs/stages.contract.ts`: nothing more is written for a new one.
  - **`--stop-at-first-failure`** stops at the first failure in either stage, and ends the suites beside it. What it names may not be all.
  - **Each stage's report by moon is kept** in the root's `.check/numbers/`, `check-static.json` and `check-tests.json`, till the next run.
    A stage passed only where moon wrote one: a run that was stopped didn't pass.
  - **`check:all` runs every task again,** but `pnpm check:all --cached` takes what already passed from the cache, and its run is kept as
    `check:all:cached`.
  - **A stop, a Ctrl-C or a closed terminal** goes to moon and all it started, and the command waits till they've gone.
- **`pnpm quick` is what a change is likeliest to break** (`bin/quick.ts`, slice-031g): every static check, the unit tests of the packages
  changed since `main`, one ordinary scenario for each command, and each edited test by itself. **What uses a changed package is tested
  only where its contract changed:** its types, what its entry exports by value, its `shared-test/` and its migrations. That's in moon's graph,
  `.moon/tasks/quick.yml`: `contract` writes one hash, `.check/contract.sum`, and `quick-unit` waits for it by `cacheStrategy: "outputs"`.
  - **`contract` is a step of `quick`'s and no check** (slice-047g): it's in no list of checks, `quickStepSchema` names it, and it never fails for what a
    package is. Where the types or an export can't be written out, or the entry throws as it loads, it hashes the package's source and the
    sums of what it uses, and says why in `.check/contract.why`, which `quick` prints: `lint's contract can't be told: <why>; what uses it is
    tested at any change to it`. A type error is `typecheck`'s to fail.
  - It never says it passed, and names what it left out: `pnpm check` runs all of it. The same types behaving differently, as a list in
    another order, is what it can't see.
  - **A command has one scenario tagged `@test-phase:quick+`,** its ordinary use, and one that writes reads back what it wrote. `test-tags`
    refuses a command with none, or with two.
  - Its runs are kept in `.check/numbers/quick-runs.jsonl`, for how long it usually takes, and moon's whole output in `quick.log` beside it.
- **The daily's runs of Vitest are the list's too:** the row that has one says `{ daily: "<run>" }`, and each run is in one row. `pnpm daily`
  (`bin/daily.ts`) and `pnpm tests:list` (`bin/testsList.ts`) read them, and a package's config whose run isn't there fails a test. **The runs no check has, `e2e` and the stress cases today, are loaded by `pnpm check`'s `tests-load`** and
  none is run (`bin/testsList.ts --no-check-runs`, slice-047c), so one that can't load fails there and not at the next daily.
- **No test goes without a word** (slice-047f). Two commands compare the tests there were with those there are, by one rule,
  `src/daily/testsKept/`: what's gone, moved, added, and weaker, which is at another level, run by fewer runs, or of another `store-setup`.
  Neither fails on what it finds: a person judges it, by what the slice is for.
  - **`pnpm quick`** reads the test files a branch changed, as written, and loads none. Where a test is gone, its last line asks for the
    hand-off to say why. A table that's a name or a call counts as one test there.
  - **`pnpm tests:kept <folder>`** (`bin/testsKept.ts`) lists every test as `tests:list` does, for a landing and for the daily. It compares them
    with the folder's `tests.json`, names each landing since that changed a file with a test gone, then writes `tests.json` over, and
    `landings/<commit>.json` where that commit has none. No `tests.json` is no tests kept yet. It exits 0, and 2, with nothing written, where it
    couldn't look: a test file that doesn't load, a kept file that can't be read, or anything not committed, a new file too, as it's
    kept under the commit's name.
  - **Each commit on the branch's own line is a landing to it,** so it's run on `main`. More than one since the last record, and the older are
    named as having none of their own.
- **With `--json`,** `dead-code`, `tests:kept` and `coverageExclusions.ts` print what they counted as every checker of ours does
  (slice-023h; `packages/lint/README.md`), and without it what's said here.
- **`pnpm dead-code`** (`bin/deadCode.ts`, slice-023c) is the daily's list of what nothing uses, files, exports, types and
  dependencies, and of what only a test uses, by knip run twice. It prints one JSON object, `deadCodeDailySchema`, and exits 0 whatever it
  found; 2, with nothing on stdout, where knip couldn't run. What knip can't see has its line in the root's `knip.jsonc`, with why. A file under a
  package's `tests/` that nothing imports isn't listed: each counts as one that's run.
- **`featureTags`,** a plugin put after quickpickle's, gives a feature's scenarios their tags and their own lines, so
  `a.feature:34` runs that one. `tagsOfFeatures` is their list.
- **`tagFaults` and `tagsReport`** are the check, run by dalbo's `test-tags` task over every package's tests: a tag not in the
  list, an ID used twice, a command that isn't in the catalog.

It reads TypeScript by Vite's `parseSync`, so `vite` is a dependency, at the version Vitest has.

**Where it came from:** bfg-mono-repo's `@brute-force-games/vitest-preset`, at `7ce6e0d`, copied and cut to what dalbo uses (devalbo, 2026-12-13: "i'm cool with adopting bfg monorepo patterns
wholesale to expedite things"; "copy the preset in, you build it"): no DOM, stories, worker pool or blob reports; property tests a kind of a package's own, not a package of their own. slice-014.
