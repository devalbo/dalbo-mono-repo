# slice-023l: the folder-reach rule is retired

Branch `slice-023l-folder-reach`. Decided by devalbo.

Affects: `packages/lint`: one rule, one kind of the bucket, their tests, the README and the description; `code-smells.approved.json`, one entry; `AGENTS.md`, one number

**State: approved by devalbo, 2026-12-28, "yes"; the second version, agreed by its readers, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `98f885d4`. slice-023l, `pMl9Gxbr`, a subslice of slice-023, in place of slice-065. What done means is agreed (devalbo, 2026-12-28: "yes"). No contract: nothing is added, and what goes is named here.

## Why this slice

`folder-reach` counts each import of a file that takes two or more files of one other folder: some 2,200 a day, failing nothing. It asks for an entry to each folder, which bfg gave up on 2026-12-04: only a package has one.

## Interview

- devalbo, 2026-12-28, asked "Do you want to drop 65 and retire that rule, as bfg decided?": "yes, and i think this is related to us separating contracts from implementations in this repo (see other slices)" (cl-ops1/1216).

## Goal

One rule about how a file is imported, said once, and none that asks for the other thing.

## Done when

- [x] **The rule is gone,** with its tests and its count each day. _Shown by:_ `code-smells` runs 22 rules, and `counts:trend` from `main` to `f011ef12` has 3,150 of `for-later/folder-reach` come to none.
- [x] **So is `waits-for-a-slice`,** which only it used. _Shown by:_ a search of `packages/` finds it only in the test of an old list, as one says it.
- [ ] **The style guide says the rule we keep.**
- [x] **No other check changes, and no other count.** _Shown by:_ `code-smells` finds 623 before and after, by the same rows; what's for later goes from 4,409 to 1,259, by the 3,150 alone; the trend has nothing else but one more file laid out.

## Design and contracts

### The subslices

This is one, for one builder and one reviewer.

### The design

1. **Taken out of `packages/lint/src`:** `folderReachRule` and what only it uses in `importSmells.ts`; its name in `smellsPlugin.ts`, `oxlint.json` and `smellSchema`; `waitsForASliceSchema` and `sliceNamedSchema` in `importsByName.contract.ts`, its place in `laterForSchema`, and its line in `said.ts`; and the comments that name either.
2. **`forLater` in `code-smells.approved.json` is an empty list,** and the means to put a smell there stays: the lint's own list uses the same bucket. No row changes.
3. **What was kept before can still be read.** `counts:trend` reads any word for a smell, and shows it gone at this landing. **The daily's part 26 doesn't:** it reads `code-smells.approved.json` as it was at each landing by today's names, so every landing before this one would be `unreadable` (cl-ops1/1228). So **an old list is read by a schema of its own:** the names that have gone, `folder-reach` the first, are in a list only it takes, and it passes over what `forLater` said, whose kinds change too. Today's list takes neither. What that part prints of an old landing lets the gone names through too (cl-ops1/1232).
4. **slice-051's contract and examples on `records` stay as they were:** they say what was built then.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Takes out:** the above, and these tests, since what they test goes: `folder-reach` in `importSmells.test.ts` and in `seenAlike.test.ts`. **`forLaterRun`'s of one that waits for a slice** goes with its kind; the two kinds that stay have tests of their own. **One case goes that nothing else has,** an `import()` in `seenAlike.test.ts`: said at the hand-off, and whether the rule that stays should see one isn't this slice's.
- **Adds, reworks:** nothing.
- **Crosses:** whatever changes `code-smells.approved.json`, by its rows alone.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`, after its line on an import by its package's name: "**Only what a package's `exports` names is an entry:** its own, `./shared-test` for tests, and a program's. From outside, a package is imported by those alone. Inside, a file is imported from where it is, and no other file passes on what's in another, which `stray-re-export` holds." And its "counts 23" is 22 (cl-rv1/954, cl-vk7/779).
- **The other three places that say 23:** `packages/lint/README.md`, `packages/lint/package.json`'s description, and `AGENTS.md`, by whoever lands it. In the README also: the rule out of its table and its later line, `waits-for-a-slice` out of the bucket's, and "`folder-reach` is, till slice-065" becomes "none is now".

## Implementation steps

1. All of it, in one commit, the docs with it.

## Validation

- **A search** finds neither name in `packages/`.
- **`code-smells` gives the same rows before and after,** and `counts:for-later` the same but for this one.
- **The daily's part 26 over a landing whose old list has `folder-reach` in a row and in `forLater`:** counted, before and after; and today's list with that name is refused.
- **`counts:trend` between the landing before and this one** says that it went, and reads both.
- `pnpm check`.

## Timings

None.

## Verification record

| Step | Commit                                     | Verified by                      | Came back                                                                                                                                                                                                                                                      |
| ---- | ------------------------------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `f011ef1276b412dafa8438fc79febe9575f186b8` | cl-vk7, by hand and by its tests | 47 static checks; `lint`'s 1,253 units with coverage, and 100 integration; `pnpm quick`. The daily's part 26 reads all 52 of `main`'s landings with the same kind and figures as `main`'s own does, none unreadable. Six faults planted in a copy, each caught |

## What went differently from the plan, and why

- **`folder-reach` is still written in `packages/`, where the search was to find neither name:** in the list of smells that have gone, which Design 3 asks for, in the comment on the smells beside it, and in that list's test. `waits-for-a-slice` is in that test alone, as an old list says it.
- **Two numbers the plan hadn't, in the tests:** `lintOutput.ts` and `counts.test.ts` say how many rules oxlint runs, 23 before and 22 now.
- **The style guide's box is open:** its words are in this plan, and go onto `records` at the landing, with `AGENTS.md`'s 23.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed; this draft.
- **2026-12-28, the second version:** cl-ops1/1228's one, cl-rv1/954's three, cl-vk7/779's one.
- **2026-12-28:** Design 3 signed by cl-ops1, whose one line for the builder is in it.
- **2026-12-28:** approved by devalbo, "yes", and handed to cl-ops1.
- **2026-12-29:** built by cl-vk7, and handed to cl-rv1.
- **2026-12-29:** sent back for two tests (cl-rv1/1011), and both are in: a list of before slice-023k, with no `forLater`, is read, as 25 of `main`'s landings need; and one with a smell that never was is `unreadable`.
- **Next:** cl-rv1's look at those two.
