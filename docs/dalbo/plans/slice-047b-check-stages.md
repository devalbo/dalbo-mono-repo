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

- [ ] With a format fault and a type error put in at once, one `pnpm check` names both, starts no test, says the tests weren't run and why, and exits 1.
- [ ] With nothing wrong, `check` and `check:all` start every check they started before, by name, and the last two lines say each stage passed.
- [ ] With two suites failing, both are named, and the others have run to their end.
- [ ] With two suites failing and `--stop-at-first-failure`, the first to fail is named, the rest are ended, the last line says it stopped there, and the exit is 1. With a static check failing, it's the same.
- [ ] A check whose row is added to the list is in a stage with nothing more written.
- [ ] A stage stopped by a signal, or by moon itself with no check failed, isn't said to have passed, and the exit isn't 0. Stopped in `static`, `tests` never starts, and moon is ended too (cl-rv1/690#1).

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

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-26 (UTC):** what done means agreed by devalbo. Timed, and designed by cl-albo1.
- **2026-12-26 (UTC), agreed** by cl-ops1 (748), cl-rp1 (641), cl-vk7 (573) and cl-rv1 (690), at plan blob `653fab48`; what rode is in, and `--stop-at-first-failure` added at devalbo's word.
- **2026-12-26 (UTC), approved by devalbo:** "yes", after a walk-through.
- **2026-12-27 (UTC), held to `main` with slice-047a in it:** moon is a group of its own in `bin/check.ts` now, and a stop reaches all of it, so box 6 is of both stages' groups.
- **Next:** started, and built.
