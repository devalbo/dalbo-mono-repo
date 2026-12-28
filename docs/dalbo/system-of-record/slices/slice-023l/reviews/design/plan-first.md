# slice-023l: the folder-reach rule is retired

Branch `slice-023l-folder-reach`. Decided by devalbo.

Affects: `packages/lint`: one rule, one kind of the bucket, their tests and the README; `code-smells.approved.json`, one entry

**State: the first draft, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `98f885d4`. slice-023l, `pMl9Gxbr`, a subslice of slice-023, in place of slice-065. What done means is agreed (devalbo, 2026-12-28: "yes"). No contract: nothing is added, and what goes is named here.

## Why this slice

`folder-reach` counts each import of a file that takes two or more files of one other folder: some 2,200 a day, failing nothing. It asks for an entry to each folder, which bfg gave up on 2026-12-04: only a package has one.

## Interview

- devalbo, 2026-12-28, asked "Do you want to drop 65 and retire that rule, as bfg decided?": "yes, and i think this is related to us separating contracts from implementations in this repo (see other slices)" (cl-ops1/1216).

## Goal

One rule about how a file is imported, said once, and none that asks for the other thing.

## Done when

- [ ] **The rule is gone,** with its tests and its count each day.
- [ ] **So is `waits-for-a-slice`,** which only it used.
- [ ] **The style guide says the rule we keep.**
- [ ] **No other check changes, and no other count.**

## Design and contracts

### The subslices

This is one, for one builder and one reviewer.

### The design

1. **Taken out of `packages/lint/src`:** `folderReachRule` and what only it uses in `importSmells.ts`; its name in `smellsPlugin.ts`, `oxlint.json` and `smellSchema`; `waitsForASliceSchema` and `sliceNamedSchema` in `importsByName.contract.ts`, its place in `laterForSchema`, and its line in `said.ts`; and the comments that name either.
2. **`forLater` in `code-smells.approved.json` is an empty list,** and the means to put a smell there stays: the lint's own list uses the same bucket. No row changes.
3. **The counts kept from before can still be read:** they're read by any word for a smell, and not by `smellSchema`. `counts:trend` shows it gone at this landing, as for any count that goes.
4. **slice-051's contract and examples on `records` stay as they were:** they say what was built then.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Takes out:** the above, and these tests, since what they test goes: `folder-reach` in `importSmells.test.ts` and in `seenAlike.test.ts`. **`forLaterRun`'s of one that waits for a slice** goes with its kind; the two kinds that stay have tests of their own.
- **Adds, reworks:** nothing.
- **Crosses:** whatever changes `code-smells.approved.json`, by its rows alone.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`, after its line on an import by its package's name: "**Only a package has an entry.** From outside, a package is imported by it alone; inside, a file is imported from where it is. No folder has an `index.ts` that passes its files on." `packages/lint/README.md`: the rule out of its table and of line 105, and `waits-for-a-slice` out of the bucket's.

## Implementation steps

1. All of it, in one commit, the docs with it.

## Validation

- **A search** finds neither name in `packages/`.
- **`code-smells` gives the same rows before and after,** and `counts:for-later` the same but for this one.
- **`counts:trend` between the landing before and this one** says that it went, and reads both.
- `pnpm check`.

## Timings

None.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed; this draft.
- **Next:** its readers; then devalbo.
