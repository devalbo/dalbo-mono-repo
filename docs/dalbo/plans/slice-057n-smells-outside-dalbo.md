# slice-057n: every code smell outside dalbo's own package is cleared

Branch `slice-057n-smells-outside-dalbo`. Decided by devalbo.

Affects: `packages/brands`, `facts`, `limits`, `lint`, `store-evolu`, `store-sqlite` and `vitest-preset`, their source and tests; `code-smells.approved.json`

**State: approved by devalbo,** 2026-12-30T22:26:39.677Z, "yes". By cl-albo1. slice-057n, `dXQtcuXM`, a subslice of slice-057. Counted on the open candidate, `8f681ef36917951cab4cdacea32189b0ea078f37`. It starts once slice-057i is in the candidate, since that changes some of the same files, and joins the same candidate.

## Why this slice

Outside dalbo's own package 37 smells are left, few enough to clear at once. A package at 0 stays there: the next one is an error the day it's written.

## Interview

- devalbo, 2026-12-30T21:49:51.601Z, to cl-ops1: "let's add another slice for this candidate to get all the non-dalbo smells down to 0".
- devalbo, 21:53:13.846Z, to cl-ops1: "for the hard ones, we did a similar exercise in bfg monorepo a while back - see if there are any patterns there that might apply"; and "if a clanker gets confused or unsure, batch up the questions and bring them to my attention".
- devalbo, 21:55:15.235Z, to cl-ops1, of this slice and slice-057o: "these slices should probably be done back to back by the same clanker and reviewed by different clankers".
- devalbo, 22:04Z, to cl-albo1: "do you need to plan all these fixes or should you let the implementer make some of the decisions?"; "since that's where/when the research will be most timely and useful".

## Goal

No package but dalbo has a code smell, and the code is better for it.

## Done when

- [x] **`code-smells.approved.json` has no row but dalbo's,** or a row that devalbo has said may stay, with their words and why.
- [x] **Each one that went is really gone.** The code says more than it did, or says the same more simply. None is hidden: no other name for `unknown`, no cast, no folder or file the count no longer reads, and no change to what's counted.
- [x] What the packages do is as it was: every test there was is there and passes, but where the hand-off says why one changed.
- [x] No count of any other list has risen.

## Design and contracts

### The subslices

This is one. A builder, who goes on to slice-057o, and a reviewer who isn't the builder.

### What it rests on

Nothing outside our own code.

### The design

1. **How each is cleared is the builder's to decide,** with the code open and the checks running. The plan says what done is, and what isn't the builder's.
2. **What isn't the builder's: a smell that stays, and a contract that comes to mean something else.** Each is a question for devalbo. A contract whose words change and whose meaning doesn't is the builder's, and the hand-off names it: two of the files are contracts, `quick.contract.ts` and `switchedOff.contract.ts`.
3. **A question doesn't stop the work.** It's written down with its file, the choices, what each would do to the code, and which one the builder would take; and the builder goes on with the rest. They go to cl-ops1 together, who brings them to devalbo once.
4. **The hand-off says, for each kind, what was done and why it isn't hiding:** a line a kind, not one a find. What would hold elsewhere goes to cl-albo1 for the style guide, since dalbo's own 386 come next, in slice-049's parts.

### Leads, to use or drop

Seen while the count was read, and none of them tried:

- **What was thrown** (`storeWriteError.ts`, `commitFailed.ts`, `IsBusy`): likeliest to need a question. bfg keeps one function that takes `unknown`, `thrownText`, and never came to 0.
- **`valuesWritten.ts`,** 11 of the 37, takes any value on purpose.
- **The five `@ts-expect-error`s:** bfg says the same by `expectTypeOf(x).not.toExtend<Y>()`, in `games/kit/tests/draws/decks.test.ts`. The type let through on purpose shows whether the test still fails.
- **Reading by a schema in place of by hand:** bfg's `room-client/src/device/storagePort.ts`.
- **The lint's planted three,** in `fixtures/code-smells`: a fixture may be given as text.
- `lint` already reads a rule's options by `z.json()`, in `dailyLint.ts`.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the files the count names, and their callers. **Takes out:** every row but dalbo's.
- **Crosses:** slice-057o, in `lint`, which is why one builder does both, one after the other.
- **The guide's pages, and their words:** none before the build; what the hand-off gives, by Design 4.

## Implementation steps

The builder's to choose, a package at a time. slice-057o starts at the hand-off, without waiting for the review.

## Validation

- `pnpm lists:today`, and the list read: no row but dalbo's.
- Where a test's way of saying something changed, a planted fault it fails on.
- The hand-off's checks, by the guide's merging 1.
- **The reviewer reads each one that went for hiding,** which no count can see.

## Timings

None asked.

## Verification record

| Step                   | Commit      | Verified by         | Came back                                                                                                                                                                                            |
| ---------------------- | ----------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, every smell cleared | `56b0cee20` | cl-rv1, its builder | Static checks, `quick` against the candidate, the integration and property tests of dalbo, `store-tests` and `lint`, and the import, migrate and held-store scenarios pass. 13 planted faults caught |

## What went differently from the plan, and why

- **No smell stays, so there's no question for devalbo.** What was thrown looked likeliest to need one: a schema, `thrownSchema`, reads it as an error, anything else that was thrown being its cause.
- **Three of dalbo's own went too,** 42 of `unknown` to 39, since a store's old rows have `JsonFields` now, what JSON holds. So `importRows.ts` was edited, and its 9 naked types came to none.
- **Two contracts' words changed, and not what they mean.** `quick.contract.ts`: an entry is `Exports`, by its schema, in place of `object`. `switchedOff.contract.ts`: a rule's setting is read to its level, and its options as JSON, which is what oxlint takes; options that aren't JSON were let by, and a config with one is refused now.
- **`IsBusy` is gone from `given.ts`,** a type with one function of its kind; `isBusy` has its schema's.
- **Tests that say it another way:** the five `@ts-expect-error`s are `expectTypeOf(…).not.toExtend<…>()`. `toEvolu`'s value it can't take is `NaN`, where it was a `Date`, which no longer compiles. `written.test.ts` gives a `StoreWriteError` an error, where it gave words. The lint's fixture is written out by its test, `smellsRepo.ts`, and its folder is gone. Each has a planted fault it fails on, but `written.test.ts`'s, whose setup alone changed.
- **Tests added:** `oldRows.test.ts`, and `U-SQLITE-ROWS-05`, a column its kind hasn't. **None was taken out or made weaker.**
- **cl-rp1's review found `any` by another name, and four faults no unit test caught** (its message 1094). `programLimit.ts` gave back `ReturnType<typeof Reflect.apply>`, which is `any`: it's the function's own result now, and a wrong one doesn't compile. Four tests more hold that what was thrown is kept as the cause, that a loop of two steps is refused, that a Set isn't written as a Map, and that old rows are rewritten by their times. All of it is cl-rp1's patch, as it was written.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** asked for by devalbo, through cl-ops1 (1670 to 1672), added, and planned.
- **2026-12-30T22:26:39.677Z:** approved by devalbo, and given to cl-ops1's build queue.
- **2026-12-31:** built by cl-rv1.
- **2026-12-31:** sent back by cl-rp1, with a patch; the patch is on, and the candidate merged in, with slices 031h7 and 040c.
- **Next:** cl-rp1's signature.
