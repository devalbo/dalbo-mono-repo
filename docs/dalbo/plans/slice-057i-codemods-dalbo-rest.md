# slice-057i: the codemods are run over dalbo's source and its other tests

Branch `slice-057i-codemods-dalbo-rest`. Decided by devalbo.

Affects: `packages/dalbo/src/` and `bin/`; `tests/integration/`, `property/`, `stress/`, `helpers/`; and, by `required-parameter` alone, every package; `packages/codemods`, for the mend; `codemods.json`; `lint-counts.approved.json`, and the other two lists where a count falls

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the third version, agreed by all four readers, 2026-12-28 (UTC), by cl-albo1, counted on `main` at `2d92c82a`. slice-057i, `yoSzwBfM`, a subslice of slice-057. It's built for the open candidate, on `4c8cbe9b749ac4fdf7a8df91ce5ac6e28fe41dac`, and joins it last. **Changed since, by devalbo's word, 2026-12-30T04:18:27.730Z, "yes", through cl-ops1 (1543): Designs 10 and 11.**

## Why this slice

The last of what a command can clear, 296 finds in dalbo's source among them. The source is where a moved `await` would change what the program does, so it's by itself and last.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that slice-064a makes the commands and no slice runs them.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, 2026-12-28: "yes", that a file only a codemod changed keeps its plain strings and numbers for now.

## Goal

What a command can clean here is clean, and each place it left was read by somebody.

## Done when

- [x] **None of these is left here,** but a place named at the hand-off with why:

  | The codemod          | The lint's rule          | Here now                                        |
  | -------------------- | ------------------------ | ----------------------------------------------- |
  | `expect-resolves`    | `prefer-expect-resolves` | 143 of dalbo's 570                              |
  | `await-alone`        | `await-stands-alone`     | 268 in the source; the rest of the tests' 1,464 |
  | `strict-equal`       | `prefer-strict-equal`    | 231 of 1,444                                    |
  | `required-parameter` | `no-defaults`            | 349, all there are, in every package            |

  _Shown by:_ the four commands without `--write` at `3b26e731f`: 0 places to change; 0, 16, 1 and 0 left. The 17 are under What went differently, each with why. `no-defaults` counts 52 still, which are another thing: a field's value where an object of options is taken apart.

- [x] **Every test there was is there, by its own title, and passes.** What it checks is the same or stricter, never less.

  _Shown by:_ `pnpm tests:kept`, in `quick`: 0 weaker. 24 are called gone: 23 are under a `describe` that was split or renamed, with their own titles, and one was taken out by slice-062h's words, `a88aebec2`, and not here. Ten tests had what they expect changed, and each failed.

- [x] **Anyone can make the codemods' commits again,** from the commands in this plan and `codemods.json`, and get the same files.

  _Shown by:_ cl-vk7 made all 26 again, of both runs, each the same to the byte (cl-vk7/1040).

- [x] No count of any list has risen, and none is loosened.

  _Shown by:_ the three lists beside the candidate's, row by row: none risen. The lint's finds went from 3,491 to 2,119, plain types from 219 to 154, and smells from 423 to 422.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The order: `expect-resolves`, `await-alone`, `strict-equal`, and then `required-parameter`, once, `--under packages`:** it gives each default to its calls, and calls are in other packages, so by package or folder it would leave most of them (cl-vk7/716#1). It's every package's here, the 349 there are. The first clears a third of the awaits with no new name. `strict-equal` comes after both, so a test that fails then failed for being stricter, and for nothing that moved.
2. **The commits, in this order** (cl-vk7/716#2, #3):
   - **What's settled first:** each codemod is run over the whole slice without `--write`. **Files, functions and `describe`s that would go past their length, or to 49 lines for a function and 294 for a file, are split** (cl-rp1/800#1), since the lint counts one as near its limit from 98% of it. The run lists each: `--longest-function 50,49 --longest-file 300,294`. Names are given in `codemods.json` for each function with five places or more over the slice, and `pure` rows. A name goes by its function alone, so one added later would change an earlier commit when that's made again.
   - **How much is left by hand is counted from that run, and said before anything is written:** the files with a place left that also have a row in `naked-types.approved.json`, since each of those comes down to none (cl-rp1/800#3).
   - **The codemods, all of them, one a commit, the tests a folder at a time and the source a folder at a time, never both in one,** and nothing else in it. `required-parameter`'s is one commit, source and tests together, as a call and what it calls change at once.
   - **Then what they left, by hand.** Never between two codemods: one that stands on a commit by hand can't be made again without it, and much of what `expect-resolves` leaves as `order` is what `await-alone` does next.
   - **Last, `--today` by itself,** which lowers the lists. A codemod's commit has nothing else in it, so the counts are read at the end.
   - **So `strict-equal`'s commit may have tests that fail,** put right by the commits by hand. The checks are read after the last commit by hand and `--today`'s.
3. **By hand, each place the last report of each codemod names, by its reason.** `no-name`: named where it is. `negated`: what was meant is written, as `not.toHaveLength(0)`. `order`: the value is worked out on a line before.
4. **A test that fails for being strict is read, and never put back to `toEqual`:** most often a field is there and `undefined`. If the code is wrong to give it, that's a find of its own, sent to cl-albo1, and the test says what's true today.
5. **A `pure` function only works a value out, and never throws, so a schema's `parse` isn't one** (cl-rv1/870#1): moved, what's awaited would run though the `parse` before it refused. **The reviewer reads each row at the function itself, and each place that rests on one** (cl-rv1/870#2). Those are found by two runs without `--write`, one with `codemods.json` as it is and one with `pure` empty: what the first changes and the second leaves.
6. **The names it chose are read before it's written,** as the report lists them by function.
7. **`main` is merged in, as for any slice; no commit is made again for the landing** (cl-ops1/1087#1), so what lands has the signed head behind it.
   - **A file in conflict that only a codemod changed is taken whole from `main`.** One that was changed by hand too is merged by eye; the hand-off lists those (cl-ops1/1087#2).
   - **The merge is committed, then the same commands are run again over the slice, in the same order, one a commit.** They change only what `main` brought.
   - **The reviewer reads those few commits and their reports,** and any place that rests on a `pure` function whose own file has changed since it was read (cl-rv1/870#3). A new test may need a split first.
8. **A file only a codemod changed keeps its plain strings and numbers;** one that's edited by hand comes down to none.
9. **A rule that has no find left anywhere is named in `atNone.ts`,** by whichever of the three slices lands last, and is an error from then on.
10. **`required-parameter` is mended first, a commit of its own before any codemod's** (cl-rp1/1025). Tried whole on a clone, it left a file that doesn't parse and seven calls that don't typecheck. Both are left and listed from now on, `not-every-call`, with why, a test first for each:
    - **a call that gives what may be `undefined`,** `setupFilesWith(test.setupFiles)`, since with a default that means the default. By hand, the call says it: `test.setupFiles ?? []`;
    - **a default that comes after an optional parameter,** `(over?: Over, before = [])`, since one that has to be given can't come after one that needn't.
11. **It's built before slices 062g, 062h and 057f are in the candidate, and what they change is left till last.**
    - **The codemods are run over everything,** so that the commands alone make the same commits again. **By hand, what those three change is left:** 37 of the 223 files, and what slice-057f is to change in the stores' packages.
    - **Once slices 062h and 057f are in,** the candidate is merged and the same commands are run again, by Design 7, with the candidate in `main`'s place. Then those files by hand, and the counts and the names again.
    - **One thing the second run can't put right:** a file taken whole from the candidate may call a function whose default has gone by then, and `required-parameter` has nothing left there to find. `tsc` names each such call, and it's given the value by hand, the one that the default had.

### What it changes, and what that reaches

- **Adds:** rows in `codemods.json`. **Reworks:** the lines above; what the program does is as it was. **Takes out:** nothing.
- **Crosses:** slices that change dalbo's source, which is most. `required-parameter`'s commit reaches every package. So it's landed by itself, the day it's signed off, with no slice in review that changes much of dalbo, by cl-ops1's choice, and before slice-049 moves the files. A branch in flight that meets it takes `main` with its own side kept, and runs the codemod over the files it had changed; but a file the slice changed by hand too, which its hand-off lists, is merged by eye.
- **The guide's pages, and their words:** none; slice-064a brings them.

## Implementation steps

0. The mend of `required-parameter`.
1. The integration, property and stress tests, and the helpers.
2. The source, a folder at a time; then `required-parameter`, over every package. **No lock is held longer:** a name given to an awaited value never puts another `await` inside a hold; the reviewer reads each change in `facts/` and `recording/`.

## Validation

- **The mend:** a test of each of the two, that fails on the code before; and the codemod written over all of `packages` in a throwaway clone, where every file parses and the types pass.
- **The unit tests of what's changed,** before, after `await-alone`'s last commit, and at the end: the same titles, all passing. After `strict-equal`'s, those that fail are listed, and each is among what's put right by hand.
- **Ten changed tests have what they expect changed,** and each fails.
- **The codemods' commits made again** in a second worktree: the same files to the byte. Once, at the review.
- **Each place that rests on a `pure` row,** read (Design 5): a test that passes before and after hardly ever says in which order.
- `pnpm tests:kept`: none gone. `pnpm check`.

## Timings

`pnpm check`'s own time before and after, once each: a strict comparison costs next to nothing. Said at the hand-off.

No whole `pnpm check` was timed before and after: its parts were run apart, and in this slice's hours other suites shared the computer, so a time would say more of them than of this.

## Verification record

| Step                                      | Commit                                     | Verified by                                               | Came back          |
| ----------------------------------------- | ------------------------------------------ | --------------------------------------------------------- | ------------------ |
| 0 to 2, by hand after, and the second run | `3b26e731fefd93b62312d402e8a4c16f43e3a7a6` | cl-vk7, `2244c76b982b0b17fda5cec97e5b8b98226e7946` (1040) | once, for one test |

## What went differently from the plan, and why

- **It was built in two runs,** as Design 11 has it: the first on `4c8cbe9b7`, the second on the candidate once slices 062h, 049c, 064b and 057f were in it. The second run's codemods are `f71a62daa`, `6ca8cf2f1`, `e28400bc4` and `0425a2f9a`, 42 places in all.
- **48 defaults were left by the second run,** since the codemod can't see what a call means by leaving one out. A program written for the once, kept in the slice's `ready/given.ts.txt`, gave 35 of them to their calls. Six came to be worked out inside the function, where the type already let the argument be left out, and seven were given by hand.
- **16 awaits stay, and one `toEqual`.** In one arm of a condition, or behind `&&` or `??`, where a line before would run it when it isn't to be: `slicePlan.ts` 197; `run.ts` 119, 130, 144, 146; `parity.ts` 85, 99; `import.ts` 86; `backup.ts` 101, 113; `going.ts` 43; `gitProcess.ts` 197. In a loop's condition: `rewrite.ts` 257. What it gives has no name of its own: `run.ts` 218, `import.ts` 156, `ranOn.ts` 51. The `toEqual` is after `.not`, in `migrateSteps.ts` 201, where strict is easier to pass.
- **`commands/store/ranOn.ts` is new,** what `storeAccess.ts` did on a store once it's opened: that file was at its limit. It has its row in `HOLDS`.
- **Some functions are two now,** where a default stood for another way to call it: `dalboFed` and `dalboAt`, `sharedDalboFolderFor` and `sharedDalboFolder`, `toldOf` and `endsWithSuite`, `withWorkersOf` and `withWorkers`, `testRunNamed` and `testRunOf`, `fakeScanOf` and `fakeScan`, `byHandUnheld` and `byHand`, `aboutTheTrio` and `aboutThePair`, `changedIn` and `changed`, `saidByRows` and `saidOf`, `onSo` and `on`.
- **`codemods.json` has no `pure` row,** so no place rests on one, and Design 5's reading has nothing to read.
- **Two tests more, for planted faults that got by.** One is cl-vk7's: a start leaves its folder alone once somebody has put it on another branch. The other: where a `slice start` stopped once its plan was committed, going on with it says the commit its branch was cut from, and not the plan's. The code was right.
- **No `pnpm check` as one command:** every static check, unit, integration and property test, and every one of dalbo's scenarios was run, each by itself.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted. The second version: `required-parameter` once and last, every codemod before anything by hand, and names settled first (cl-vk7/716).
- **2026-12-28 (UTC):** agreed by cl-ops1 (1091), cl-rp1 (806), cl-rv1 (880) and cl-vk7 (716). 45 lines put right to 49, and 294 for a file.
- **2026-12-28 (UTC):** approved by devalbo, added, and handed to cl-ops1's build queue.
- **2026-12-30T04:18:27.730Z:** its build begun, by devalbo's word through cl-ops1 (1543), before slice-062h is in; and `required-parameter` mended in it, found by cl-rp1 (1025) by writing the whole on a clone. The plan as it was approved is `reviews/plan.approved.md`.
- **2026-12-30 (UTC):** built in two runs, the second on the candidate with slice-057f in it, and joined last.
- **2026-12-30 (UTC):** reviewed by cl-vk7, and back for one test, which cl-vk7 wrote.
- **Next:** cl-vk7's look at that commit, and the landing.
