# 017: Test failures on record, and flaky tests classified

**Status:** Decided, not yet built · **Date:** 2026-12-03 · **Builds on:** 002, 004, 009, 015, 016

The reviewer, 2026-12-03: "we should have a way to record test failures and classify 'flaky'
tests". bfg-mono-repo keeps the same thing by hand in `docs/checks/suspected-flakes.md`: a row per
failure put down to load or flakiness, with **when, the run, the package, the check, the test, the
load and overlap, the suspected cause, and the outcome**, so that "over time... we can analyze them
to see if there are testing hot spots or flaky areas to review".

## What dalbo keeps now, and the gap

- **A task run** (its project, check, status, time), and **the run** it was part of.
- **The coverage check's counts**: lines, branches, functions and statements, from vitest's coverage
  summary. **When a test fails, it keeps only `testsPassed: 0`, and no test's name.** That's how the
  failures under load on 2026-12-03 (dalbo's and lab-our-positions' coverage) went unexplained: the
  output that named the test was gone, as bfg found with turbo's logs.
- **e2e**: Playwright's pass or fail, and nothing per test.

## Proposed

### 1. Each failing test, as a fact

The coverage check also asks vitest for its JSON report (`--reporter=json --outputFile=…`), and
e2e asks Playwright for its own; dalbo records **a `testFailure` fact for each test that failed**:

```mermaid
erDiagram
  taskRun ||--o{ testFailure : "taskRun"
  testFailure {
    text taskRun "the task run it failed in: its project, check, run, commit, time"
    text file "tests/unit/cli/bin.test.ts"
    text test "describe › it, as the runner names it"
    text message "the failure's first lines: a timeout, an assertion"
    int ms "how long it ran"
    bool timedOut "it hit its timeout"
  }
```

- **Only failures are stored.** A passing task run means every test in it passed, so a test's
  passes are inferred from its task's runs, not stored one by one.
- **The counts too**: `testsPassed`, `testsFailed`, `testsSkipped` as the task run's counts, so a
  failure says how many it was out of.
- **The run's load**: the machine's load average when the run started and ended, and the other runs
  going at the same time (already in the store), so a failure under load shows as one. That's bfg's
  "Load, overlap" column, filled in by dalbo.

### 2. Flakiness, inferred first

A test is **suspected flaky** when the evidence says the code wasn't what failed:

- it failed, and **the same task passed at the same commit**, before or after (a rerun);
- it **timed out**, under load (its run's load above the machine's usual, or overlapping a heavy
  run);
- **Playwright itself retried it and it passed** (its own `flaky` outcome).

A test that fails every time at a commit, with no timeout, is a real failure until classified
otherwise. As everywhere in dalbo, this is evidence: dalbo says "suspected", never "flaky".

### 3. Classified, with attribution

A clanker or the maintainer **classifies** a failing test, the way bfg's rows get a suspected cause
and an outcome:

```sh
pnpm dalbo test classify "<file> › <test>" --as flaky --cause load --note "timed out at 5s while a full check ran" --author <you>
```

- **As:** `flaky` (passes on its own; fails from timing, load or order), `real` (the code or the
  test is wrong), or `fixed` (with the commit that fixed it).
- **Cause**, for flaky: `load`, `timing`, `order`, `external`, `unknown`.
- **Signed and dated**: the classification is a fact, so who decided and when is kept, and a
  later one replaces it.

### 4. Reported

`dalbo report tests` (a contracted report, like the others):

- **Failing tests by how often they fail**, with their last failure, how many runs since, and
  their classification or "suspected flaky" evidence;
- **Hot spots**: failures by package, by area of code (015) and by check;
- **Unclassified failures**: what's waiting for someone to decide.

## The review's answers (2026-12-03)

| Question | Answer |
| -------- | ------ |
| Store only failures, or every result? | **Only failures, with attribution; passes are assumed** from a task run that passed. |
| Record the machine's load? | **Yes, and sampled at a configurable rate during the run**, not just at its start and end. |
| Who classifies? | **The clankers, freely**, as long as each classification is stored, signed and dated. |
| Should a flaky classification change the verdict? | **No: record only for now.** |

So, as it'll be built:

- **`testFailure`** facts, one per failing test, signed by whoever ran the check (the run's
  author), with the task run, file, test, message, time and whether it timed out. Passes are never
  stored.
- **`loadSample`** facts during each `dalbo all` run: the machine's load averages (1, 5 and 15
  minutes), its free memory, and how many runs were going, every N seconds. **N is configurable**: a
  `dalbo` field in the root `package.json` (`"dalbo": { "loadSampleSeconds": 10 }`) sets the repo's
  default, and `dalbo all --load-sample <seconds>` overrides it for one run; 10 when neither says.
  `0` turns sampling off. No environment variable (the reviewer, 2026-12-03). Each
  sample names its run, so a failure can be set against the load around it, not just the average.
- **`testClass`** facts: a clanker's classification of a test (`flaky`, `real`, `fixed`), with a
  cause and a note, signed and dated; the latest stands. No approval step.
- **The verdict is unchanged.** A test classified as flaky still fails its check; the report shows
  the classification beside it. Rerunning only known-flaky tests stays roadmap Phase 7's.

## Questions for the reviewer

None open. (Decided: the sample rate is a `dalbo` field in the root `package.json`, or a
`--load-sample` argument for one run; no environment variable.)
