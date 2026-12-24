# slice-023e1: each closed set is written once, and the check holds it

Branch `slice-023e1-sets-once`. Decided by devalbo.

Affects: about 33 files of source in seven packages, a line or two each; `DEV_CHECK_TYPES`, `dev-checks.json` and the root's `check` and `check:all`

**State: approved** by devalbo, 2026-12-24 (UTC): "yes", after being walked through it, "with a followup to get count to zero before landing". **This slice is that:** slice-023e adds the check, this one takes its count from 18 to 0, and neither lands before it is. Part of [slice-023e](plan-draft.md), and **follows it immediately, and lands with it:** started from slice-023e's branch, and merged back into it. One candidate for both, so the check is never one for the dailies alone.

## Why this slice

slice-023e's `closed-sets-spelled-once` finds 18 lists written out more than once, so it couldn't go in `pnpm check`. Left for the dailies, it would stop nothing.

## Interview

- devalbo, 2026-12-24, told it was to be a backlog item: "wait, moving check into daily check shouldn't be in backlog... we should work through it while we're bring over the checks functionality".
- devalbo, the same day, of slices like it: "acceptance criteria for that would be the check detects nothing and no checks are impacted".

## Goal

`closed-sets-spelled-once` finds nothing, and `pnpm check` keeps it so.

## Done when

- [x] **It finds none of the 18,** and a set written twice fails `pnpm check`. _Shown by: steps 2 and 3 in the record._
- [x] **It's a check as the others are:** a `DevCheckType`, a moon task, in `check` and `check:all`. The dailies have no part for it. _Shown by: step 3._
- [ ] **No check is impacted:** `pnpm check:all` passes with the same checks and this one; no approved list has a row more or a count raised; every scenario passes as it was.
- [x] **Each listed file it edits has no naked type left:** 40 of them, about 186 in all, where the plan counted 16 and 69. _Shown by: steps 1 and 2, and the rows gone from `naked-types.approved.json`, 40 of them._
- [ ] The docs in the same commits: the concepts' checks and the style guide's line, on `records`, and `AGENTS.md`'s list of checks.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **The 18, each read** at slice-023e's `de893f73`:

   | What's written again                                                                                                                                                                                                            | How it's put right                                                                        |
   | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
   | **A list with a home already, 7:** `evolu` and `sqlite` (six places), `folder` and `sqlite`, `unstaged` and `busy`, `safe` and `withheld`, `string` and `number`, `--force` and `DALBO_TEST_RUN=whole`, `check` and `check:all` | each other place takes it from there: `HeldLock`, `Unstaging`, `MARKS` and the like       |
   | **A list with no home, 2:** `absent` and `there`; the exits `0`, `1`, `2`, in three packages                                                                                                                                    | given one: beside its use for the first; for the second, below                            |
   | **Some fields of a type, picked twice, 8:** as `author`, `held` and `stillCurrent` of `StoreChoice`                                                                                                                             | the picked type has a name, once, beside the type it's from                               |
   | **Two that only match, 1:** `src` and `tests`, the folders `sizes` holds, and a smell's part                                                                                                                                    | `distinct set:`, with why: a smell's `tests` has `shared-test/` and `fixtures/` in it too |

2. **The exits' home is `dalbo-brands`,** which all three packages use: `checkExitSchema`, `z.literal([0, 1, 2])`, and its type `CheckExit`. "0 as it should be, 1 not, 2 when it couldn't be looked at", which is what all five say now. **The check learns to read a list in `z.literal([…])`,** which it doesn't yet, so its own home is seen, and the same three written once more somewhere else fail (cl-vk7/471).
3. **`writeHeld` and `keepHeld`** are in `store-json` and `store-sqlite`, which don't use each other: their type's name goes in `dalbo-facts`.
4. **A set's home is where its value is made,** by our rule that a type is taken only from where its value comes from (cl-rp1/524). `PACKAGE_RULES` says only whether that has to move down a package. Two sets with the same words and different makers are a `distinct set:`, with why. **The home is a list of values, and the type comes from it:** `HeldLock`, `Kept` and `Mark` are only types today (cl-vk7/465), so `HeldLock` gets a list in `dalbo-facts`, and the other two take theirs from `REBUILT_STORES` and `MARKS`. **`holds` and `kind` are a `Pick` in one place and an `Omit` in the other:** one named type does for both.
5. **A `distinct set:` is for a set that means something else,** and never to quiet a find. The review asks of each.
6. **Nothing dalbo does changes:** names and imports alone.

### What it changes, and what that reaches

- **Changes:** `dalbo` (`adapters`, `catalog`, `commands`, `commits`, `facts`, `recording`, `secrets`), `brands`, `facts`, `limits`, `lint`, `store-json`, `store-sqlite` and `vitest-preset`, a line or two in each file.
- **Reaches:** nothing outside: no value changes.
- **Crosses:** slice-023c1, which starts once this is on `main` (cl-ops1/462); slice-023b1, in `recording/marks.ts`; and slices 040 and 043.

## Implementation steps

1. **The naked types first, in commits of their own:** one for `facts/layout/backup.ts`, whose 19 are over a quarter, and one a package for the rest.
2. The sets: those with a home; then those given one; then the picked types, a package a commit.
3. The check, in `DEV_CHECK_TYPES`, moon and the root's two scripts; `pnpm dev-checks:write`.
4. **slice-023a's list made again,** by `--today`: its rows come down or off, and none goes up.

## Validation

A set planted twice in a fixture's package fails, as slice-023e has it, and one planted in `packages/` fails `pnpm check`. Then `pnpm check`, and `pnpm check:all` once, on the one candidate it shares with slice-023e.

## Timings

The check took 0.4 to 1 s in slice-023e.

## Verification record

| Step      | Commit                                                              | Verified by                                                                                                                                                         | Came back                                                                                                    |
| --------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 1         | `287d7687`                                                          | cl-vk7: typecheck, lint, `dalbo`'s 1,969 unit tests at 100%, `store-sqlite`'s 171, the migrate, export and backup scenarios (27)                                    | passed; seven smell counts came down, none went up                                                           |
| 2         | `c2fe6425` to `05f6cd4e`                                            | cl-vk7: typecheck, lint and unit tests of all eight packages, at 100%                                                                                               | passed; the check finds none, from 18                                                                        |
| 3         | `7a6c6b22`                                                          | cl-vk7: `moon run :closed-sets-spelled-once` on the right code, then with a set of `facts`' written again in `store-json`, then the exits written again in `limits` | passed; failed each time, naming both places                                                                 |
| all       | `c8b2554f`                                                          | cl-vk7: `pnpm check`, load 48                                                                                                                                       | failed: `store-tests` didn't typecheck, a package step 2 reaches and I hadn't checked                        |
| all       | `ddde0ee5`                                                          | cl-vk7: every package's typecheck, and `store-tests`' lint and 209 integration tests                                                                                | passed; `pnpm check` was stopped at 58 s for slice-031h's measuring, and is still to run                     |
| the merge | slice-023e, with slice-023a and `main` at slices 040 and 023g in it | cl-vk7: the check over the merged code, and the smells' list by `--today`                                                                                           | passed: none written twice, of 183; 10,016 smells, 24 fewer than slice-023e's own. `pnpm check` still to run |
| all       | `b300b49e`                                                          | cl-vk7: `pnpm check`, with slices 031h, 023a and 023e in it, 14:28 to 14:35 UTC on 2026-12-24, load 9                                                               | passed: 56 tasks, 10 cached, 7 m                                                                             |

## What went differently from the plan, and why

- **Step 1 was 33 files and about 168 types, not 16 and 69,** and seven more with the sets: `recording/usage/locksUsage.ts`, `bin/run/scrubCheck.ts`, `relayAddress.ts` and `storeWhere.ts` of `facts`, and three helpers of `store-tests`. 40 and 186 in all. Why: a brand on a function reaches the fakes and tests that give it words, and those are listed files too. It's one commit, not one for `backup.ts` and one a package, since the parts don't compile apart.
- **The home of `sqlite` and `evolu` is `dalbo-facts`, not `REBUILT_STORES`** (Design 4): `databaseStoreSchema`, every store that holds facts but `jsonl-fs`, made from `heldStoreSchema`. From `migrating/steps.ts`, `facts/layout` would have had to import from `facts/migrating`, which imports from it, and `parent-import` would have gone up. `RebuiltStore` and `Kept` are now names for it.
- **A backup's time is any name's end,** not only a time as dalbo writes it: a folder a person renamed is listed as before, and a stricter brand would have stopped `facts migrate` there.
- **`relayPortSchema` was in `dalbo-facts` already,** so `serveRelay`'s port takes its type from there, `RelayPort`, new.
- **The tests for `z.literal([…])` are the builder's,** four lines in the tables cl-rv1's cases are in; the reviewer may want its own.
- **It finds a set in a `z.union` of `z.literal`s too** (cl-rp1/553#2), which bfg's didn't: a planted copy of the exits written so got by.
- **The guide's words wait for the land,** as the guide says what's on `main`; they're below, for cl-albo1.

### The guide's words, for when it lands

- **The style guide:** **A closed set is written once** (slice-023e1; `closed-sets-spelled-once`): two or more words or numbers, in a union, a `z.enum`, a `z.literal`, a `z.union` of those or a list. Its home is where its value is made, a list, and its type comes from the list; everywhere else imports it. Some fields picked from a type are a set too: name the picked type once, beside its source. Two sets that mean different things and only happen to match say `distinct set: <why>` in a comment above one, never to quiet a find.
- **The concepts' checks:** **closed sets, each written once** (`closed-sets-spelled-once`; slices 023e and 023e1): the same words or numbers written out in full in two places in the packages' `src/` fail `pnpm check`, naming every place, since one changed alone is a bug that compiles.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo; each of the 18 read, and drafted, by cl-albo1.
- **2026-12-24 (UTC):** added to dalbo; read by cl-vk7, cl-ops1 and cl-rp1, each a yes, with what they found in it.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-24 (UTC):** built by cl-vk7 on slice-023e's `bf96d8e3`: 18 to 0, and in `check` and `check:all`.
- **2026-12-24 (UTC):** slices 031h, 023a and 023e merged in, four files in conflict; `pnpm check` passed.
- **2026-12-24 (UTC):** slice-023e's 15 rows approved by devalbo: "only extra smells for 23e".
- **Next:** cl-rp1 reads the merge; then one candidate with slice-023e, with `pnpm check:all` on it.
