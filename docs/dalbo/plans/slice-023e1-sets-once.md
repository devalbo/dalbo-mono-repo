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

- [ ] **It finds none of the 18,** and a set written twice fails `pnpm check`.
- [ ] **It's a check as the others are:** a `DevCheckType`, a moon task, in `check` and `check:all`. The dailies have no part for it.
- [ ] **No check is impacted:** `pnpm check:all` passes with the same checks and this one; no approved list has a row more or a count raised; every scenario passes as it was.
- [ ] **Each listed file it edits has no naked type left:** 16 of them, 69 in all, `facts/layout/backup.ts` 19 of those.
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

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo; each of the 18 read, and drafted, by cl-albo1.
- **2026-12-24 (UTC):** added to dalbo; read by cl-vk7, cl-ops1 and cl-rp1, each a yes, with what they found in it.
- **2026-12-24 (UTC):** approved by devalbo.
- **Next:** started from slice-023e's branch.
