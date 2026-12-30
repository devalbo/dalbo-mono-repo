# StrykerJS: what controls how many workers it uses

By cl-vk7, 2026-12-30, asked for by cl-ops1/1599. devalbo, 2026-12-30T15:45:22.433Z: "have vk7 do research online with docs and issues and general search if there are any ways to control worker usage".

Read only: StrykerJS wasn't run, by the pause. Each find says how it's known: **docs**, **source** (10.2.0 and Vitest 5.1.2, as installed), an **issue** by somebody who isn't shown as a maintainer, or **ours**.

## The answer, and what I'd do

**One number controls it, `concurrency`, and ours is at its least, 1.** It's fixed when a run starts. Nothing in the docs, the source or the issues lets it change while a run goes, or ask anybody first.

**What `stryker.config.json` could have now: nothing more.** No setting makes it fewer than it is without making its answers doubtful.

**What's worth doing without a setting:**

1. **Start it without `pnpm exec`:** `../../node_modules/.bin/stryker run …`. That's two processes fewer, both of which only wait. To be tried after the landing.
2. **Never set `VITEST_MAX_WORKERS` for it.** It wins over the one worker StrykerJS gives Vitest.

**What slice-069's own command should do:**

1. **Ask our shared count for workers before it starts, and run with `concurrency` at what it's given.** By StrykerJS's `Stryker` class or by its command line: both take the number.
2. **Go file by file, or a few at a time, one run each,** asking again before each. That's how it can give workers back while others wait. Each run has its own first run of the tests, which is what it costs.
3. **Count one worker for each of `concurrency`,** to begin with. How busy the rest are has to be measured.

**Possible, and not first:** a test runner of our own round StrykerJS's, which waits for a worker as it starts up. The source allows it. It couldn't wait before each fault, since that wait would count toward the fault's time limit.

## The five questions

### 1. Which of the eight can be made fewer?

| Process                                                     | How many                    | Can it go?                                                                | Known by                                   |
| ----------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------- | ------------------------------------------ |
| `pnpm exec`, and a shell it starts to clear up after itself | 2                           | yes, by starting StrykerJS's own program                                  | ours: `pnpm exec sleep 4` has the same two |
| StrykerJS itself                                            | 1                           | no                                                                        | source                                     |
| its test runner, which holds Vitest                         | 1 for each of `concurrency` | not under 1                                                               | docs, source                               |
| Vitest's worker                                             | 1 at a time, 2 seen         | with `pool: "threads"` it's a thread of the runner, which is no less work | docs, source, ours                         |
| what our own tests start                                    | some                        | no: they're the tests                                                     | ours, by what's left over                  |

- "The number of such processes forked is determined by the configuration option `--concurrency`" ([parallel workers](https://stryker-mutator.io/docs/stryker-js/parallel-workers/), docs).
- **Vitest starts a new process for each test file:** "`forks` pool runs every test file in a separate forked child process" ([improving performance](https://vitest.dev/guide/improving-performance), docs of 5.1.2). With one worker they go one after another. The two I saw at once may be one ending as the next starts; I haven't shown that.
- **`threads` isn't for us:** our suites run in `forks`, and "a project that works under Vitest's default `forks` pool may therefore fail under `threads`" ([troubleshooting](https://stryker-mutator.io/docs/stryker-js/troubleshooting/), docs).
- **`isolate: false`** would keep one process for all of a run's test files. Three open issues say StrykerJS then counts wrongly which test reaches which line: [#6329](https://github.com/stryker-mutator/stryker-js/issues/6329) (2026-11-16, on Windows), [#6331](https://github.com/stryker-mutator/stryker-js/issues/6331) (2026-11-17), [#6352](https://github.com/stryker-mutator/stryker-js/issues/6352) (2026-11-30, 10.1.1). Our tests aren't written for it either.
- **A checker,** which we don't have, would take half of `concurrency`, one at the least (source).

### 2. Does Vitest's own limit hold inside it?

**Not the config's; the environment's does, over StrykerJS's own.**

- StrykerJS gives `maxWorkers: 1`, among those that "will be set by Stryker and cannot be overridden" ([Vitest runner](https://stryker-mutator.io/docs/stryker-js/vitest-runner/), docs).
- Vitest reads `VITEST_MAX_WORKERS` after that, and puts it in its place (source). An issue about another setting says the same order: [vitest #12419](https://github.com/vitest-dev/vitest/issues/12419), 2026-12-25, 5.1.2, open.
- **Where a config has `projects`, the docs aren't right:** "a project keeps the maxWorkers that it sets or inherits from the root config file" ([#6323](https://github.com/stryker-mutator/stryker-js/pull/6323), 2026-11-12, open). Its writer had faults listed as survived with no test run: 74, 82 and 70 of 88, where all 88 are caught. **No package's `vitest.config.ts` of ours has `projects`,** so it doesn't touch our two runs or the trial. The command should refuse one that has.

### 3. Can it change as it goes, or be asked for?

**No.** Two searches of its issues and a general one found no request for it either.

- The number is worked out once, before the runners are made (source, `concurrency-token-provider.js`).
- **From a program:** `new Stryker({ concurrency: 4 })`, then `runMutationTest()`, which "will not assume to be allowed to exit the process" ([README 10.2.0](https://unpkg.com/@stryker-mutator/core@10.2.0/README.md), docs). It's given its options at the start and has no way to change them.
- **A plugin** can be a test runner. The pool waits for each runner's `init()`, with no time limit on it that I found, so one of ours could wait there. A fault's run does have a time limit (source, `pool.js`, `timeout-decorator.js`).
- `maxTestRunnerReuse` starts a runner again after so many faults. The docs say "Not recommended unless you are experiencing memory leaks".

### 4. How busy are the eight?

**Nobody gives a number for each process.** What there is:

- By what they do, `pnpm exec` and its shell only wait, and StrykerJS mostly waits for its runner. That's my reading, not a measurement.
- **A good part of the work is starting Vitest's worker again for each fault:** 41 s came to 18 s at `concurrency` 1 when it was kept ([#6348](https://github.com/stryker-mutator/stryker-js/issues/6348), 2026-11-29, 10.1.1, with threads and `isolate: false`, so not as ours).
- **About 17% goes to finding each test's line,** which only the first run needs ([#6347](https://github.com/stryker-mutator/stryker-js/issues/6347), 2026-11-29, 10.1.1).

**On busy computers,** what others say is to lower `concurrency`: the docs' troubleshooting, for memory; and [#4185](https://github.com/stryker-mutator/stryker-js/issues/4185) (2023, 6.4.2), where all the cores were used because the tests ran in parallel by themselves, under StrykerJS. I found nobody who shares a count of workers with it, and nothing on `nice`.

### 5. What's coming?

**10.3.0 came out on 2026-12-27, and has nothing for this.** Open, with no maintainer's answer in any of them:

| What                                                                                                                 | Would it help?                                           |
| -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [#6354](https://github.com/stryker-mutator/stryker-js/pull/6354), 2026-12-01: `vitest.reuseWorkers`, off unless set  | less work for each fault; 8.2 s to 4.3 s in its own test |
| [#6353](https://github.com/stryker-mutator/stryker-js/pull/6353), 2026-12-01: test lines found in the first run only | the 17% above                                            |
| [#6323](https://github.com/stryker-mutator/stryker-js/pull/6323), 2026-11-12: one worker where there are `projects`  | makes the count right                                    |
| [#6312](https://github.com/stryker-mutator/stryker-js/pull/6312), 2026-11-04: `dryRunMaxWorkers`                     | no, it uses more                                         |

## To try after the landing

In a package's folder, `HOME` a new folder, one at a time:

```sh
HOME=<a new folder> ../../node_modules/.bin/stryker run ../../stryker.config.json --mutate "src/partRules/against.ts"
```

1. **Does it list the same 39 faults,** with 7 left, and at the most six processes?
2. **How much processor time does each process use?** `ps -axo pid,ppid,time,command`, twice a second. That says what one of `concurrency` should count as.

## Where I looked, and what I didn't

- StrykerJS's docs, its README at 10.2.0, its changelog from 9.0.0 to 10.3.0, and its source as installed. Its page on running it from a program is gone (404).
- Its issues and pull requests, by seven searches, the first page of each; the twelve that mattered were read whole. #6329 and #6331 I know by their titles only.
- Vitest's docs, and its issues by two searches.
- Six general searches.
- **Not read:** later pages of the searches, its chat, and its roadmap.
