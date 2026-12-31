# slice-069: builders can run StrykerJS on what they changed

Branch `slice-069-planted-faults`. Decided by devalbo.

Affects: `packages/planted-faults` (new), `package.json`, `packages/limits` (`PACKAGE_RULES`, `switchedOff/`), `.gitignore`, `docs/guide/`

**State: the second version, signed by its four readers, up to date with `main` at `98f885d4`, 2026-12-28 (UTC), by cl-albo1;** new since is "What it rests on". **The trial is approved, with 10.2.0 in a throwaway clone only** (devalbo, 2026-12-28: "yes"; cl-rp1 for the packages); the rest isn't yet. What done means is agreed (devalbo, 2026-12-28: "yes"). slice-069, `rSNrbBxH`. Nobody owns it. **Its first step is a trial, and the rest is built only if that goes well.** **The trial is a builder's, and goes on now, beside the roadmap** (devalbo, 2026-12-30T13:33:12.466Z: "while candidate is running, we should have a clanker do the strykerjs spike so we can try it out during 49 work and see if this overlaps with 420"; and 2026-12-30T14:09:04.909Z: "i'm expecting a builder clanker to do the spike"). What's known of setting it up is [trial-start.md](trial-start.md). But for that, nothing here has been run: what's said of Stryker is from its docs, its changelog and npm, and of ours from the code.

**Waiting, 2026-12-31 (UTC): StrykerJS is out of building and reviewing for now** (devalbo, 2026-12-31T06:35:36.326Z: "yes, we need to take it out for now"), so nothing of this is built till slice-069b's trial is in and devalbo has said it comes back.

## Why this slice

Planting faults in all of a slice's new code is a rule. By hand, a builder plants what they think of, and can miss just what their tests missed. StrykerJS makes the small faults itself, and lists those no test caught.

## Interview

- devalbo, 2026-12-28: "yeah, if we're doing mutation testing, is there a library or tool we could leverage to help?"; "i'm ok with giving builders access to stryker, maybe as part of handoff".
- devalbo, the same day, of faults where parts work together: "those seeem more like integration type tests anyway, since the environment or configuration is involved".

## Goal

```text
$ pnpm plant-faults
plant-faults: 212 lines in 4 files changed since main, 2 workers
packages/shared-dalbo-folder/src/decide/workersFor.ts:42  `free < least` became `free <= least`, and no test failed
plant-faults: 131 planted: 128 caught, 1 ran too long, 1 couldn't run, 1 left
```

The numbers are made up.

## Done when

- [ ] **A builder runs one command,** and it plants faults only in what their slice changed, against unit tests alone.
- [ ] **It lists each fault no test caught,** by file and line.
- [ ] **It can't overload the computer:** its workers come from the shared count.
- [ ] **It isn't part of `pnpm check`, and there's no score to reach.**
- [ ] **What it has done is kept:** a file where nothing its result rests on has changed isn't planted in again, and a fault somebody has judged isn't judged again (devalbo, 2026-12-30T18:52:20.244Z: "yes").
- [ ] **The guide says which faults it takes over,** and which are still planted by hand.

## Design and contracts

### The subslices

One. The trial lands nothing, so it's a step of this and not a slice.

### The trial, first

**On four files whose gaps are known:** `node/rows.ts`, `open/progress.ts`, `open/suiteStarting.ts` and `open/watching.ts` of `packages/shared-dalbo-folder/src/`, 420 lines of code, at `4beec8252c860eb8c8c70a0bd3c63f07f62e0a6b`. cl-rv1 planted 126 faults there by hand for slice-057d, and no test caught 21; six of those are in these four and are of a kind that Stryker makes ([known-gaps-by-cl-rv1.md](known-gaps-by-cl-rv1.md)). `decide/`, the first version's, has no gap that's known, so it couldn't tell a good tool from a noisy one (cl-rv1/944, cl-ops1/1209, cl-rp1/856).

By the builder, in a throwaway clone. Kept in `trial.md` beside this: the settings, and every fault left, with its kind and what it is.

| It's to answer                               | How                                                                                                                                                                                      | It stops here if                                       |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Does it find what's known                    | the four files, against the six; then the same four at `0ff50be1f8974c418d2aedc0a6e6beb6828fdc34`, where the cases that catch them are in                                                | under four of the six are found, or one is there still |
| Is it the same each time                     | three runs' lists, side by side                                                                                                                                                          | they differ                                            |
| How many left are real gaps                  | the builder sorts each: a gap, changes nothing, or can't happen by its types; a reviewer sorts them again, apart. By kind, so a noisy one can be switched off and the rest counted again | under a third are gaps, or neither can tell            |
| Does it work with `packageConfig` and `#src` | one a test is known to catch, and one known to be missed, `one.asked - other.asked` made `+` in `suiteStarting.ts`, checked by hand first: Stryker says the same of both                 | it can't be made to without changing how our tests run |
| Does it keep to its number of workers        | counted from outside, `--concurrency 2`: its own process too, and whether each has `DALBO_RUN_HAS_WORKERS` handed on                                                                     | it can't be held to a number                           |
| Does it leave anything running               | after a fault that never ends; and after it's killed outright                                                                                                                            | a process is left that nothing ends                    |

- **Two questions more, by devalbo's words of 2026-12-30:**
  - **Does it overlap with item 420,** one planter of faults for everyone? Whether it can plant a fault that somebody chose, or only its own, and what's left of 420 if it's good.
  - **How would it be tried on slice-049b?** The line to run, on the files that slice changes. Adding it to the repo is asked of devalbo then.
- **`HOME` is a new folder for all it starts,** and `node/life.ts`, which ends processes, isn't planted in: this package works on everybody's worker record, and faults planted by hand have reached it (cl-rv1/933).
- **Not in the first minutes of a landing's check,** by its file, and the shared count is left out of it.
- **Nothing under a week old is installed,** by pnpm's `minimumReleaseAge`.
- **Where it stops, devalbo is told what was found,** and the slice ends there: today's rule goes on.
- **A run is ended at 30 minutes, for safety alone** (devalbo, 2026-12-30T14:11:56.018Z: "ok, if you're setting a time limit for safety/to prevent a runaway, that's different... that's not performance necessarily"): a planted fault can make a loop that never ends, and Stryker's own processes are outside the shared count. Stryker ends a single fault that hangs by itself, which the last row tries; this is for when it doesn't. What's ended is what the run started, and no more. Thirty is a guess, far over what's expected; one that gets there is a find, and is written down.
- **Nothing is timed for how fast it is, and slowness doesn't stop it** (devalbo, 2026-12-30T14:11:20.016Z: "do we need timings for stryker work?"; and of plans, 2026-12-29: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work"). So it needs no quiet computer. The builder says in a line about how long a run took, as they saw it. **The other limits are guesses,** cl-albo1's and cl-rv1's, for devalbo to change.

**What the code already says of its workers and of `#src`:**

- **Yes, it goes round the count.** Stryker starts processes of its own that load our `vitest.config.ts`, and `loadedFor.ts` takes any process that isn't Vitest's own file for one that only lists tests, which asks for no workers. Each does run its tests on one. Left alone it starts one fewer than there are cores.
- **It works on a copy,** in a folder inside the package, and the package's own `imports` go with it, so `#src/…` should find the copy's. The copy's `tsconfig.json` points two folders up for its base, which isn't there; since 10.2.0 it says it can read ours.

### Which version

**10.2.0, exact, of `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, for the trial and after.** For devalbo's word, and then a reviewer's.

| Version | Out        | For it, and against                                                        |
| ------- | ---------- | -------------------------------------------------------------------------- |
| 10.1.1  | 2026-10-23 | the first line to have Vitest 5; not TypeScript 7's settings file          |
| 10.2.0  | 2026-12-18 | both, and ten days old                                                     |
| 10.3.0  | 2026-12-27 | a day old. All it adds of use to us is the type checker for TypeScript 7.1 |

- **The type checker, a third package, is left out.** It drops faults that wouldn't compile, which no test can catch. If the trial shows that those are most of the noise, it's 10.3.0 or later with it, asked again.
- All three are Apache-2.0, and none runs a script as it's installed. **What the two bring, by cl-rp1/856: 173 packages, 154 of them new to our lock file, which has 369.** None runs a script at install, and no licence asks anything of us. Six known faults, all moderate, in `minimatch` and `qs`, which no version it allows mends: they don't matter as we'd use it, and a scanner would go on naming them. **So it's approved for the trial alone, and asked again for the repo, with its lock file.** One, `typed-rest-client`, sends reports to Stryker's website, and only for its `dashboard` reporter, which isn't switched on.

### The design, if the trial goes well

Contract: [plantedFaults.contract.ts](plantedFaults.contract.ts).

1. **A package, `packages/planted-faults`,** and `pnpm plant-faults` at the root. Nothing of dalbo's uses it, so Stryker is in no build of dalbo.
2. **What it plants in: the lines changed since `--base`,** said or `main`, those not committed too, and not the whole of each file (cl-ops1/1209#1). Stryker takes a range of lines. A file that was only moved is followed by git and has none; nor do lines that are imports alone. `src/` alone, and never a test, a `*.contract.ts` or a list. Or files named, whole, in their place. Each package's are run by themselves, one after another.
   - **Never in a file that ends processes or deletes by a path,** which are on a short list in the package, each with why. It says which it left out, and those are planted by hand.
   - **`HOME` is a new folder for all that it starts,** taken away at the end (cl-rv1/944#3).
3. **Its workers are asked for as a suite's are,** by `suiteStarting`, once for the whole run, and Stryker is given that number. It then sets what a run sets for what it starts, `DALBO_RUN_HAS_WORKERS`, so each of Stryker's processes knows it's inside one that has its workers, and takes one.
   - **It says its progress a fault at a time,** by a small reporter of ours, so a run that hangs is found as any suite's is.
   - It asks for four at the most, so a check isn't kept waiting by it. **If the trial shows Stryker's own process busy all the while, one of them is for that** (cl-vk7/765#3).
   - **The process that asked lives as long as Stryker does,** since the workers are its own; and it ends all that it started, a fault that never ends among them, however it's ended itself. Where it's killed outright, by whichever way the trial shows to hold.
   - **To be designed again before this is approved: how its workers fit with the rest of our tooling** (devalbo, 2026-12-30T15:30:27.278Z: "part of future plan might be how to integrate stryker worker usage with our other tooling"). The trial showed that the above isn't enough: told to use two, it had up to nine processes (cl-vk7/1006). To settle:
     - **What one of its workers costs,** counted in processes and in how busy they are, so that what it asks for is what it uses.
     - **How it's seen:** in `dalbo view checks` and in the list of who has workers, by name, with what it's for and how far it's got, as a suite is.
     - **How it gives way:** whether it waits behind a landing's check and others' suites, and whether it can give workers back partway, since one run can be many minutes.
       - **What's known now, by cl-vk7's [research](workers-research.md) (1011):** StrykerJS can't change its number of workers while it runs, nor ask as it goes. **So the command runs a file or a few at a time, and asks the shared count again before each:** that's how it gives workers back. A design to be weighed, with what each new start costs.
       - **Two of the eight processes only wait,** `pnpm exec`'s: the command starts StrykerJS's own program, without them.
       - **It refuses a package whose unit tests' config has `projects`,** since StrykerJS may then list a fault as left when no test ran. None has today.
       - **`VITEST_MAX_WORKERS` is never set for it:** that wins over the 1 that StrykerJS gives Vitest.
     - **How it's ended:** by `pnpm workers:tidy` where it has stopped, with all that it started.
     - **The simulator first,** for any change to who goes before whom, as for the other ideas about order.
     - **What goes then:** slice-069a's rule of one run at a time, and none while a landing's check runs.
4. **Only ever on a copy.** Stryker can plant in the real files, `inPlace`: that's never switched on, since a run that's killed would leave a fault in somebody's work. The copy is taken away at the end, however it ends, and its folder is in `.gitignore`.
5. **What it has done is kept, and a file isn't planted in again while its result still holds.** devalbo, 2026-12-30T18:51:06.646Z: "is there a way to log/store what test files have already been reviewed/processed by stryker or does it have to be run on every build?"; and of a log of our own, 18:52:20.244Z: "yes". **To be designed, with Design 3:**
   - **Kept by source file, since that's what it plants in:** which lines, or the whole file; the fingerprint of all that the result rests on; and each fault left.
   - **The fingerprint is of what the package's unit tests' task names as its inputs in `moon.yml`,** with the lock file, StrykerJS's version and its settings. A test that reads a file outside its package has to be named there already, or moon's own cache would be wrong too. Anything in it changed, and the file is run again whole. So a changed helper has every file that rests on it run again: slower than StrykerJS's own way, and what it skips can be trusted.
   - **What somebody judged is kept with its reason:** changes nothing, or can't happen. While the code it's in is the same it isn't asked again; once that has changed, the old reason is shown beside the fault, to be looked at again.
   - **To settle, where each is kept.** Suggested: results on this computer, shared by its worktrees as moon's cache is, since they can be worked out again; judgements in git, since they can't.
   - **It says what it skipped,** by file, and when that was run. An option runs all of it again.
   - **slice-069b's sweep reads it** for what's done and what's left.
   - **It can say, over a week, how many faults were left and how many of those were real gaps,** each with the test written for it: what this has been worth, for its theme's look back (`themes/themes.md`). A list of gaps found, and never a score (8). **How much planting by hand it took over is to be settled:** it can't be told from what's kept, so a builder would say it at the hand-off.
   - **StrykerJS's own, `--incremental`, stays off:** it doesn't see a change outside the tests and the files it plants in, as in a helper or a dependency, so it would say "caught" of what isn't now. **slice-069b tries it first** ([its idea](../slice-069b/idea.md); devalbo, 2026-12-31T06:34:22.117Z: "we need the incremental trial in the 69b plan"), and which of the two is worth having is settled by what that shows, before either is built.
6. **What it says:** the lines above, and it ends 0 whatever is left, since it's a list and not a check. It ends 1 where the tests fail as they are, or Stryker stopped: then there's no list, and it says why. Nothing changed: it says so, and ends 0.
7. **`// Stryker disable` is refused,** by `switched-off-checks`, as the other comments of the kind are, and with no row that could allow it. A fault that changes nothing has its reason in the hand-off, and not in the code.
8. **No score is kept or shown,** in what's kept by 5 either. The contract has no place for one.

### Which it takes over, and which stay by hand

| The fault                                                                                                                                                                  | Planted by                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| A small one in a piece of logic: a sign turned round, a condition always true, a whole block emptied                                                                       | `pnpm plant-faults`, with unit tests       |
| **What the tool never makes:** a number changed, one line gone, `.toSorted()` taken out, two things swapped, a wrong value handed on, part of a query, a case nobody wrote | the builder: 11 of cl-rv1's 21 were these  |
| Two commands at once; a write that stops partway                                                                                                                           | the builder, who names the few that matter |
| A setting switched off, in `moon.yml` or the lint's config                                                                                                                 | the builder                                |
| What a new check leans on, switched off; another way of writing each file it reads                                                                                         | the builder, as now                        |
| One wherever the slice promises that faults are caught                                                                                                                     | the reviewer, as now                       |

A pretend file system that fails at each step is still a good unit test, as slice-033c has.

### Still devalbo's to say, after the trial

**Is it part of every hand-off?** Suggested: yes, for a slice that changes code. The builder shows the list, with a test added or a reason for each; the reviewer reads the reasons; nothing is blocked by it. **Till then today's rule stands,** and faults are planted by hand. **And may less be planted by hand?** The rule is "all of a slice's new code", by devalbo's words of 2026-12-28, so that's asked by name, and the guide's words below wait for it (cl-rp1/856#5).

**What a hand-off would show:** how many were planted, caught and left, and a line for each one left (cl-ops1/1209).

### Two at once

Two runs in one folder at once: each has a copy of its own, with a name of its own, and takes away only that. One that's killed leaves its copy, and the next run says so and takes it away once its process is gone. Two in different folders share the count, and neither has the other's workers.

### What it rests on

StrykerJS 10.2.0. **All of it is read and none of it tried,** which is what the trial is for.

| It relies on                                         | The source says                                                                                                                                                                            | Where                                                                                                            | So                                                                                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| it can be held to a number of workers                | "This defaults to `n-1` where `n` is the number of logical CPU cores available on your machine, unless `n <= 4`, in that case it uses `n`."                                                | [configuration](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/docs/configuration.md), `concurrency` | it's always given a number, and the trial counts from outside                                                                                                                        |
| each of its processes takes one worker               | "Will run your tests in a **single thread**"                                                                                                                                               | [the Vitest runner](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/docs/vitest-runner.md)            | a number of workers is that many processes, and its own beside them                                                                                                                  |
| it plants in a copy                                  | "When `false` (default) Stryker will work in the copy of your code inside the temp directory."                                                                                             | configuration, `inPlace`                                                                                         | that's never switched on                                                                                                                                                             |
| the copy is taken away                               | "It will be created if it not exists and is **entirely deleted** after a successful run"                                                                                                   | configuration, `tempDirName`                                                                                     | only after one that went well, so `cleanTempDir` is `'always'`: "Always delete the temp dir, regardless of whether the run was successful"; ours takes away what a killed run leaves |
| it can plant in some lines of a file                 | "It is possible to specify exactly which code blocks to mutate by means of a _mutation range_. This can be done postfixing your file with `:startLine[:startColumn]-endLine[:endColumn]`." | configuration, `mutate`                                                                                          | only what changed is planted in                                                                                                                                                      |
| not used: its incremental mode, which misses changes | "Any other changes to your environment are not detected, such as updates to other files, updated (dev) dependencies, changes to environment variables"                                     | [incremental](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/docs/incremental.md), "Limitations"     | Not tried: by its own words it would say "caught" of what isn't, after a change it doesn't see                                                                                       |
| it reads TypeScript 7's settings                     | "support typescript 7 in tsconfig preprocessing"                                                                                                                                           | [its changelog](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/packages/core/CHANGELOG.md), 10.2.0   | 10.2.0 and not 10.1.1                                                                                                                                                                |

### What it changes, and what that reaches

- **Adds:** the package, a command, two dependencies, a word to `switched-off-checks`. **Reworks:** nothing. **Takes out:** nothing.
- **After:** nothing it needs is waited for. slice-003f's list of variables wants `DALBO_RUN_HAS_WORKERS` on it, for this and for the suites there are. **Before:** nothing. It moves nothing in the queue.
- **The guide's pages, and their words,** once the trial has shown it works. `processes/building.md`, at "faults are planted in all of a slice's new code": "**The small ones by `pnpm plant-faults`,** which lists those no unit test caught: a test is added, or a reason given, for each. **By hand, the few that matter where parts work together:** two commands at once, a write that stops partway, a setting switched off." `test-design.md`, the table above. AGENTS.md's commands, by cl-ops1 at the landing: "`pnpm plant-faults` # small faults planted in what you changed, and those no unit test caught; a list, never a failure (slice-069)".

## Implementation steps

1. The trial, and `trial.md`. **Shown to devalbo, and nothing more till they say go.**
2. The package: which files, the workers, Stryker's report read into the contract.
3. The command and its words; `switched-off-checks`.
4. The guide and the README.

## Validation

- **One planted that's caught, one no test fails for, and one no test reaches:** each said as it is, on a small package made for it.
- **The workers:** with the count full it waits; with some free, no more than it was given are ever at work, counted from outside; and a suite that starts beside it gets the rest.
- **Killed partway:** the real files are as they were to the letter, the next run clears the copy, and its workers are given back.
- **Two at once in one folder:** both end, each with its own list.
- **Tests that fail as they are, and Stryker stopping:** it ends 1, and gives no list.
- **Only what changed:** a test, a contract and a file of another package's that didn't change have none planted. Git is given, never run.
- **A helper changed so that a test catches nothing,** between two runs: the second runs the file again, and says so.
- **Nothing changed between two runs:** the second plants nothing, and says which files it skipped. **Each thing in the fingerprint changed by itself,** a test, a helper, the lock file, a setting: the file is run again.
- **A fault that was judged:** not asked again while its code is the same; shown with its old reason once that has changed.
- **Two runs at once that keep results of one file, and one killed as it keeps them:** what's kept is whole, one's or the other's.
- **`// Stryker disable` in a file** fails `switched-off-checks`.
- `pnpm check`, and it takes no longer than before.

## Timings

None is taken. **It had a limit, taken out** (devalbo, 2026-12-29T17:42:15.252Z: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work").

## Verification record

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, added as slice-069, and this version written, from backlog item 362.
- **2026-12-28:** what done means agreed by devalbo, "yes".
- **2026-12-28, the second version:** cl-ops1/1209, cl-vk7/765, cl-rp1/856 and cl-rv1/944, all of them. The first is `reviews/design/plan-first.md`.
- **2026-12-28:** signed by all four, and "What it rests on" added.
- **2026-12-28:** the trial approved by devalbo, "yes", and handed to cl-ops1.
- **Next:** the trial, and what it shows brought to devalbo.
- **2026-12-30T18:52:20.244Z:** devalbo says yes to keeping what it has done, so that it needn't run again: Design 5, Done's own line, and its tests. Not designed yet, and the contract hasn't it.
- **2026-12-30T15:30:27.278Z:** devalbo asks for its workers to be fitted in with our other tooling: Design 3. The packages, the settings and the docs are slice-069a's, for the open candidate; the sweep is slice-069b's.
