# slice-057f: the stores' packages are cleaned of all but what a script clears

Branch `slice-057f-stores-clean`. Decided by devalbo.

Affects: `packages/store-sqlite`, `store-json`, `store-evolu`, `store-combined` and `store-tests`, source and tests; six functions of `packages/facts`, and whoever calls them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the first version, by cl-albo1, counted on `main` at `3a37a16d`. slice-057f, `mhRiQeVs`, a subslice of slice-057. **It comes first in the candidate after slice-062e's, with slices 064b and 057i (devalbo, 2026-12-30T16:37:00.924Z), before slice-057i, and no longer once slice-049 is going** (devalbo, 2026-12-30T03:32:32.153Z, through cl-ops1/1535) (devalbo, 2026-12-30T03:00:41.883Z: "send 57f to ops 1"). The counts below are of 2026-12-28, and slices 062e to 062h change these packages, so they're taken again as it's begun (Design 5). Its branch is cut from `main` when its build starts.

## Why this slice

306 finds in the packages that keep every fact. Their unit tests were cleaned by slice-055g; their source wasn't.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that about 4,700 finds have no slice, 929 of them in the small packages, and that three slices for those come next.
- devalbo, 2026-12-27: "yes", that what a script can do goes by type over the whole repo, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** in `store-combined` either, but one named at the hand-off with why it stays:

  | What                                              | Here now                                                                             |
  | ------------------------------------------------- | ------------------------------------------------------------------------------------ |
  | code smells, but the imports                      | 64: `unknown` 26, `let` 15, `loose-shape` 8, the rest 15                             |
  | what the lint's design rules flag, but Design 4's | 184: too many parameters 29, `no-throw` 19, `no-await-in-condition` 11, the rest 125 |
  | plain types                                       | 58, in 15 files                                                                      |

- [ ] **A store reads, writes and locks as it did,** and what it leaves on disk is the same.
- [ ] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Source and tests in commits of their own, never mixed.** The source first, with the tests as they were: they pass unchanged, but for a type's name. Then the tests.
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name other packages import that would have to change; a `@ts-expect-error` that is itself what's tested. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as each is done over the whole repo at once:** the imports and `entry-exported-in-tests`, slice-051's and what follows it; `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`, slice-064a's codemods. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.
6. **Each store is a commit of its own,** so one that goes wrong is taken back alone.
7. **A lock's or a write's order of steps is never changed to clear a find.** An `await` in a condition is given a name just before it, and nothing is moved past it.
8. **`store-combined` too, as far as it goes without changing another package** (devalbo, 2026-12-30T03:02:43.984Z: "yes, clean up store-combined also"; and 03:02:58.983Z: "at least as is reasonable without impacting other packages"). It's new since the counts above. What can only be cleaned by changing another package is left, and named at the hand-off with why. That limit is on `store-combined`: 9 is as it was sent.
9. **`facts`' six functions with more than three arguments, last and in a commit of their own:** the locks' three, `ValueUnknown`, `writerRefusal` and `memoryStore`. slice-057e left them, as every store's package calls them. Each takes what it needs as one thing, with a name for each part, and every caller is changed with it. It's the one place where a name another package imports is called otherwise. No expected value is changed.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files; no name another package imports is changed, but the six of Design 9. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `pnpm lists:today`.
- **Crosses:** slices 062e to 062h, which change all three stores: it starts from a candidate with all of them in. slice-057i's codemods go over every package after it, so what they clear is left to them, Design 4. slice-049b adds to `packages/facts` in files of its own, and calls none of the six; whichever hands over second merges the other.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. `store-json`.
2. `store-evolu`.
3. `store-sqlite`, with `store-tests`.
4. `store-combined`.
5. `facts`' six, with their callers.

## Validation

- **On a throwaway store of each kind,** the same writes by the code before and after leave the same rows, and the JSON store's files the same to the byte.
- **The stress cases once,** as locks are touched: `pnpm stress`, at the slice's end only.
- `same-tests.mjs` over the test files, shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off (item 334).
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, and every test of the packages it changed.

## Timings

By slices 055c to 055f a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted, from what no slice covers (`slices/smells-to-zero/not-covered-2026-12-28.md`).
- **2026-12-28, 04:28 UTC:** approved and added by devalbo's yes, and handed to cl-ops1's build queue.
- **2026-12-30 (UTC):** brought forward, to straight after slice-062h (devalbo, 2026-12-30T03:00:41.883Z: "send 57f to ops 1"), and `facts`' six added, Design 9, as cl-albo1 had told devalbo just before. What was approved is `reviews/plan.approved-2026-12-28.md`.
- **2026-12-30 (UTC):** `store-combined` added, by devalbo's word through cl-ops1 (1519), and slice-057i before it. cl-rp1 builds it and cl-rv1 reviews it.
- **2026-12-30T03:32:32.153Z:** into the open candidate, before slice-057i, by devalbo's word through cl-ops1 (1535), and not after it as the line above has it.
- **2026-12-30T16:37:00.924Z:** out of that candidate and first in the next, by devalbo's word through cl-ops1 (1612). Nothing else of it changes.
- **Next:** its build.
