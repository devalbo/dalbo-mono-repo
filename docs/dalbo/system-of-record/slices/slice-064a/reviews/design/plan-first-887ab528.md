# slice-064a: clean-ups across the code are made by a command

Branch `slice-064a-clean-ups`. Decided by devalbo.

Affects: `packages/codemods` (new), `package.json`, `packages/limits` (`PACKAGE_RULES`), `README.md`

**State: the first version, to be read by the other four,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `45c323c3`. slice-064a, `kyYibtJN`, a subslice of slice-064. Its branch is cut when its build starts.

## Why this slice

Four of the lint's biggest counts are the same small change made thousands of times: `prefer-strict-equal` 2,271, `await-stands-alone` 2,117, `prefer-expect-resolves` 749, `no-defaults` 443. By hand that's weeks, and each is a chance to slip.

## Interview

- devalbo, 2026-12-28: "i think we created custom codemods in bfg monorepo... review them"; "consider if there are any we should bring into this repo or need to implement for when bfg monorepo starts depending on dalbo"; "yes" to `ts-morph` 29.1.1, and to what done means for slice-064.
- The review, and what isn't brought: slice-064's `idea.md`.

## Goal

A clean-up that's the same everywhere is made by a command that has tests, and what it can't do safely it says.

## Done when

- [ ] **`pnpm codemod <name>` runs each of the four.** Without `--write` it only lists the files it would change; with it, they're saved and formatted.
- [ ] **What one can't change safely it leaves, and says,** a line each.
- [ ] **bfg's tests of the two that are its come with them and pass;** the two new ones have their own.
- [ ] **`await-alone` never writes `awaited…` or a number;** where it has no good name, it leaves the place and says so.
- [ ] **They're generic:** none names a package or a function of dalbo's.
- [ ] **They're held to every check here,** with no new row in an approved list.

## Design and contracts

### The subslices

This is the first of slice-064's two; slice-064b brings the renames and moves over the same shared code. A builder, another for its tests, and a reviewer, who also approves `ts-morph` 29.1.1.

### The design

Contract: `codemod.contract.ts`, beside this.

1. **A package, `packages/codemods`,** copied from bfg's at `7ce6e0de0`, then fitted: the shared code, `await-alone` and `required-parameter`, 14 files and about 1,600 lines. It uses `dalbo-brands`, `dalbo-limits`, `ts-morph` and `zod`. Nothing of dalbo's uses it, so `ts-morph` is in no build of dalbo.
2. **It reads the packages, and nothing else.** bfg's walk takes every `tsconfig.json` under the root, and would find `archive/` here. Ours takes the workspace's own packages, from `pnpm-workspace.yaml`, and never a `fixtures` folder, whose files are wrong on purpose.
3. **`--under` says which folders may change;** all of them are read, so a call elsewhere is seen.
4. **`--write` is refused where a file it would change has changes not committed.** So what it did can be read, and undone, by itself.
5. **`expect-resolves`:** `expect(await x).toBe(1)` becomes `await expect(x).resolves.toBe(1)`. Left where what's awaited isn't a promise by its type.
6. **`strict-equal`:** `toEqual` becomes `toStrictEqual`, on what `expect` gives and nothing else. Whether each test still passes, only running it says. A test that fails is read: most often a field that's `undefined` on one side. It's never put back without a reason.
7. **`await-alone`,** as bfg's but for its names. Tried here, 1,196 of its 2,093 names were `awaited…`, since our helpers are called by nouns: `const cli = await cli(…)` can't be. So:
   - **`--names cli=ran,readdir=entries`** says what to call what a function gives. It's tried first.
   - **A name that's taken, or none, leaves the place,** as `no-name`, with the function's name. The run ends with those counted by function, so the next `--names` is easy to choose.
8. **`required-parameter`,** as bfg's.
9. **The order is part of it: `expect-resolves` before `await-alone`.** Tried on a throwaway clone (`order-tried.ts.txt`): it clears 733 of the 2,186 awaits with no new name and no new line, and leaves 1,453. Of those, 642 get a good name by themselves; 811 need `--names` or a person, 106 of them `cli`. The README says the order.
10. **`ts-morph` has TypeScript 6.0.3 inside** and ours is 7.1. It reads and writes the source; `pnpm check` judges what comes out. Syntax it can't read is refused by file, and nothing is saved.

### What it changes, and what that reaches

- **Adds:** the package, `pnpm codemod`, `ts-morph` 29.1.1, its row in `PACKAGE_RULES`.
- **Reworks:** nothing. **Takes out:** nothing. No file of ours is changed by a codemod here.
- **After it:** slice-057 runs them, a package at a time. **96 of the 400 files `await-alone` changed are in `naked-types.approved.json`,** and a listed file that's edited comes down to none in that change. devalbo let files by where only imports change; whether that holds for a codemod's changes is asked before slice-057 runs one.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "a change that's the same in many places is made by `pnpm codemod` where there's one for it, in a commit of its own". AGENTS.md's commands, by cl-ops1 at the landing: "`pnpm codemod <name> --under <folder>` # one clean-up made all across the code; only lists what it would change without `--write` (slice-064a)".

## Implementation steps

1. The package, with the shared code and bfg's tests of it.
2. `await-alone` with `--names`, and `required-parameter`, each with bfg's tests.
3. `expect-resolves` and `strict-equal`, with their own.
4. The README: each one, what it leaves, and the order.

## Validation

- **bfg's tests** of the shared code and its two, but for the names, which are written again.
- **Each reason to leave a place,** a case each: `order`, `no-name` for a name taken and for none, `not-a-promise`, `not-every-call`.
- **`expect-resolves`:** `.not`, a chain over more than one line, an `expect` with a message, and one inside `expect.poll`.
- **`strict-equal`:** a `toEqual` that isn't `expect`'s is left as it is.
- **Without `--write`, nothing is saved.** With it, a file not committed is refused, and none of the others is changed.
- **Run twice, the second changes nothing.**
- **On a throwaway clone of the day's `main`:** the three that clear awaits and `toEqual`, in the order; `tsc` passes, and each count is said at the hand-off, before and after. Kept in the slice's folder.
- `pnpm check`.

## Timings

bfg's `await-alone` took about 10 seconds over all eleven packages here. Said again at the hand-off; no limit is set.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for and added by devalbo; two trials on throwaway clones.
- **Next:** the other four read it; then devalbo's approval.
