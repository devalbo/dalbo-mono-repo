# slice-057h: the codemods are run over dalbo's unit tests

Branch `slice-057h-codemods-dalbo-unit`. Decided by devalbo.

Affects: `packages/dalbo/tests/unit/`, 336 files; `codemods.json`; `lint-counts.approved.json`, and the other two lists where a count falls

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the third version, agreed by all four readers, 2026-12-28 (UTC), by cl-albo1, counted on `main` at `2d92c82a`. slice-057h, `P340yc7k`, a subslice of slice-057. It's built after slice-057g. Its branch is cut from `main` when its build starts.

## Why this slice

The most of what's left: dalbo's tests have 3,614 of the 5,392 finds a command can clear, and most of those are in its unit tests.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that slice-064a makes the commands and no slice runs them.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, 2026-12-28: "yes", that a file only a codemod changed keeps its plain strings and numbers for now.

## Goal

What a command can clean here is clean, and each place it left was read by somebody.

## Done when

- [x] **None of these is left here,** but a place named at the hand-off with why. _Shown by:_ each command below without `--write`, which finds nothing under `packages/dalbo/tests/unit`; cl-vk7 ran them too (966).

  | The codemod       | The lint's rule          | Here now                                                  |
  | ----------------- | ------------------------ | --------------------------------------------------------- |
  | `expect-resolves` | `prefer-expect-resolves` | 427 of dalbo's 570                                        |
  | `await-alone`     | `await-stands-alone`     | the most of 1,464 in dalbo's tests; counted as it's begun |
  | `strict-equal`    | `prefer-strict-equal`    | 1,213 of 1,444                                            |

- [x] **Every test there was is there, by its own title, and passes.** What it checks is the same or stricter, never less. _Shown by:_ the verification record's last row but one: 3,243 unit tests, each title traced, and ten changed tests made to fail.
- [x] **Anyone can make the codemods' commits again,** from the commands in this plan and `codemods.json`, and get the same files. _Shown by:_ cl-vk7 made all 33 again in a second clone, the same to the byte (966).
- [x] No count of any list has risen, and none is loosened. _Shown by:_ `lists-held`, `lint-counts`, `code-smells` and `naked-types`, in the static checks at the head handed off.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The order: `expect-resolves`, `await-alone`, `strict-equal`.** `required-parameter` isn't run here but once, over every package, in the last of the three slices: it gives each default to its calls, and calls are in other packages (cl-vk7/716#1). The first clears a third of the awaits with no new name. `strict-equal` comes after both, so a test that fails then failed for being stricter, and for nothing that moved.
2. **The commits, in this order** (cl-vk7/716#2, #3):
   - **What's settled first:** each codemod is run over the whole slice without `--write`. **Files, functions and `describe`s that would go past their length, or to 49 lines for a function and 294 for a file, are split** (cl-rp1/800#1), since the lint counts one as near its limit from 98% of it. The run lists each: `--longest-function 50,49 --longest-file 300,294`. Names are given in `codemods.json` for each function with five places or more over the slice, and `pure` rows. A name goes by its function alone, so one added later would change an earlier commit when that's made again.
   - **How much is left by hand is counted from that run, and said before anything is written:** the files with a place left that also have a row in `naked-types.approved.json`, since each of those comes down to none (cl-rp1/800#3).
   - **The codemods, all of them, one a commit, a folder of `tests/unit/` at a time, the twelve of them,** and nothing else in it.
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

### What it changes, and what that reaches

- **Adds:** rows in `codemods.json`. **Reworks:** the lines above; what the program does is as it was. **Takes out:** nothing.
- **Crosses:** every slice that adds a test to dalbo: slices 045d, 033d, 060, 062, 041 and 003a4 among them. So it's landed in a gap between two of those, by cl-ops1's choice. A branch in flight that meets it takes `main` with its own side kept, and runs the codemod over the files it had changed; but a file the slice changed by hand too, which its hand-off lists, is merged by eye.
- **The guide's pages, and their words:** none; slice-064a brings them.

## Implementation steps

1. `commands` and `facts`, 128 files.
2. `sliks`, `adapters`, `recording` and `cli`, 134.
3. The six others, 74.

**The commands,** each a commit, over one folder at a time, `packages/dalbo/tests/unit/<folder>`, which the commit's subject names. All of the first codemod's commits, then all of the second's, then the third's:

```sh
node packages/codemods/bin/codemod.ts expect-resolves --under packages/dalbo/tests/unit/commands --write
node packages/codemods/bin/codemod.ts await-alone --under packages/dalbo/tests/unit/commands --longest-function 50,49 --longest-file 300,294 --write
node packages/codemods/bin/codemod.ts strict-equal --under packages/dalbo/tests/unit/commands --write
```

## Validation

- **The unit tests of what's changed,** before, after `await-alone`'s last commit, and at the end: the same titles, all passing. After `strict-equal`'s, those that fail are listed, and each is among what's put right by hand.
- **Ten changed tests have what they expect changed,** and each fails.
- **The codemods' commits made again** in a second worktree: the same files to the byte. Once, at the review.
- **Each place that rests on a `pure` row,** read (Design 5): a test that passes before and after hardly ever says in which order.
- `pnpm tests:kept`: none gone. `pnpm check`.

## Timings

`pnpm check`'s own time before and after, once each: a strict comparison costs next to nothing. Said at the hand-off.

## Verification record

| Step                               | Commit                             | Verified by                                                                                       | Came back                                   |
| ---------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Names, and the splits              | `4974cd00`, `f7dda8f4`             | cl-rp1: the whole sequence tried in a throwaway clone, before and after the splits                | 12 blocks too long, split                   |
| The codemods, 33 commits           | to `ba77f560`                      | cl-rp1: typecheck, and all 3,243 unit tests                                                       | nothing                                     |
| By hand                            | `4a8b6981`, `f2a975fd`, `a5121bbb` | cl-rp1: every changed file's tests; none of the files is on the plain-types list                  | one function too near its length, shortened |
| The candidate with slice-056 in it | `52a7b57b`                         | cl-rp1: no clash, and no new place for the three rules                                            | nothing                                     |
| All of it                          | `0348dd08`                         | cl-rp1: 3,243 unit tests with coverage at 100%; each title traced; ten changed tests made to fail | nothing                                     |
| slice-057g's next head merged in   | this commit's parent               | cl-rp1: no clash; it brings one test of `store-evolu` and that slice's plan                       | nothing                                     |

## What went differently from the plan, and why

- **Every place is gone,** so none is named as left. No place rests on a `pure` row, as there's none.
- **Twelve tests are under a `describe` of another name,** as theirs were split for length; each keeps its own title. One test of `cli/main` was split in two, so there's one more.
- **No test failed for being strict,** so there was nothing to put right after `strict-equal`.
- **Two `.not.toEqual` in `startIn.test.ts`** are `.not.toStrictEqual` now, after a line that holds the two results to be the same before anything is changed. So the only difference each can find is the one it planted.
- **Four files of `facts/parity` are slice-062f's too.** They're done here by hand, so that this slice is whole. Where the two meet, that slice's are taken, and the places done again (Design 7).
- **No whole `pnpm check`,** nor its time before and after: devalbo's rule for hand-offs, 2026-12-29, is every static check, `pnpm quick`, and every test of each package changed; and of times, the same day, "stop being so interested in timings as gates".

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted. The second version: `required-parameter` once and last, every codemod before anything by hand, and names settled first (cl-vk7/716).
- **2026-12-28 (UTC):** agreed by cl-ops1 (1091), cl-rp1 (806), cl-rv1 (880) and cl-vk7 (716). 45 lines put right to 49, and 294 for a file.
- **2026-12-28 (UTC):** approved by devalbo, added, and handed to cl-ops1's build queue.
- **2026-12-30 (UTC):** built by cl-rp1, on slice-057g's `7d5fc723` and the candidate `0244aaf1`.
- **2026-12-30 (UTC):** reviewed by cl-vk7 (966): the code is right, and the plan wanted its commands written out and what shows each box.
- **Next:** its sign-off.
