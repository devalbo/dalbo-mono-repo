# slice-069's trial: StrykerJS 10.2.0, by cl-vk7

Begun 2026-12-30, at devalbo's word, 14:09:04.909Z: "i'm expecting a builder clanker to do the spike". The plan is [plan-draft.md](plan-draft.md), and what cl-albo1 met in setting it up is [trial-start.md](trial-start.md).

**State: paused by devalbo, 2026-12-30T15:21:08.297Z, till this candidate has landed; the library, its settings and what's learned here join it (15:21:38.530Z). What's answered and what isn't: "Where the trial stopped". The other lists: [combined-store.md](combined-store.md), [subject-uses.md](subject-uses.md), [shared-folder.md](shared-folder.md).**

## What its docs say, read before it was run

devalbo, 2026-12-30: "read stryker docs before you try using it". Read: at `v10.2.0`, `configuration.md`, `vitest-runner.md`, `troubleshooting.md`, `parallel-workers.md`, `incremental.md`, `disable-mutants.md`; on its site, the faults it makes, what each result means, and static faults. Where they were silent, its installed code, which is said. After the first run had begun: `config-file.md`, `plugins.md` and `typescript-checker.md`, and the installed settings' schema, `vitest-runner-options.json`, none of which changes anything below. The Vitest runner has no README of its own in what's installed.

| What they say                                                                                                                                  | Where                                                    | So, here                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| It runs Vitest's tests in `threads` unless told; "A project that works under Vitest's default `forks` pool may therefore fail under `threads`" | configuring the runner; troubleshooting                  | `"pool": "forks"`, as ours are run. The start's settings hadn't it                                                                                  |
| A fault that runs too long counts as caught: "It is counted as "detected""                                                                     | mutant states                                            | on a busy computer one that's only slow would look caught. So each that ran too long is listed and looked at, and never counted as caught           |
| "Use it, if you run Stryker on a busy machine and you need to wait longer"                                                                     | `timeoutMS`, 5,000 unless told                           | 20,000, since others' checks run beside it. It's how a loop is told from slowness, and nothing is judged by it                                      |
| Only tests that import the file, by Vitest's `related`, are run                                                                                | the runner, `related`                                    | left on. A test that reaches a file only by starting a program doesn't count, and unit tests don't                                                  |
| Each fault has only the tests that reach it; one that's run as its file loads has them all                                                     | `coverageAnalysis`; static faults                        | our brands and tables are made as a file loads, so they'll be slow ones. They're kept in: a table of who may use what is just what a check rests on |
| Its processes share one copy: "this directory does not isolate test runners"                                                                   | parallel workers                                         | a test that writes in its own package's folder could make another's fail. Ours write in temporary folders; the three runs' lists would show it      |
| It can plant in a file's lines, `src/a.ts:5-7`                                                                                                 | `mutate`                                                 | only what a slice changed can be planted in                                                                                                         |
| **It makes 18 kinds of fault, and there's no way to give it another.** Its plugins are checkers, test runners, reporters and ignorers          | `mutate.js` and `plugin-kind.js`, its code               | **it can't plant a fault that somebody chose.** That much of item 420 is left, however good it is                                                   |
| Taken out: `sort`, `filter`, `slice`, `reverse`, and a few more. Not `toSorted` or `toReversed`                                                | supported mutators; `method-expression-mutator.js`, code | this repo sorts by `toSorted` everywhere, so an order nobody tests is found only by a sign turned round in its comparison                           |
| Numbers are never changed. A call that's a line of its own is taken out                                                                        | `empty-expression-mutator.js`, code                      | not as the plan has it: it takes out a call or a `throw` on its own line, and no other single line                                                  |
| Stopped by SIGINT, SIGTERM, SIGHUP or SIGABRT it clears up; nothing is said of being killed outright                                           | `unexpected-exit-handler.js`, code                       | tried, as the plan asks                                                                                                                             |
| Reports leave the computer only by the `dashboard` reporter; unless told, it also writes a page of HTML                                        | `reporters`                                              | the two are named, `json` and `clear-text`, so there's neither                                                                                      |

**Where the plan and `trial-start.md` differ from this:** the start's settings leave `pool` out, so it would have run our tests in threads. The plan counts what "ran too long" by itself, which is right, but doesn't say that Stryker calls it caught. And the plan has each of its processes take one worker: with `forks`, each has a Vitest worker process under it as well, so both are to be counted.

**Put right, about 14:23 UTC, after the first run's list was read:** I'd written 16 kinds, and that no single line is taken out, from its page of supported mutators. That page leaves out two that 10.2.0's code has: a call taken out, and `&` for `|`.

**Its docs disagree with themselves in one place more:** the runner's page says under Limitations that only threads are supported, and above it that `pool` can be `forks` since 10.1.0. Its code takes `forks`.

## The settings

`stryker.config.json.txt` beside this, with three changed: `vitest.pool` is `forks`, `timeoutMS` is 20,000, and `packageManager` is `pnpm`.

## The lines, as they were run

From the transcript of the session. **All of it was in a throwaway clone,** with `HOME` a new folder; `<scratch>` stands for a folder outside the repo.

**Installing it, in the package it's to plant in:**

```sh
pnpm add -D --save-exact --ignore-scripts @stryker-mutator/core@10.2.0 @stryker-mutator/vitest-runner@10.2.0
```

For the other two packages the two lines were written into `package.json`, and then `pnpm install --prefer-offline --no-frozen-lockfile`. No package was too new for `minimumReleaseAge`.

**The tests alone, in its copy, with no fault planted.** Run it first in a new package: it's where a wrong setting shows.

```sh
HOME=<scratch>/home node_modules/.bin/stryker run --dryRunOnly
```

**The run, from the package's folder,** which reads `stryker.config.json` there:

```sh
HOME=<scratch>/home node_modules/.bin/stryker run --concurrency 2
```

It ended 0 with faults left, every time. Its list is printed, and written to `planted.json` in the package's folder, by the settings.

**Which files, by `mutate` in the settings:** `["src/node/rows.ts", …]` for the shared folder; `["src/**/*.ts", "!src/**/*.contract.ts"]` for the combined store; `["src/partRules/subjects/**/*.ts"]` for `subject-uses`.

**Not run, so not known by trying:** a file's changed lines alone, which its docs give as `src/a.ts:5-40`, was tried only with a single line, `:188-188`, and planted there alone; and `--mutate` on the command line in place of the settings.

**So for slice-049b, which was asked:** the same line, in each package it changes, with `mutate` its changed files in `src/`. A file that ends processes or deletes by a path is left out, after looking at each. None of dalbo's own `src/` has been tried, and it's by far the biggest, so its first run is on a few files.

## The first run

At `4beec8252c860eb8c8c70a0bd3c63f07f62e0a6b`, on the four files, two processes, begun about 14:18 UTC beside others' work: 341 faults, about 2 minutes. Caught 297; ran too long 12; stopped the tests from loading or running 2; **left 30.** It had at most 9 processes going at once: its own, two runners, up to four of Vitest's, and up to two others not named yet. Nothing was left running, and its copy was gone.

**Of cl-rv1's six known gaps, it found five,** the first by other faults on its line (see "The same four files", below):

| The gap                              | Where                      | What Stryker did to the line                                                       |
| ------------------------------------ | -------------------------- | ---------------------------------------------------------------------------------- |
| the queue goes last first            | `open/suiteStarting.ts:76` | `one.asked + other.asked`; and the comparison giving nothing                       |
| a look doesn't keep it alive         | `open/watching.ts:46`      | the call taken out; its `if` always, never and turned round                        |
| a run has everybody's suites         | `node/rows.ts:84`, `:85`   | the filter taken out; its test always true                                         |
| a run's ended suites are everybody's | `node/rows.ts:96`, `:100`  | the same two                                                                       |
| a worker with nothing has a time     | `open/progress.ts:40`      | `doing === null` never true                                                        |
| when a file began is moved each time | `open/progress.ts:39`      | **not found.** It made three faults of that line, all caught, and none is that one |

**Those five gaps are 11 of the 30 faults left,** so more than a third are real gaps before any other is sorted. Both of the plan's tests of whether it's of use are met by this run.

## Three runs, one list

All three made the same 341 faults, and each fault came to the same end in all three. They took 114, 116 and 120 seconds, at loads of 17 to 22. Nothing was left running after any, and no copy was left.

## Each fault left, sorted

By cl-vk7, by reading the code round each; cl-rv1's, made without seeing this, is beside it below. It goes by the unit tests alone, as Stryker ran no others.

**20 of the 30 are gaps, which are 11 different ones: five we knew of, and six we didn't.**

**Put right, 2026-12-30T15:22Z:** I'd counted 21 and 12, with `progress.ts:66` among them. Read again for the shared folder's second run, it's no gap: each telling writes the whole list, so where the record was busy only the time a file was begun differs, by about a second.

| Where                  | The gap                                                                                                         | Faults | Known |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | ------ | ----- |
| `suiteStarting.ts:76`  | the queue's order                                                                                               | 2      | yes   |
| `watching.ts:46`       | a look keeps this suite alive                                                                                   | 4      | yes   |
| `rows.ts:84`, `:85`    | a run has its own suites alone                                                                                  | 2      | yes   |
| `rows.ts:96`, `:100`   | and its own ended suites alone                                                                                  | 2      | yes   |
| `progress.ts:40`       | a worker with nothing has no time                                                                               | 1      | yes   |
| `suiteStarting.ts:106` | **a suite that joins a run is put in the record while it waits.** Without it, nobody behind it knows it's there | 1      | no    |
| `suiteStarting.ts:163` | **what the dead left is cleared as a suite starts**                                                             | 1      | no    |
| `watching.ts:44`       | **tidying ends once all have moved.** Without it, `workers:tidy` takes its whole 120 looks                      | 3      | no    |
| `progress.ts:46`       | the files in the "no progress" line have a comma between them                                                   | 1      | no    |
| `rows.ts:60`, `:65`    | an unreadable row's error names its table                                                                       | 2      | no    |
| `rows.ts:34`           | and has what caused it                                                                                          | 1      | no    |

**Seven change nothing anybody could see:** `rows.ts:76` (the rows come in that order anyway, by their key), `progress.ts:33` twice and `:35` (nothing is never a file's name), `progress.ts:94` (it moves when a keepalive comes, and not how far apart they are), `watching.ts:48` twice (it's just been kept alive, so it's never found abandoned).

**Two can't happen, by their types:** `suiteStarting.ts:111` and `watching.ts:37`, each a word put in a list that takes no words.

With `progress.ts:66`, 10 of 30 are noise. The plan stops the trial where gaps are under a third; they're two thirds.

**The 12 that ran too long** are all in the two loops that wait, where the fault takes away what ends the wait. Each is truly caught, and none is a slow test. The two that stopped the tests from loading are an empty name given to a brand.

## The two sortings, side by side

cl-rv1's is cl-rv1/1160, made by reading at the same commit, with this page unopened. The numbers are those of [left-by-the-first-run.md](left-by-the-first-run.md). Set beside each other by cl-vk7, 2026-12-30.

**Whether each is a gap: the same for 25 of the 30.** Both have 18 as gaps (2, 3, 5 to 8, 12, 13, 16 to 18, 20, 22 to 24, 26 to 28) and 7 as none (4, 9, 10, 11, 14, 15, 21). Of 10 and 21, one of us said "can't happen" and the other "changes nothing".

| Fault  | Where                  | cl-vk7       | cl-rv1          | Now, by cl-vk7                                                                                                                                                                                                                                            |
| ------ | ---------------------- | ------------ | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 29, 30 | `watching.ts:48`       | nothing      | gap             | **a gap; I was wrong.** I'd thought only of a suite whose keepalive has stood still. `abandonedNow` also gives, at once, one whose run's command has gone, and with itself among those it looks at, a suite that waits would end itself with nothing said |
| 25     | `watching.ts:46`       | gap          | changes nothing | changes nothing: it keeps alive nobody. I'd counted the line's four as one                                                                                                                                                                                |
| 1      | `rows.ts:34`           | gap          | changes nothing | changes nothing in what's said: the message has all that the cause does. Only a stack loses it                                                                                                                                                            |
| 19     | `suiteStarting.ts:111` | can't happen | gap             | **not agreed.** As planted it can't be written: the list takes ids, not words. An id too many could be, and cl-rv1 says itself that nobody acts on that line                                                                                              |

**So 20 are gaps, or 21 with 19.** What to take from it: one sorter by itself was wrong on 4 of 30, and one of those was a real gap called noise.

## The same four files, where the known gaps are mended

At `0ff50be1f8974c418d2aedc0a6e6beb6828fdc34`, the same 341 faults: 21 left, where there were 30. **Each of the known gaps is gone.** So is one that nobody had listed, what the dead left being cleared, which cl-rv1's tests hold too.

| Left at the first                                      | Left here                                     |
| ------------------------------------------------------ | --------------------------------------------- |
| `rows.ts:84`, `:85`, `:96`, `:100`, other runs' suites | none                                          |
| `progress.ts:40`, a time for a worker with nothing     | none                                          |
| `watching.ts:46`, a look keeps it alive: four          | one, which can't happen: keeping alive nobody |
| `suiteStarting.ts:163`, what the dead left             | none                                          |
| `suiteStarting.ts:76`, the queue's order: two          | **both**                                      |

**I looked at that last one by hand, since the plan stops where a known gap is there still.** It isn't that one. cl-rv1's fault, `other.asked - one.asked`, is caught here. Stryker never makes that one: it makes `one.asked + other.asked`, and no order at all, and **those show a second gap beside it:** no test has the record give those who wait in another order than they asked in. The new test's two come in the right order already.

**So I said too much of the first run.** Of the six known faults, it made four as they were planted by hand. Of the queue's order it made two others, on the same line, and of the sixth none. The plan stops at under four.

## Where the trial stopped

**Paused by devalbo, 2026-12-30T15:21:08.297Z, till this candidate has landed.** What of the plan's table is answered, and what isn't:

| Asked                                        | Answer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Does it find what's known                    | four of six as planted by hand, and two others on the fifth's line                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Is it the same each time                     | yes: three runs, one list                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| How many left are real gaps                  | 20 of the first 30, by cl-vk7's sorting, and 21 by cl-rv1's, each made alone; they have 18 in common ("The two sortings, side by side")                                                                                                                                                                                                                                                                                                                                                                                        |
| Does it work with `packageConfig` and `#src` | yes, once one line of `withWorkers.ts` was changed, and the copy's depth and the tsconfig's name were set                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Does it keep to its number of workers        | **half answered.** With `--concurrency 2` it had up to nine processes, counted each second in the first run, and up to eight in the last: its own, two that run tests, up to four of Vitest's under those, and one or two that weren't looked into. (Put right, 15:28 UTC: this said seven.) `DALBO_RUN_HAS_WORKERS`, set for Stryker, was seen in the process that runs tests and in one of Vitest's two; `ps` showed it in neither Stryker's own, which was started with it, nor the other, so by `ps` its lack says nothing |
| Does it leave anything running               | after faults that never end: no process, and no copy. **Killed outright in ordinary work, once: all of it was gone when looked at two seconds later, and its copy was left,** `.stryker-tmp/sandbox-…`. **Killed while a test was spinning: not tried**                                                                                                                                                                                                                                                                        |

**It ends most endless loops itself,** by counting how often the changed line is reached: "Hit limit reached (1101/1100)". Two in `suiteStarting.ts:184` weren't, and ran till its time limit.

**The settings as they came to be** are in [stryker.config.used.json.txt](stryker.config.used.json.txt), those for a package whose tests look outside its own folder.

## What it costs: the setup, the runs and the sorting

cl-albo1 asked how long the sorting took (2606). From the times of my own commands, so about right and no better, and with other work among them:

| What                             | Faults | Left | Its run   | Sorting them, by reading                  | Writing the tests, till they were committed  |
| -------------------------------- | ------ | ---- | --------- | ----------------------------------------- | -------------------------------------------- |
| The four files first tried       | 341    | 30   | 2 minutes | about 8 minutes, with other work among it | none: cl-rv1's were there for the known ones |
| The combined store               | 846    | 67   | 4 minutes | 2 minutes                                 | 4 minutes                                    |
| `subject-uses`                   | 657    | 62   | 8 minutes | 2 minutes                                 | 3 minutes                                    |
| The four files, in the candidate | 375    | 24   | 3 minutes | 1 minute                                  | 3 minutes                                    |

- **Those are a clanker's minutes. For a person it would be hours:** each fault left has its line, what's round it, and its tests to be read.
- **I wrote the code of the combined store and of `subject-uses` myself, days ago or today.** Somebody who didn't would be slower, and might sort better.
- **The sorting is by reading, and I'm the only one who has done it so far.** cl-rv1 has since sorted the first 30, apart from mine.
- **Setting it up for a package took longer than sorting what it left,** where the package's tests reach outside their own folder: `subject-uses` ran on the third go. Its tests look for the lint five folders up, and Stryker's copy is two folders deeper. So its copy has to be put beside the packages, and its rewriting of `tsconfig.json` turned off.

## Beside what we do today

devalbo, 2026-12-30T14:20:19.688Z: "with the stryker spike, it'd be good to see what it's test code/setup looks like vs what we've been doing... have vk7 take notes". Written as I went.

### The setup

**Stryker's,** the whole of `stryker.config.json` but its brackets and the three lines that say how it reports: 32 lines, once for a package.

```json
"testRunner": "vitest",
"plugins": ["@stryker-mutator/vitest-runner"],
"vitest": { "configFile": "vitest.config.ts", "pool": "forks" },
"concurrency": 1,
"cleanTempDir": "always",
"mutate": ["src/node/rows.ts", "src/open/progress.ts", "src/open/suiteStarting.ts", "src/open/watching.ts"],
"timeoutMS": 20000,
"packageManager": "pnpm"
```

It needs two packages installed, which brought 1,456 lines into `pnpm-lock.yaml`. And one line of ours changed, in `vitest-preset`'s `withWorkers.ts`, since its copy's folder has capitals in its name and ours are told by theirs: `nameSchema.parse(basename(root).toLowerCase())`.

**Ours,** the whole of a script that plants two faults: nothing installed, and written again for each slice. slice-049c's, for 29 faults, is 59 lines.

```python
F=[("src/open/suiteStarting.ts", "one.asked - other.asked", "one.asked + other.asked", "the queue goes last first"),
   ("src/open/progress.ts", "if (doing === undefined) return each;",
    "if (doing === undefined) return { ...each, doingSince: since };", "when a file began is moved each time")]
for f,a,b,n in F:
    s=open(R+f).read(); assert s.count(a)==1
    open(R+f,"w").write(s.replace(a,b))
    try:
        p=subprocess.run(["npx","vitest","run","--project","unit","--coverage.enabled=false","--bail=1"],cwd=R,capture_output=True)
        print("caught" if p.returncode else "MISSED","|",n)
    finally: open(R+f,"w").write(s)
```

### The same fault, both ways

Both at `4beec8252c860eb8c8c70a0bd3c63f07f62e0a6b`. By hand, `MISSED | the queue goes last first`. Stryker's:

```text
[Survived] ArithmeticOperator
src/open/suiteStarting.ts:76:31
-       .toSorted((one, other) => one.asked - other.asked);
+       .toSorted((one, other) => one.asked + other.asked);
Tests ran:
    a suite that waits behind others that wait > has only what leaves each of them its least
```

**Stryker says more:** the line, the change, and the one test that reaches it, which is where a new one goes. **Ours says what it means,** in words somebody chose.

### What each sees and the other doesn't

- **Ours alone:** `MISSED | when a file began is moved each time`. Stryker changed that line three ways, all caught, and never this way.
- **Stryker's alone, so far by reading:** `watching.ts:44`, whether everyone has moved. Nobody had thought to plant there.

### What surprised me, or was awkward

- Its page of the faults it makes leaves out two that the code has, and one of them, a call taken out, found a known gap. I'd told people it couldn't, from the page.
- Our pool wasn't in the settings we'd been given, and it wouldn't have said so: it would have run our tests in threads.
- No test of ours was changed to be run by it.
- **Its copy is two folders deeper than the package,** so a test that goes up to the repo's root finds nothing there. `"tempDirName": "../../packages-planted"` puts the copy at a package's own depth, and `"tsconfigFile"` given a name that isn't there stops it rewriting ours wrongly. Every package whose tests look outside it would need both.

### What the tests look like

They look the same: nothing in one says which way its fault was found.

**For a fault somebody chose,** "when a file began is moved each time" (slice-057d, after cl-rv1's plant):

```ts
it("is said since it began, as its suite tells of more, and since nothing where there's none", () => {
  …
  const began = machine.life.now();
  shared.progressed(progress(0, "tests/a.test.ts"));
  machine.seconds.pass(5);

  // Act
  shared.progressed(progress(1, "tests/a.test.ts"));

  // Assert
  expect(had.map(({ workers }) => workers.map(({ doingSince }) => doingSince))).toStrictEqual([[began, null]]);
});
```

**For one that Stryker left,** "who's told of itself is never looked at" (`watching.ts:44`), two lines in a test that was there:

```ts
expect({ running: machine.record.running(), seconds: machine.life.seconds() }).toStrictEqual({
  running: before,
  seconds: 2,
});
```

- **The chosen one began as a sentence,** and the test says that sentence. Stryker's began as a line, and somebody has to work out what the line is for before there's a name for the test. That's most of the sorting.
- **Many of Stryker's needed no new test,** but one that was there to look at more: which table, how many seconds, the list in another order.
- **A test can be written for Stryker and hold nothing but how the code is written.** None of these should: where I couldn't say in words what would go wrong for somebody, I left the fault and wrote no test.

### What each asks of a builder

|                       | By hand                                                         | Stryker                                                                              |
| --------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Before                | think of what could go wrong, and write each as a pair of texts | settings once a package, and which files                                             |
| Each slice            | a new script: 29 faults took 59 lines                           | one line, with the files changed                                                     |
| While it runs         | nothing                                                         | nothing; two to nine minutes for 341 to 846 faults, on a busy computer               |
| After                 | read each MISSED: each one is a gap                             | read each one left: of the first 30, 20 were gaps; once those are held, all is noise |
| What it can't tell    | what nobody thought of                                          | two commands at once, a write stopped partway, a setting, a number, a query's words  |
| Again, after a change | the texts no longer match, and it's mended by hand              | the same line                                                                        |

**The noise stays.** A fault that changes nothing is there every run, and the one place to say so once is a comment in the code, which the plan refuses: 13, 23 and 30 of them in the three packages, once the gaps were held. Only what's new since the last run needs reading, so a list kept from the last would save most of that.

### What I'd take from it for our own way

1. **Say which tests reach the line that wasn't caught.** It's what makes one of Stryker's quick to mend, and our scripts say only MISSED.
2. **One planter for everyone (item 420), kept small:** the faults as data, each with its words, and the copying, planting, running and putting back written once. That's what's written anew each time.
3. **It plants in a copy.** Our scripts plant in the folder they're given, so it's for the builder to give them a throwaway one, and a killed one leaves its fault there.
4. **Words for each fault stay.** Stryker's list has none, and it's the words that let somebody else judge it.

**What's left of item 420, if Stryker comes in:** the chosen faults. It can't be given one, and has no way to add a kind. Those are the two commands at once, the write stopped partway, the setting, the number and the query, and what a new check leans on. So 420 gets smaller, and isn't gone.
