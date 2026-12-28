# slice-069: builders can run StrykerJS on what they changed

Branch `slice-069-planted-faults`. Decided by devalbo.

Affects: `packages/planted-faults` (new), `package.json`, `packages/limits` (`PACKAGE_RULES`, `switchedOff/`), `.gitignore`, `docs/guide/`

**State: the first version, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `fb92d93c`. What done means is agreed (devalbo, 2026-12-28: "yes"). slice-069, `rSNrbBxH`. Nobody owns it. **Its first step is a trial, and the rest is built only if that goes well.** Nothing here has been run: what's said of Stryker is from its docs, its changelog and npm, and of ours from the code.

## Why this slice

Planting faults in all of a slice's new code is a rule. By hand, a builder plants what they think of, and can miss just what their tests missed. StrykerJS makes the small faults itself, and lists those no test caught.

## Interview

- devalbo, 2026-12-28: "yeah, if we're doing mutation testing, is there a library or tool we could leverage to help?"; "i'm ok with giving builders access to stryker, maybe as part of handoff".
- devalbo, the same day, of faults where parts work together: "those seeem more like integration type tests anyway, since the environment or configuration is involved".

## Goal

```text
$ pnpm plant-faults
plant-faults: 4 files changed since main, 2 workers
packages/shared-dalbo-folder/src/decide/workersFor.ts:42  `free < least` became `free <= least`, and no test failed
plant-faults: 131 planted: 128 caught, 1 ran too long, 1 couldn't run, 1 left
```

The numbers are made up.

## Done when

- [ ] **A builder runs one command,** and it plants faults only in the files their slice changed, against unit tests alone.
- [ ] **It lists each fault no test caught,** by file and line.
- [ ] **It can't overload the computer:** its workers come from the shared count.
- [ ] **It isn't part of `pnpm check`, and there's no score to reach.**
- [ ] **The guide says which faults it takes over,** and which are still planted by hand.

## Design and contracts

### The subslices

One. The trial lands nothing, so it's a step of this and not a slice.

### The trial, first

On `packages/shared-dalbo-folder/src/decide/`, four files, 205 lines, in a throwaway clone, by the builder. Two workers, by `--concurrency 2`, and the shared count untouched. Kept in `trial.md` beside this: the settings, the time, and every fault left, with what it is.

| It's to answer                               | How                                                                                                                | It stops here if                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| How long it takes                            | from no cache, three times                                                                                         | over 5 minutes                                         |
| How many left are real gaps                  | the builder sorts each: a gap, changes nothing, or can't happen by its types; a reviewer sorts them again, apart   | under a third are gaps, or neither can tell            |
| Does it work with `packageConfig` and `#src` | one fault planted by hand that a test is known to catch, and one known to be missed: Stryker says the same of both | it can't be made to without changing how our tests run |
| Does it go round the shared count            | `pnpm workers:tidy` and the record, looked at as it runs                                                           | it can't be held to a number                           |

- **Where it stops, devalbo is told what was found,** and the slice ends there: today's rule goes on.
- **The two limits, 5 minutes and a third, are cl-albo1's guesses,** for devalbo to change.
- **No gaps at all isn't a failure of the tool.** These files were tested with care. Then it's run once more, on the four files of `src/` most lately changed, before anybody decides.

**What the code already says of the last two:**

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
- All three are Apache-2.0, and none runs a script as it's installed. Core names 27 packages of its own; those, and what they bring, weren't looked at, and whoever approves it does. One, `typed-rest-client`, sends reports to Stryker's website, and only for its `dashboard` reporter, which isn't switched on.

### The design, if the trial goes well

Contract: [plantedFaults.contract.ts](plantedFaults.contract.ts).

1. **A package, `packages/planted-faults`,** and `pnpm plant-faults` at the root. Nothing of dalbo's uses it, so Stryker is in no build of dalbo.
2. **Which files:** those changed since `--base`, said or `main`, as `pnpm quick` finds them, those not committed too; `src/` alone, and never a test, a `*.contract.ts` or a list. Or files named, in their place. Each package's are run by themselves, one after another.
3. **Its workers are asked for as a suite's are,** by `suiteStarting`, once for the whole run, and Stryker is given that number. It then sets what a run sets for what it starts, `DALBO_RUN_HAS_WORKERS`, so each of Stryker's processes knows it's inside one that has its workers, and takes one.
   - **It says its progress a fault at a time,** by a small reporter of ours, so a run that hangs is found as any suite's is.
   - It asks for four at the most, so a check isn't kept waiting by it.
4. **Only ever on a copy.** Stryker can plant in the real files, `inPlace`: that's never switched on, since a run that's killed would leave a fault in somebody's work. The copy is taken away at the end, however it ends, and its folder is in `.gitignore`.
5. **Every run is whole.** Its incremental mode doesn't see a change outside the tests and the files it plants in, as in a helper or a dependency, so it would say "caught" of what isn't now.
6. **What it says:** the lines above, and it ends 0 whatever is left, since it's a list and not a check. It ends 1 where the tests fail as they are, or Stryker stopped: then there's no list, and it says why. Nothing changed: it says so, and ends 0.
7. **`// Stryker disable` is refused,** by `switched-off-checks`, as the other comments of the kind are, and with no row that could allow it. A fault that changes nothing has its reason in the hand-off, and not in the code.
8. **No score is kept or shown.** The contract has no place for one.

### Which it takes over, and which stay by hand

| The fault                                                                                  | Planted by                                 |
| ------------------------------------------------------------------------------------------ | ------------------------------------------ |
| A small one in a piece of logic: a sign turned round, a condition always true, a line gone | `pnpm plant-faults`, with unit tests       |
| Two commands at once; a write that stops partway                                           | the builder, who names the few that matter |
| A setting switched off, in `moon.yml` or the lint's config                                 | the builder                                |
| What a new check leans on, switched off                                                    | the builder, as now                        |

A pretend file system that fails at each step is still a good unit test, as slice-033c has.

### Still devalbo's to say, after the trial

**Is it part of every hand-off?** Suggested: yes, for a slice that changes code. The builder shows the list, with a test added or a reason for each; the reviewer reads the reasons; nothing is blocked by it. **Till then today's rule stands,** and faults are planted by hand.

### Two at once

Two runs in one folder at once: each has a copy of its own, with a name of its own, and takes away only that. One that's killed leaves its copy, and the next run says so and takes it away once its process is gone. Two in different folders share the count, and neither has the other's workers.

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
- **A helper changed so that a test catches nothing,** between two runs: the second says so.
- **`// Stryker disable` in a file** fails `switched-off-checks`.
- `pnpm check`, and it takes no longer than before.

## Timings

The trial says what a file costs. For a slice's change, over 10 minutes is too slow, and is brought back before it's landed.

## Verification record

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, added as slice-069, and this version written, from backlog item 362.
- **2026-12-28:** what done means agreed by devalbo, "yes".
- **Next:** its readers; then devalbo's approval, of the trial and of 10.2.0.
