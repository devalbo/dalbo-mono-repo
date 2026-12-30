# slice-057g: the codemods are run over every package but dalbo's

Branch `slice-057g-codemods-packages`. Decided by devalbo.

Affects: every package but `packages/dalbo`, source and tests; `codemods.json`; `lint-counts.approved.json`, and the other two lists where a count falls

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the third version, agreed by all four readers, 2026-12-28 (UTC), by cl-albo1, counted on `main` at `2d92c82a`. slice-057g, `i7IlWEd7`, a subslice of slice-057. It's built after slices 064a and 051. Its branch is cut from `main` when its build starts.

## Why this slice

1,297 finds that a command can clear, in the ten smaller packages. The first run of the codemods on our own code, where a mistake is easiest to see.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that slice-064a makes the commands and no slice runs them.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, 2026-12-28: "yes", that a file only a codemod changed keeps its plain strings and numbers for now.

## Goal

What a command can clean here is clean, and each place it left was read by somebody.

## Done when

- [x] **None of these is left here,** but a place named at the hand-off with why: none is, in any of the eleven packages, `codemods` among them, by the lint's own run at `1def68e5`:

  | The codemod       | The lint's rule          | Here now |
  | ----------------- | ------------------------ | -------- |
  | `expect-resolves` | `prefer-expect-resolves` | 165      |
  | `await-alone`     | `await-stands-alone`     | 341      |
  | `strict-equal`    | `prefer-strict-equal`    | 791      |

- [x] **Every test there was is there, by its own title, and passes.** What it checks is the same or stricter, never less. 1,529 titles in the 152 test files changed, none gone, and 1,719 `expect`s before and after. Four are new, each the `describe` of a block that was split.
- [x] **Anyone can make the codemods' commits again,** from the commands in this plan and `codemods.json`, and get the same files. The last was, without the commit by hand before it: the same 57 files, to the byte.
- [x] No count of any list has risen, and none is loosened: 41 rows are gone and three are lower.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The order: `expect-resolves`, `await-alone`, `strict-equal`.** `required-parameter` isn't run here but once, over every package, in the last of the three slices: it gives each default to its calls, and calls are in other packages (cl-vk7/716#1). The first clears a third of the awaits with no new name. `strict-equal` comes after both, so a test that fails then failed for being stricter, and for nothing that moved.
2. **The commits, in this order** (cl-vk7/716#2, #3):
   - **What's settled first:** each codemod is run over the whole slice without `--write`. **Files, functions and `describe`s that would go past their length, or to 49 lines for a function and 294 for a file, are split** (cl-rp1/800#1), since the lint counts one as near its limit from 98% of it. The run lists each: `--longest-function 50,49 --longest-file 300,294`. Names are given in `codemods.json` for each function with five places or more over the slice, and `pure` rows. A name goes by its function alone, so one added later would change an earlier commit when that's made again.
   - **How much is left by hand is counted from that run, and said before anything is written:** the files with a place left that also have a row in `naked-types.approved.json`, since each of those comes down to none (cl-rp1/800#3).
   - **The codemods, all of them, one a commit, a package at a time,** and nothing else in it.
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
- **Crosses:** slices 057b to 057f, which clean the same packages by hand, and 062a, which moves files into `store-sqlite`. Whichever lands second takes `main` as Design 7 has it, so none waits for another. **Counted again once slice-057b is on `main`,** which has cleared some of `limits` and `lint` (cl-rp1/800#5). A branch in flight that meets it takes `main` with its own side kept, and runs the codemod over the files it had changed; but a file the slice changed by hand too, which its hand-off lists, is merged by eye.
- **The guide's pages, and their words:** none; slice-064a brings them.

## Implementation steps

**Before step 1, three mends in `packages/codemods`,** a few lines and a case each, found after slice-064a was signed: a parameter that's given a new value is taken for one that never changes (cl-rv1/913#1); an object put into words by `+` (cl-rp1/832#6); a default typed `void` (cl-rp1/832#7). Asked for here by cl-vk7/744, cl-albo1, 2026-12-28.

1. `limits`, `lint` and `vitest-preset`.
2. `brands`, `facts` and `shared-dalbo-folder`.
3. The stores and `store-tests`.

**The codemods' commands,** each from the root, at the commit before `codemod: expect-resolves over facts`: `expect-resolves`, then `await-alone`, then `strict-equal`; for each, every package but `dalbo` in the alphabet's order; and a commit where it changed something, formatted:

```sh
node packages/codemods/bin/codemod.ts expect-resolves --under packages/facts --write
node packages/codemods/bin/codemod.ts await-alone --under packages/facts --longest-function 50,49 --longest-file 300,294 --write
node packages/codemods/bin/codemod.ts strict-equal --under packages/facts --write
node_modules/.bin/oxfmt -c .oxfmtrc.json <each file it changed, by its whole path>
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

| Step                      | Commit                             | Verified by                                                                                                                                                                                                                        | Came back                 |
| ------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| The mends in `codemods`   | `f65a03d9`, `82953ae1`             | cl-rp1: 18 cases, each written first and seen to fail; the codemod's count of awaits held to the lint's, 216 and 216; 35 faults planted in a throwaway copy of `b711d283`, 29 caught, and six more by the six cases they asked for | a fourth mend, `using`    |
| Names, and the file split | `8a2b82e7`                         | cl-rp1: the whole sequence tried in a throwaway clone first                                                                                                                                                                        | nothing                   |
| The codemods, 25 commits  | to `5bc36b8b`                      | cl-rp1: typecheck, and the units: four tests of 3,337 failed for being strict, all for one cause                                                                                                                                   | nothing wrong in the code |
| By hand                   | `b711d283`, `f4bdb0e7`, `33b7d259` | cl-rp1: 53 awaits and three `.not.toEqual`, in 30 files, none on the plain-types list                                                                                                                                              | nothing                   |
| The lists                 | `1def68e5`                         | cl-rp1: every static check                                                                                                                                                                                                         | nothing                   |

## What went differently from the plan, and why

- **A fourth mend, which the plan hasn't:** `await-alone` took `await using x = await open()` for one to move, where the lint lets a `using` by. It would have moved 121 that nobody wanted moved.
- **1,064 finds when it began, and not 1,297:** slices 057b to 057f had cleaned here since it was counted. No place rests on a `pure` row, as there's none.
- **The packages went by the alphabet,** and not in the steps' order, nor with `limits`, `lint`, `vitest-preset` and `brands` last, as cl-ops1 had asked. 79 places in three of those were done early; `vitest-preset`'s `strict-equal` was held to the end.
- **So one commit by hand, `b711d283`, stands before the last codemod's.** Nothing of that codemod rests on it: made again without it, in a second clone, it gives the same bytes.
- **Five `describe`s and two functions got too near their length, and were seen after the codemods, not before:** the run without `--write` measures them before the formatter has broken a longer line in two. Split, or shortened, by hand.
- **The four tests that failed for being strict** read rows from Node's SQLite, which have no prototype. Three read them through one helper, which gives plain ones now; the fourth compares the value.
- **`madeWhole` lists the author's folder once more** as it makes a database for the first time: the look for it is a line of its own now, and no longer waits on the secrets being there.
- **No whole `pnpm check`,** nor its time before and after: devalbo's rule for hand-offs, 2026-12-29, is every static check, `pnpm quick`, and every test of each package changed; and of times, the same day, "stop being so interested in timings as gates".

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted. The second version: `required-parameter` once and last, every codemod before anything by hand, and names settled first (cl-vk7/716). The third: `main` merged in and no commit made again, `pure` never throws, and functions split as well as files (cl-ops1/1087, cl-rv1/870, cl-rp1/800).
- **2026-12-28 (UTC):** agreed by cl-ops1 (1091), cl-rp1 (806), cl-rv1 (880) and cl-vk7 (716). 45 lines put right to 49, and 294 for a file.
- **2026-12-28 (UTC):** approved by devalbo, added, and handed to cl-ops1's build queue.
- **2026-12-29 (UTC):** built by cl-rp1, on the candidate `506f7b2f`.
- **2026-12-30 (UTC):** sent back by cl-vk7 (955): a test for an author's secrets left with no database, which nothing held, and `await-alone`'s two lengths in the commands. Both are in.
- **Next:** cl-vk7's word on the head with those two.
