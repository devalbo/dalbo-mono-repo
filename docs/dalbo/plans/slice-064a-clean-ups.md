# slice-064a: clean-ups across the code are made by a command

Branch `slice-064a-clean-ups`. Decided by devalbo.

Affects: `packages/codemods` (new), `package.json`, `packages/limits` (`PACKAGE_RULES`), `README.md`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the third version, agreed by all four readers, by cl-albo1, read against `main` at `2b366c8a`, with its contract. slice-064a, `kyYibtJN`, a subslice of slice-064. Its branch is cut when its build starts.

## Why this slice

Four of the lint's biggest counts are the same small change made thousands of times: `prefer-strict-equal` 2,271, `await-stands-alone` 2,117, `prefer-expect-resolves` 749, `no-defaults` 443. By hand that's weeks, and each is a chance to slip.

## Interview

- devalbo, 2026-12-28: "i think we created custom codemods in bfg monorepo... review them"; "consider if there are any we should bring into this repo or need to implement for when bfg monorepo starts depending on dalbo"; "yes" to `ts-morph` 29.1.1, and to what done means for slice-064.
- The review, and what isn't brought: slice-064's `idea.md`.

## Goal

A clean-up that's the same everywhere is made by a command that has tests, and what it can't do safely it says.

## Done when

- [x] **`pnpm codemod <name>` runs each of the four.** Without `--write` it only lists the files it would change; with it, they're saved and formatted.
      _Shown by:_ `tests/unit/run/runCodemod.test.ts`; and three of the four run with `--write` by the real program over every package, `trial.md`. `required-parameter` was only run to list there.
- [x] **What one can't change safely it leaves, and says,** a line each.
      _Shown by:_ a case for each reason in `tests/unit/sweeps/`, and `said.test.ts`.
- [x] **bfg's tests of the two that are its come with them and pass;** the two new ones have their own.
      **Not as agreed, and all right by devalbo** ("yes", 2026-12-28): they're written again, with the code. What each was is in the hand-off, and the one case that had none here has its test in `tests/unit/sweeps/awaitAlone/moving.test.ts`.
- [x] **`await-alone` never writes `awaited…` or a number;** where it has no good name, it leaves the place and says so.
      _Shown by:_ `awaitAlone/naming.test.ts`, "an await left for want of a name".
- [x] **They're generic:** none names a package or a function of dalbo's. What's this repo's own is in `codemods.json`, at the root.
      _Shown by:_ `src/` and `bin/` read for one: none. `codemods.json` is empty till slice-057 fills it.
- [x] **They're held to every check here,** with no new row in an approved list.
      _Shown by:_ `pnpm check` at `a98adf68`; no `*.approved.json` differs from `main`'s.

## Design and contracts

### The subslices

This is the first of slice-064's two; slice-064b brings the renames and moves over the same shared code. A builder, another for its tests, and a reviewer, who also approves `ts-morph` 29.1.1.

### The design

Contract: `codemod.contract.ts`, beside this.

1. **A package, `packages/codemods`,** copied from bfg's at `7ce6e0de0`, then fitted: the shared code, `await-alone` and `required-parameter`, 14 files and about 1,600 lines. It uses `dalbo-brands`, `dalbo-limits`, `ts-morph` and `zod`. Nothing of dalbo's uses it, so `ts-morph` is in no build of dalbo.
2. **It reads the packages, and nothing else.** bfg's walk takes every `tsconfig.json` under the root, and would find `archive/` here. Ours takes the workspace's own packages, from `pnpm-workspace.yaml`, and never a `fixtures` folder, whose files are wrong on purpose.
3. **`--under` says which folders may change;** all of them are read, so a call elsewhere is seen.
4. **`--write` is refused where a file it would change has changes not committed,** or is one git doesn't know. Every file is looked at before the first is saved. So what it did can be read, and undone, by itself.
5. **What it was given is kept, so a run can be made again** (cl-ops1/1060#1): `codemods.json` has the names to give and the functions that only work a value out, `pure`, each of those with why, since a wrong one moves an `await` past what it should follow and nothing says so. **A `pure` row says where its function is defined, a file or a package,** and the program finds by its types which one a call means: 321 names are defined in more than one of our test files, `said` in 23 (cl-rv1/853#1). One it can't trace isn't pure. A `names` row goes by name alone, since a wrong one only reads badly, and the run lists it. It's committed with the change. The report's first line is the command that makes this run again, made from `asked` and `saving`, so it's the same whoever typed it and however. So a codemod's commit is never merged by hand: it's thrown away, `main` taken, and the command run again.
6. **`expect-resolves`:** `expect(await x).toBe(1)` becomes `await expect(x).resolves.toBe(1)`. **After it, the matcher's argument and `expect`'s message are worked out while `x` still runs** (cl-rv1/851#1), so a place is left, as `order`, where either has an `await`, a call that isn't `pure`, a field that's read, or a name that's a `let`, which may have changed by then (58 lines on `main`, cl-rv1/853#2). By cl-rv1's count 632 of the 749 have none. Left too where what's awaited isn't always a promise by its type.
7. **`strict-equal`:** `toEqual` becomes `toStrictEqual`, on what `expect` gives and nothing else. **`.not.toEqual` is left,** 10 on `main`: made strict it's easier to pass, and no run would show it (cl-rv1/851#2). A person writes what was meant, as `not.toHaveLength(0)`. Whether each test still passes, only running it says. A test that fails is read: most often a field that's `undefined` on one side. It's never put back without a reason.
8. **`await-alone`,** as bfg's but for its names. Tried here, 1,196 of its 2,093 names were `awaited…`, since our helpers are called by nouns: `const cli = await cli(…)` can't be. So:
   - **`codemods.json`'s names,** `cli` gives `ran`, `readFile` gives `text`, are tried first.
   - **The run says each name it chose, by function, and how many times,** since `readFile` giving `file` passes every check and reads wrong (cl-vk7/709#1). So it's put right before anything is written.
   - **A name that's taken, or none, leaves the place,** as `no-name`, with the function's name. The run ends with those counted by function, so the next name is easy to choose.
   - **What it's left for is the same as `expect-resolves`** (cl-albo1/1962): after a call that isn't `pure`, a field that's read or a `let`; after another `await` of the statement that itself stays; and past a `?.`, a `&&`, `||` or `??`, a choice, an `else if`'s question or a loop's.
   - **It says which functions and files would go past their length,** or near enough to count, by `--longest-function` and `--longest-file` (cl-rp1/787#1), counted as those limits count, blank lines and comments among them: it adds a line for each await, and those are split by a commit before it.
9. **`required-parameter`,** as bfg's, and left where a call that needs the value is in a file outside `--under`, naming it, so the folder can be added (cl-rp1/787#2).
10. **The order is part of it: `expect-resolves` before `await-alone`.** Tried on a throwaway clone (`order-tried.ts.txt`): it clears 733 of the 2,186 awaits with no new name and no new line, and leaves 1,453. Of those, 642 get a good name by themselves; 811 need a name given or a person, 106 of them `cli`. The README says the order.
11. **`ts-morph` has TypeScript 6.0.3 inside** and ours is 7.1. It reads and writes the source; `pnpm check` judges what comes out. Syntax it can't read is refused by file, and nothing is saved.

### What it changes, and what that reaches

- **Adds:** the package, `pnpm codemod`, `ts-morph` 29.1.1, its row in `PACKAGE_RULES`.
- **Reworks:** nothing. **Takes out:** nothing. No file of ours is changed by a codemod here.
- **After it, slice-057 runs them,** once slices 055h, 055i and 051 are in:
  - **A package at a time, but `packages/dalbo`'s tests by folder,** as slices 055d to 055i were cut: they have 1,464 of the 2,271 and 1,489 of the 2,117.
  - **One codemod a commit,** `strict-equal` above all, as it alone changes what a test checks; what a person does after is another commit. As the candidate is made, the first is made again on the day's `main`, so only the second can conflict. **What holds it to the one that was signed** (cl-vk7/711#2): the same command and the same `codemods.json`, and its report beside the reviewed one, any place left or named otherwise read before the land.
  - **Plain strings and numbers:** a file that only a codemod changes keeps them for now (devalbo, 2026-12-28: "yes"), where the codemod is all that changed it, in a commit of its own, and no count rises. 96 of the 400 files `await-alone` changed are listed. One that's edited by hand as well comes down to none, as before.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "a change that's the same in many places is made by `pnpm codemod` where there's one for it, in a commit of its own". AGENTS.md's commands, by cl-ops1 at the landing: "`pnpm codemod <name> --under <folder>` # one clean-up made all across the code; only lists what it would change without `--write` (slice-064a)". And after "comes down to none in that change, and its row comes off": "**but where only its import lines change, or only `pnpm codemod` changed it, in a commit of its own, no count rising** (devalbo, 2026-12-28: "yes")".

## Implementation steps

1. The package, with the shared code and bfg's tests of it.
2. `codemods.json`; `await-alone` and `required-parameter`, each with bfg's tests.
3. `expect-resolves` and `strict-equal`, with their own.
4. The README: each one, what it leaves, and the order.

## Validation

- **bfg's tests** of the shared code and its two, but for the names, which are written again.
- **Each reason to leave a place,** a case each: `order`, by the argument, by the message and by a `let`; two functions of one name, one of them `pure`, and only its calls moved; `no-name`, for a name taken, `ran` where a test has a function of that name among them, and for none; `not-always-a-promise`, for a plain value and for one that may be either; `not-every-call`; `call-outside`; `negated`.
- **`expect-resolves`:** `.not`, a chain over more than one line, an `expect` with a message, and one inside `expect.poll`.
- **`strict-equal`:** a `toEqual` that isn't `expect`'s is left as it is.
- **Without `--write`, nothing is saved.** With it, a file not committed, or one git doesn't know, is refused, and none of the others is changed. Git is given, never run.
- **Run twice, the second changes nothing.**
- **On a throwaway clone of the day's `main`:** the three that clear awaits and `toEqual`, in the order; `tsc` passes, and each count of both lists is said at the hand-off, before and after, those that rise with their files (cl-ops1/1060#2). Kept in the slice's folder. On the same clone:
  - **The unit tests of two packages, before and after `expect-resolves` and `await-alone`** (cl-rv1/851#3): the same tests by name, all passing. `tsc` can't see an order that changed.
  - **In ten changed tests of each, what's expected is changed,** and each fails.
  - **One try on a real branch in flight:** the same command run on it before `main` is merged, and not, with the conflicts counted both ways. The README says what was found.
- `pnpm check`.

## Timings

bfg's `await-alone` took about 10 seconds over all eleven packages here. Said again at the hand-off; no limit is set.

**Built** (each to list, all twelve packages): `expect-resolves` about 5 seconds, `required-parameter` 9, `await-alone` 15 on a busy computer.

## Verification record

| Step   | Commit                                     | Verified by          | Came back |
| ------ | ------------------------------------------ | -------------------- | --------- |
| 1 to 4 | `a98adf68e98fe820b910362b2a43f45911c8fab8` | cl-vk7, `pnpm check` | passed    |

## What went differently from the plan, and why

- **The codemods are written again, not copied:** every move is planned before any is written, and bfg's own tests went with its code, their cases kept in ours.
- **`await-alone` moves more than bfg's:** an `if`'s question and a `switch`'s. It leaves a `switch`'s case, and what follows a field that's read or a `let`.
- **`--longest-function` and `--longest-file` don't show all that rises:** `lint-counts` has lower numbers of its own. The README has both counts run after (`trial.md`).

- **What the review and cl-rv1's tests sent back** (cl-rp1/817, cl-rv1/899), each mended with a case:
  - a `let` read by a shorthand, or from another file, is seen; so are a spread, `in`, and an object put into words by a template. Each leaves its place;
  - an await in what a value's taken apart by, as a default is, is left, since it runs only where there's none;
  - an await in a later `const` of one statement is left;
  - a list that's exported, or has a comment of its own, isn't taken apart; its await moves as any other;
  - a default a call may mean by `undefined`, and one of a parameter that's taken apart, stay, and say why;
  - `git status`' words are made in `src/cli/committed.ts`, and held by a test; a codemod there isn't is named back;
  - `Node` is off the read-only list.
- **The case of bfg's that had none here,** the line between the imports and a `const` put at a file's top, has its test (cl-albo1/2003).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for and added by devalbo; two trials on throwaway clones.
- **2026-12-28, the second version:** what a run was given is kept; two ways a test could quietly check less are left to a person; the run says its names and what would grow too long. The first is `reviews/design/plan-first-887ab528.md`.
- **2026-12-28, the third version:** a `pure` function is known by where it's defined. The second is `reviews/design/plan-second-428c51b2.md`.
- **2026-12-28:** agreed by all four, approved by devalbo, and handed to cl-ops1's build queue.
- **2026-12-28 (UTC):** cl-rv1, writing its tests, found that the contract had no function to call and no shape for a refusal (867#1, #2): both added, the first of the report said (#3), and approved by devalbo, "yes". The contract before is `reviews/codemod-0ca676d4.ts.txt`.
- **2026-12-28 (UTC):** built, and tried on a throwaway clone: `trial.md`, in the slice's folder.
- **2026-12-28 (UTC):** its whole check passed; handed to cl-rp1 for review, and cl-rv1 for its tests.
- **2026-12-28 (UTC):** cl-rv1's tests and `main` at `cf563f06` joined to it; what came back from both, mended.
- **Next:** cl-rp1's second look; then the candidate.
