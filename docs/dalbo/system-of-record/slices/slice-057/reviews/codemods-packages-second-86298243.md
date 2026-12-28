# slice-NNN: the codemods are run over every package but dalbo's

Branch `slice-NNN-codemods-packages`. Decided by devalbo.

Affects: every package but `packages/dalbo`, source and tests; `codemods.json`; `lint-counts.approved.json`, and the other two lists where a count falls

**State: a draft, its second version, cl-vk7's three finds in, for its other readers,** 2026-12-28 (UTC), by cl-albo1, counted on `main` at `2d92c82a`. A subslice of slice-057, to be added; its id is read back then. It's built after slices 064a and 051. Its branch is cut from `main` when its build starts.

## Why this slice

1,297 finds that a command can clear, in the ten smaller packages. The first run of the codemods on our own code, where a mistake is easiest to see.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that slice-064a makes the commands and no slice runs them.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, 2026-12-28: "yes", that a file only a codemod changed keeps its plain strings and numbers for now.

## Goal

What a command can clean here is clean, and each place it left was read by somebody.

## Done when

- [ ] **None of these is left here,** but a place named at the hand-off with why:

  | The codemod       | The lint's rule          | Here now |
  | ----------------- | ------------------------ | -------- |
  | `expect-resolves` | `prefer-expect-resolves` | 165      |
  | `await-alone`     | `await-stands-alone`     | 341      |
  | `strict-equal`    | `prefer-strict-equal`    | 791      |

- [ ] **Every test there was is there, by its own title, and passes.** What it checks is the same or stricter, never less.
- [ ] **Anyone can make the codemods' commits again,** from the commands in this plan and `codemods.json`, and get the same files.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The order: `expect-resolves`, `await-alone`, `strict-equal`.** `required-parameter` isn't run here but once, over every package, in the last of the three slices: it gives each default to its calls, and calls are in other packages (cl-vk7/716#1). The first clears a third of the awaits with no new name. `strict-equal` comes after both, so a test that fails then failed for being stricter, and for nothing that moved.
2. **The commits, in this order** (cl-vk7/716#2, #3):
   - **What's settled first:** each codemod is run over the whole slice without `--write`. Files that would go past their length are split. Names are given in `codemods.json` for each function with five places or more over the slice, and `pure` rows. A name goes by its function alone, so one added later would change an earlier commit when that's made again.
   - **The codemods, all of them, one a commit, a package at a time,** and nothing else in it.
   - **Then what they left, by hand.** Never between two codemods: one that stands on a commit by hand can't be made again without it, and much of what `expect-resolves` leaves as `order` is what `await-alone` does next.
   - **So `strict-equal`'s commit may have tests that fail,** put right by the commits by hand. The checks are read at the last commit.
3. **By hand, each place the last report of each codemod names, by its reason.** `no-name`: named where it is. `negated`: what was meant is written, as `not.toHaveLength(0)`. `order`: the value is worked out on a line before.
4. **A test that fails for being strict is read, and never put back to `toEqual`:** most often a field is there and `undefined`. If the code is wrong to give it, that's a find of its own, sent to cl-albo1, and the test says what's true today.
5. **A `pure` row is read by the reviewer, each one,** at the function itself: a wrong one moves code and nothing says so.
6. **The names it chose are read before it's written,** as the report lists them by function.
7. **As the candidate is made, each codemod's commit is made again on the day's `main`,** by the same command and `codemods.json`, so only the commits by hand can conflict. Its report is held to the reviewed one, and any place left or named otherwise is read before the land (cl-vk7/711#2).
8. **A file only a codemod changed keeps its plain strings and numbers;** one that's edited by hand comes down to none.
9. **A rule that has no find left anywhere is named in `atNone.ts`,** by whichever of the three slices lands last, and is an error from then on.

### What it changes, and what that reaches

- **Adds:** rows in `codemods.json`. **Reworks:** the lines above; what the program does is as it was. **Takes out:** nothing.
- **Crosses:** slices 057b to 057f, which clean the same packages by hand, and 062a, which moves files into `store-sqlite`. Whichever lands second is made again, so none waits for another. A branch in flight that meets it takes `main` with its own side kept, and runs the codemod over the files it had changed.
- **The guide's pages, and their words:** none; slice-064a brings them.

## Implementation steps

1. `limits`, `lint` and `vitest-preset`.
2. `brands`, `facts` and `shared-dalbo-folder`.
3. The stores and `store-tests`.

## Validation

- **The unit tests of what's changed,** before, after `await-alone`'s last commit, and at the end: the same titles, all passing. After `strict-equal`'s, those that fail are listed, and each is among what's put right by hand.
- **Ten changed tests have what they expect changed,** and each fails.
- **The codemods' commits made again** in a second worktree: the same files to the byte.
- `pnpm tests:kept`: none gone. `pnpm check`.

## Timings

`pnpm check`'s own time before and after, once each: a strict comparison costs next to nothing. Said at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted. The second version: `required-parameter` once and last, every codemod before anything by hand, and names settled first (cl-vk7/716).
- **Next:** its readers; then devalbo's approval, and its id.
