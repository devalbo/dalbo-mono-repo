# slice-047b: a check runs in stages

Branch `slice-047b-check-stages`. Decided by devalbo.

Affects: `packages/vitest-preset`: `bin/check.ts`, `src/daily/`; the README, `AGENTS.md`'s line on `pnpm check`; the guide's concepts, and `processes/dailies.md`'s part 15 where it reads moon's report

**State: approved** by devalbo, 2026-12-26 (UTC): "yes", after a walk-through, to the plan at blob `3e6d661426a726274520812591b2071121f93e7c` and `stages.contract.ts` at `6d8d698aa9ca6692f69c2027208e77555fcb9349`, `--stop-at-first-failure` included, to start once slice-047a is on `main`. By cl-albo1, held again to `main` on 2026-12-27 (UTC), at `b8271d95e191f672c3b590ad1cb90baa32e93b08`, slices 047a and 047f landed: nothing in it changes, and its contract passes the contract check there. Its id is `O1jDW_WS`.

## Why this slice

`pnpm check` stops at the first check that fails, and stops the rest where they are. So a format fault hides a type error till the next run, and a run that was going to fail on format has started the tests.

## Interview

- devalbo, 2026-12-24: "i believe we did have different phases in bfg monorepo"; "yes, slice/design to bring stages concept over, but i'm willing to formalize checks/organization while it's open".
- devalbo, 2026-12-26: "yes", to [the definition of done](idea.md).

## Goal

As agreed, [whole](idea.md): one `pnpm check` tells you everything the quick checks find wrong, and the long tests don't start on code those have failed. Its last lines, where two do:

```text
check: static: failed: root:format, dalbo:typecheck
check: tests: not run, since static failed
```

## Done when

- [x] With a format fault and a type error put in at once, one `pnpm check` names both, starts no test, says the tests weren't run and why, and exits 1.
      _Shown by:_ the real moon, 2026-12-27: eight checks named, `root:format` and seven packages' `typecheck`, no test begun, exit 1, 14.6 s. `checkProcess.test.ts`, "starts no test where a static check failed".
- [x] With nothing wrong, `check` and `check:all` start every check they started before, by name, and the last two lines say each stage passed.
      _Shown by:_ the words each command gives moon, before and after, listed by moon itself: the same 70, now 52 and 18, none gone, new or twice, for both commands. A whole `pnpm check` that ended `check: static: passed`, `check: tests: passed`.
- [x] With two suites failing, both are named, and the others have run to their end.
      _Shown by:_ the real moon, over `brands` and `limits`: `check: tests: failed: brands:coverage, limits:coverage`, exit 1. And with `brands` and `shared-dalbo-folder` failing, both were named, and `limits`' and the folder's integration tests went on to pass, 10 and 90 s after the first had failed.
- [x] With two suites failing and `--stop-at-first-failure`, the first to fail is named, the rest are ended, the last line says it stopped there, and the exit is 1. With a static check failing, it's the same.
      _Shown by:_ the same two: `brands:coverage; stopped there, so more may fail`, exit 1, 2.0 s; and with a format fault, `root:format; stopped there, so more may fail`, no test begun.
- [x] A check whose row is added to the list is in a stage with nothing more written.
      _Shown by:_ `stages.test.ts`: each stage is what the list has, by `underReview` alone, and `STAGE_OF` doesn't compile without a value of it.
- [x] A stage stopped by a signal, or by moon itself with no check failed, isn't said to have passed, and the exit isn't 0. Stopped in `static`, `tests` never starts, and moon is ended too (cl-rv1/690#1).
      _Shown by:_ the real moon, told SIGTERM in each stage: exit 1, neither said to have passed, `tests` never begun from `static`, nothing left running. `checkProcess.test.ts`, three signals in each stage; `stageEnd.test.ts`, a moon that failed with no check.

## Design and contracts

### The subslices

None: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

The words are [stages.contract.ts](stages.contract.ts).

1. **Two stages, `static` and `tests`,** and not the three slice-047 outlined. All the static checks of today take 5 seconds from no cache; in two halves they'd take as long, and a type error would wait on a format fault.
2. **A check's stage comes from what it has under review:** `running-program` is `tests`, and all else is `static`. So there's no field to fill in, and none to get wrong.
3. **Each stage is one `moon exec --on-failure continue`,** as `quick` and the daily do it, in place of `moon run`: the rest go on when one fails, and the exit is still 1. **No `--summary` is asked for,** so it ends as `moon run` does, `Tasks: 63 completed`, which `progress.py` reads (cl-ops1/748). What `check:all` needs, `--force` and `DALBO_TEST_RUN=whole`, and any word typed after, go to both.
4. **The tests carry on past a failure too.** Today the first to fail stops the others, and what was stopped isn't in the cache, so the next run does it again. This is the one change where the tests are what's wrong: such a run takes as long as one that passes. **It's more than the definition of done says, so devalbo is told of it by name** (cl-rp1/641#1). Each failure is still said as it happens, after 1.1 and 1.6 s in cl-vk7's try, so a builder can begin the mend; what ran is kept in the cache; and it holds the shared workers to its end (cl-vk7/573).
5. **Which failed is read from moon's report,** `.moon/cache/runReport.json`, as `quick` reads it, and never from its text. A report older than the stage isn't its own, so that's `failed-unread`, said so.
6. **The second stage writes over the first's report,** so each is copied as it ends to `.check/numbers/check-static.json` and `check-tests.json`, in the root's `.check`, which git ignores (cl-ops1/748).
7. **`quick` and `daily` stay as they are.** `quick` already names all it finds, and runs its tests beside its static checks to be fast; the daily has no static ones.
8. **Its word:** `DevCheckStage`. slice-003a4's design has each check as a stage of a run, and is brought to this when it's updated.

9. **`--stop-at-first-failure`, typed after `pnpm check` or `check:all`,** stops at the first failure, in either stage (devalbo, 2026-12-26: "can we add a parameter to stop running after 1st failure (it's ok to run all by default)"). Left out, all of a stage runs. It's ours, as slice-047a's `--cached` is, and becomes moon's `--on-failure bail`.
   - **What moon does then,** tried 2026-12-26 on four small tasks: it ends those still running at once, and its report has none of them. So the last line says it stopped, and never that the one it names is all that's wrong: `check: tests: failed: dalbo:integration; stopped there, so more may fail`.
   - **A suite isn't cut short by its own first failure:** it's the suites beside it that end. What they'd done isn't in the cache.
   - **`quick` and `daily` don't take it,** as they don't change here. slice-003a4's `dalbo check` takes the same word.

### Tried

2026-12-26, 21:25 UTC, `main` at `0ca434c7`, 14 cores, a load of 2 to 3, once each:

| What                         | From no cache | From the cache |
| ---------------------------- | ------------- | -------------- |
| all static checks, 43 tasks  | 4.8 s         | 1.3 s          |
| `typecheck` and `lint` alone | 2.8 s         | not timed      |
| the rest alone               | 2.0 s         | not timed      |

**So a check from no cache starts its tests some 5 seconds later, on a quiet computer,** beside 15 m 47 s for the last candidate; and more now that slice-047c's `tests-load` is in, which loads the stress cases: it took 8.2 s by itself in that slice's candidate (cl-rp1/641), and the whole stage, 47 tasks, 14.5 s from no cache at a load of about 40 (cl-vk7/573#1). A quiet computer's isn't measured with it in. **`tests-load` is `static` though it starts Vitest,** as it runs no test; should it grow past half a minute, it's looked at again.

### What it changes, and what that reaches

- **Adds:** the stages, their two lines, the two reports kept, and `--stop-at-first-failure`.
- **Reworks:** how `bin/check.ts`, slice-047a's, starts moon, and its tests.
- **Takes out:** nothing. No test goes.
- **Reaches:** every hand-off, candidate and landing. moon is started twice, so its own summary is printed twice; cl-ops1's `progress.py` and part 15 of the daily read what it prints and its report.
- **Crosses:** slice-047a, which it's built on; slice-047g, which takes `seams` out of the tests.

**Starts once slice-047a is on `main`.** It and slice-047g don't wait for each other.

## Implementation steps

1. The stages from the list, each run whole, and the last lines.
2. The reports kept; the docs.

## Validation

`pnpm check`. **By the reviewer,** in a throwaway clone: the two faults at once; two suites failing, with `--stop-at-first-failure` and without; a signal in each stage; and the names started at the commit the branch began from and at the head, compared as slice-047a's were.

## Timings

`pnpm check` with everything cached, before and after: over 2 seconds more is too slow. The builder times it, and the static stage beside another worktree's suites.

By cl-vk7, 2026-12-27 (UTC):

- **All cached:** 2.7, 2.6 and 2.4 s before, on slice-047a's branch; 3.3, 3.3 and 3.5 s after, at a load of 32: under a second more.
- **The static stage, 52 tasks, 8 of them run, with another worktree's checks running:** 4.8 s. From no cache beside them it wasn't timed.
- **A whole check,** no test of it cached: 11 m 17 s for `tests`, with a trial's suites beside it for some of that.

## Verification record

| Step                          | Commit               | Verified by                                               | Came back                      |
| ----------------------------- | -------------------- | --------------------------------------------------------- | ------------------------------ |
| 1, 2                          | the head handed off  | cl-vk7: `pnpm check`, and 25 faults planted               | two got by, and are caught now |
| with `main`, slice-047g in it | the head handed back | cl-vk7: `pnpm check`, and four faults planted in the stop | all caught                     |

## What went differently from the plan, and why

- **The contract is in `src/runs/`,** as `src/daily/` has its twelve entries. `MoonStartOf` moved there from slice-047a's `checkList.contract.ts`: its words are a stage's each, and it says whether the first failure stops it. The two commands' names are a type of their own there, `StagedCommand`, since three functions wrote them out.
- **A stage that was stopped names no check.** moon writes each suite it was running as `failed`, as if by its own fault; only the report's own `status` tells. So a run told to stop is `failed-unread`, and says so.
- **A stage passed only where moon wrote a report of it.** So `pnpm check --help`, or a `--query` that matches no check of a stage, ends 1, and the last line says that may be why. A `--query` that leaves `tests` nothing did pass before.
- **The last run's two reports are removed as one begins,** or a stage that isn't run would leave the last one's there as its own.
- **The exit is 1 for anything that didn't pass,** and no longer moon's own.
- **Two faults got by at first,** both in how a stop was tested: the tests waited for the command's output to close, so a moon never told to stop, and one not waited for, both looked right.
- **A stop that comes between the two stages is heard before the tests are begun.** cl-rv1 found that no test held it (720#1). Trying one showed that the look there couldn't see such a stop: Node hears a signal as its loop goes round, and nothing between the stages let it, so the tests' moon was started and then ended at once. `stoppedByNow` lets it be heard first. The case counts what `check.ts` starts, since a moon ended as it begins never says it began.
- **`main` merged with slice-047g in it:** `seams` and `contract` are off the list, so the tests that wrote them out don't.
- **Tests gone, 11 cases by their names, none without its replacement:** in `moonStart.test.ts`, four, the same by stage; in `checkProcess.test.ts`, "starts moon for %s", now "for each stage of %s"; the four stops, now in each stage; and "ends as moon does where a check failed", which held that moon's exit was passed on. It's 1 now, held by "starts no test where a static check failed" and "names the suite that failed".

## Closeout

## Retro

## Review

## The story so far

- **2026-12-26 (UTC):** what done means agreed by devalbo. Timed, and designed by cl-albo1.
- **2026-12-26 (UTC), agreed** by cl-ops1 (748), cl-rp1 (641), cl-vk7 (573) and cl-rv1 (690), at plan blob `653fab48`; what rode is in, and `--stop-at-first-failure` added at devalbo's word.
- **2026-12-26 (UTC), approved by devalbo:** "yes", after a walk-through.
- **2026-12-27 (UTC), held to `main` with slice-047a in it:** moon is a group of its own in `bin/check.ts` now, and a stop reaches all of it, so box 6 is of both stages' groups.
- **2026-12-27 (UTC), built** by cl-vk7, and tried on the real moon.
- **Next:** cl-rp1's review.
